#!/usr/bin/env python3
"""Serve Nizu's Fashion and a real M-Pesa + card payment API."""
from __future__ import annotations

import base64
import json
import os
import socket
import ssl
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from datetime import datetime
from pathlib import Path

from auth_store import (
    UniqueError,
    auth_public_config,
    bind_env,
    create_session,
    create_user,
    drop_session,
    google_client_id,
    init_db,
    list_users,
    parse_cookie_token,
    password_issues,
    public_user,
    request_password_reset,
    reset_password,
    session_cookie,
    set_favorites,
    set_marketing,
    shop_public_url,
    storage_label,
    unsubscribe_email,
    update_profile,
    upsert_google_user,
    user_by_email,
    user_by_unsub_token,
    user_from_token,
    valid_email,
    verify_google_token,
    verify_password,
)
from gifts import cancel_transfer, confirm_transfer, ensure_gift_schema, issue_card, issue_qr, list_cards, redeem_card, scan_qr, transfer_card
from notify import broadcast, notify_dispatch, notify_paid_order
from offers import load_discounts, upsert_discount, upsert_many

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)


def load_env() -> dict[str, str]:
    env: dict[str, str] = {}
    path = ROOT / ".env"
    if not path.exists():
        return env
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        env[key.strip()] = value.strip().strip('"').strip("'")
    return env


ENV = load_env()
bind_env(ENV)
PAY_PATH = ROOT / "data" / "payments.json"
PAYMENTS: dict[str, dict] = {}
TOKEN_CACHE = {"daraja": ("", 0.0)}
CORS_HEADERS = "Content-Type, Authorization"
PAY_LOCK = threading.Lock()


def env(key: str, default: str = "") -> str:
    return str(ENV.get(key) or os.environ.get(key) or default).strip()


def intasend_secret() -> str:
    return env("INTASEND_SECRET_KEY") or env("INTASEND_LIVE_SECRET_KEY")


def intasend_public() -> str:
    return env("INTASEND_PUBLIC_KEY") or env("INTASEND_LIVE_PUBLIC_KEY")


def intasend_live() -> bool:
    secret = intasend_secret()
    if "_live_" in secret:
        return True
    if "_test_" in secret:
        return False
    return env("INTASEND_LIVE", "false").lower() in {"1", "true", "yes", "live"}


def intasend_base() -> str:
    return "https://api.intasend.com/api/v1" if intasend_live() else "https://sandbox.intasend.com/api/v1"


def daraja_live() -> bool:
    return env("MPESA_ENV", "sandbox").lower() in {"1", "true", "yes", "live"}


def daraja_base() -> str:
    return "https://api.safaricom.co.ke" if daraja_live() else "https://sandbox.safaricom.co.ke"


def daraja_ready() -> bool:
    return all(env(k) for k in ("MPESA_CONSUMER_KEY", "MPESA_CONSUMER_SECRET", "MPESA_SHORTCODE", "MPESA_PASSKEY"))


def mpesa_callback_url() -> str:
    public = shop_public_url().rstrip("/")
    if public.startswith("https://"):
        return f"{public}/api/pay/mpesa/callback"
    return (env("MPESA_CALLBACK_URL") or f"{public}/api/pay/mpesa/callback").rstrip("/")


def load_payments() -> None:
    if not PAY_PATH.exists():
        return
    try:
        data = json.loads(PAY_PATH.read_text(encoding="utf-8"))
        if isinstance(data, dict):
            PAYMENTS.update({str(key): value for key, value in data.items() if isinstance(value, dict)})
    except (OSError, json.JSONDecodeError):
        pass


def save_payments() -> None:
    PAY_PATH.parent.mkdir(parents=True, exist_ok=True)
    PAY_PATH.write_text(json.dumps(PAYMENTS, indent=2), encoding="utf-8")


def pay_error(result: dict) -> str:
    detail = result.get("detail")
    if isinstance(detail, str) and detail.strip():
        return detail.strip()
    errors = result.get("errors")
    if isinstance(errors, list) and errors:
        first = errors[0]
        if isinstance(first, dict):
            return str(first.get("detail") or first.get("message") or first)
        return str(first)
    return str(result.get("errorMessage") or result.get("CustomerMessage") or result.get("error") or "M-Pesa prompt failed.")


def http_json(url: str, payload: dict | None = None, headers: dict | None = None, method: str = "POST") -> dict:
    data = None if payload is None else json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    req.add_header("Accept", "application/json")
    for key, value in (headers or {}).items():
        req.add_header(key, value)
    ctx = ssl.create_default_context()
    try:
        with urllib.request.urlopen(req, timeout=30, context=ctx) as res:
            raw = res.read().decode("utf-8") or "{}"
            return json.loads(raw)
    except urllib.error.HTTPError as err:
        body = err.read().decode("utf-8", errors="replace")
        try:
            parsed = json.loads(body)
        except json.JSONDecodeError:
            parsed = {"error": body or err.reason}
        parsed["_status"] = err.code
        return parsed


def kenya_msisdn(value: str) -> str:
    digits = "".join(ch for ch in str(value or "") if ch.isdigit())
    if digits.startswith("254") and len(digits) == 12:
        return digits
    if digits.startswith("0") and len(digits) == 10:
        return "254" + digits[1:]
    if len(digits) == 9:
        return "254" + digits
    return ""


def pay_config() -> dict:
    public = intasend_public()
    secret = intasend_secret()
    daraja = daraja_ready()
    card = bool(public and secret)
    live = bool((card and intasend_live()) or (daraja and daraja_live()))
    return {
        "live": live,
        "provider": "daraja" if daraja else ("intasend" if secret else "sandbox"),
        "mpesa": bool(daraja or secret),
        "mpesaProvider": "daraja" if daraja else ("intasend" if secret else ""),
        "card": card,
        "cardProvider": "intasend" if card else "",
        "publicKey": public if card else "",
        "shopUrl": shop_public_url().rstrip("/"),
        "webhook": f"{shop_public_url().rstrip('/')}/api/pay/intasend/webhook",
        "currency": "KES",
        "merchant": "Nizu's Fashion",
        **auth_public_config(),
    }


def daraja_token() -> str:
    key = env("MPESA_CONSUMER_KEY")
    secret = env("MPESA_CONSUMER_SECRET")
    if not key or not secret:
        return ""
    cached, exp = TOKEN_CACHE["daraja"]
    if cached and exp > time.time() + 30:
        return cached
    raw = base64.b64encode(f"{key}:{secret}".encode("utf-8")).decode("ascii")
    url = f"{daraja_base()}/oauth/v1/generate?{urllib.parse.urlencode({'grant_type': 'client_credentials'})}"
    req = urllib.request.Request(url)
    req.add_header("Authorization", f"Basic {raw}")
    ctx = ssl.create_default_context()
    with urllib.request.urlopen(req, timeout=20, context=ctx) as res:
        data = json.loads(res.read().decode("utf-8"))
    token = data.get("access_token") or ""
    TOKEN_CACHE["daraja"] = (token, time.time() + int(data.get("expires_in") or 3500))
    return token


def remember(ref: str, row: dict) -> dict:
    with PAY_LOCK:
        PAYMENTS[ref] = {**PAYMENTS.get(ref, {}), **row, "ref": ref, "updated": datetime.utcnow().isoformat() + "Z"}
        save_payments()
        return PAYMENTS[ref]


def start_stk(body: dict) -> dict:
    amount = int(round(float(body.get("amount") or 0)))
    phone = kenya_msisdn(body.get("phone") or "")
    ref = str(body.get("reference") or f"NZ{int(time.time())}")[:12]
    if amount < 1:
        return {"ok": False, "error": "Amount must be at least KES 1."}
    if not phone:
        return {"ok": False, "error": "Use a Kenyan M-Pesa number."}
    remember(ref, {"status": "pending", "method": "mpesa", "amount": amount, "phone": phone})
    secret = intasend_secret()
    if daraja_ready():
        try:
            token = daraja_token()
        except Exception as err:
            remember(ref, {"status": "failed", "raw": {"error": str(err)}})
            return {"ok": False, "error": "Safaricom would not issue a Daraja token. Check the live consumer key and secret.", "ref": ref}
        if not token:
            return {"ok": False, "error": "Safaricom would not issue a Daraja token.", "ref": ref}
        short = env("MPESA_SHORTCODE")
        stamp = datetime.now().strftime("%Y%m%d%H%M%S")
        password = base64.b64encode(f"{short}{env('MPESA_PASSKEY')}{stamp}".encode("utf-8")).decode("ascii")
        kind = env("MPESA_TRANSACTION_TYPE") or "CustomerPayBillOnline"
        result = http_json(
            f"{daraja_base()}/mpesa/stkpush/v1/processrequest",
            {
                "BusinessShortCode": short,
                "Password": password,
                "Timestamp": stamp,
                "TransactionType": kind,
                "Amount": amount,
                "PartyA": phone,
                "PartyB": short,
                "PhoneNumber": phone,
                "CallBackURL": mpesa_callback_url(),
                "AccountReference": ref,
                "TransactionDesc": "Nizu Fashion",
            },
            {"Authorization": f"Bearer {token}"},
        )
        if str(result.get("ResponseCode", "1")) not in {"0", "00"}:
            remember(ref, {"status": "failed", "raw": result})
            print(f"[stk] daraja failed {phone[-4:]} KES {amount}: {pay_error(result)}", flush=True)
            return {"ok": False, "error": pay_error(result), "ref": ref, "live": daraja_live()}
        remember(ref, {"status": "pending", "checkout": result.get("CheckoutRequestID"), "provider": "daraja", "raw": result})
        print(f"[stk] daraja prompt {phone[-4:]} KES {amount} ref {ref} live={daraja_live()}", flush=True)
        return {"ok": True, "ref": ref, "provider": "daraja", "live": daraja_live(), "checkout": result.get("CheckoutRequestID")}
    if secret:
        payload = {
            "amount": amount,
            "phone_number": phone,
            "api_ref": ref,
            "narrative": "Nizu's Fashion",
        }
        wallet = env("INTASEND_WALLET_ID")
        if wallet:
            payload["wallet_id"] = wallet
        result = http_json(
            f"{intasend_base()}/payment/mpesa-stk-push/",
            payload,
            {"Authorization": f"Bearer {secret}"},
        )
        invoice = result.get("invoice") or {}
        if result.get("_status", 200) >= 400 and not invoice.get("invoice_id"):
            remember(ref, {"status": "failed", "raw": result})
            print(f"[stk] intasend failed {phone[-4:]} KES {amount}: {pay_error(result)}", flush=True)
            return {"ok": False, "error": pay_error(result), "ref": ref, "live": intasend_live()}
        remember(ref, {"status": "pending", "invoice": invoice.get("invoice_id") or result.get("id"), "provider": "intasend", "raw": result})
        print(f"[stk] intasend prompt {phone[-4:]} KES {amount} ref {ref} live={intasend_live()}", flush=True)
        return {"ok": True, "ref": ref, "provider": "intasend", "live": intasend_live(), "invoice": invoice.get("invoice_id")}
    return {
        "ok": False,
        "error": "Add live IntaSend keys (ISSecretKey_live_…) to .env, or live Daraja till keys, then restart python server.py.",
        "ref": ref,
        "sandbox": True,
    }


def start_card(body: dict) -> dict:
    amount = int(round(float(body.get("amount") or 0)))
    email = str(body.get("email") or "care@nizusfashion.co.ke")
    name = str(body.get("name") or "Nizu customer").strip() or "Nizu customer"
    ref = str(body.get("reference") or f"CD{int(time.time())}")[:12]
    if amount < 1:
        return {"ok": False, "error": "Amount must be at least KES 1."}
    secret = intasend_secret()
    public = intasend_public()
    if not secret or not public:
        return {
            "ok": False,
            "error": "Add INTASEND_PUBLIC_KEY (ISPubKey_live_…) and INTASEND_SECRET_KEY (ISSecretKey_live_…) in .env, then restart python server.py.",
            "sandbox": True,
            "ref": ref,
        }
    first, _, last = name.partition(" ")
    public_shop = shop_public_url().rstrip("/")
    redirect = str(body.get("redirect") or "").strip()
    if not redirect.startswith("https://"):
        redirect = f"{public_shop}/?pay=card&ref={urllib.parse.quote(ref)}"
    phone = kenya_msisdn(body.get("phone") or "")
    host = public_shop if public_shop.startswith("http") else redirect
    payload = {
        "public_key": public,
        "first_name": (first or "Nizu")[:45],
        "last_name": (last or "Customer")[:45],
        "email": email,
        "amount": str(amount),
        "currency": "KES",
        "api_ref": ref,
        "comment": "Nizu's Fashion",
        "redirect_url": redirect,
        "host": host,
        "country": "KE",
        "channel": "WEBSITE",
    }
    if phone:
        payload["phone_number"] = phone
    result = http_json(
        f"{intasend_base()}/checkout/",
        payload,
        {"X-IntaSend-Public-API-Key": public},
    )
    if result.get("_status", 200) >= 400:
        remember(ref, {"status": "failed", "method": "card", "amount": amount, "raw": result})
        print(f"[card] checkout failed KES {amount}: {pay_error(result)}", flush=True)
        return {"ok": False, "error": pay_error(result), "ref": ref, "live": intasend_live()}
    invoice = result.get("invoice") if isinstance(result.get("invoice"), dict) else {}
    invoice_id = str(result.get("tracking_id") or invoice.get("invoice_id") or result.get("invoice_id") or "")
    url = result.get("url") or result.get("checkout_url")
    if not url:
        return {"ok": False, "error": pay_error(result) or "Could not open card checkout.", "raw": result, "ref": ref}
    remember(ref, {
        "status": "pending",
        "method": "card",
        "amount": amount,
        "invoice": invoice_id,
        "checkout_id": result.get("id") or "",
        "signature": result.get("signature") or "",
        "url": url,
        "provider": "intasend",
        "raw": {k: result.get(k) for k in ("id", "url", "tracking_id") if k in result},
    })
    print(f"[card] checkout KES {amount} ref {ref} live={intasend_live()}", flush=True)
    return {"ok": True, "ref": ref, "url": url, "live": intasend_live(), "provider": "intasend"}


def apply_invoice_state(ref: str, result: dict) -> dict:
    invoice = result.get("invoice") if isinstance(result.get("invoice"), dict) else result
    extra = {}
    tracking = str(invoice.get("invoice_id") or result.get("tracking_id") or "")
    if tracking:
        extra["invoice"] = tracking
    if result.get("paid") is True:
        return remember(ref, {"status": "paid", "raw": result, **extra})
    state = str(invoice.get("state") or result.get("status") or "").upper()
    if state in {"COMPLETE", "COMPLETED", "PAID", "SUCCESS"}:
        return remember(ref, {"status": "paid", "raw": result, **extra})
    if state in {"FAILED", "CANCELLED", "CANCELED"}:
        return remember(ref, {"status": "failed", "raw": result, **extra})
    if extra:
        remember(ref, extra)
    return PAYMENTS.get(ref) or {"ref": ref, "status": "pending"}


def daraja_query(checkout: str) -> dict:
    token = daraja_token()
    short = env("MPESA_SHORTCODE")
    stamp = datetime.now().strftime("%Y%m%d%H%M%S")
    password = base64.b64encode(f"{short}{env('MPESA_PASSKEY')}{stamp}".encode("utf-8")).decode("ascii")
    return http_json(
        f"{daraja_base()}/mpesa/stkpushquery/v1/query",
        {
            "BusinessShortCode": short,
            "Password": password,
            "Timestamp": stamp,
            "CheckoutRequestID": checkout,
        },
        {"Authorization": f"Bearer {token}"},
    )


def pay_status(ref: str) -> dict:
    row = PAYMENTS.get(ref) or {"ref": ref, "status": "unknown"}
    secret = intasend_secret()
    invoice = row.get("invoice")
    checkout_id = row.get("checkout_id")
    signature = row.get("signature")
    if row.get("status") == "pending" and checkout_id and signature and not invoice:
        details = http_json(
            f"{intasend_base()}/checkout/details/",
            {"checkout_id": checkout_id, "signature": signature},
        )
        if details.get("_status", 200) < 400:
            row = apply_invoice_state(ref, details)
            invoice = row.get("invoice") or invoice
            if row.get("status") in {"paid", "failed"}:
                return row
    if secret and row.get("status") == "pending" and invoice:
        payload = {"invoice_id": invoice}
        if checkout_id:
            payload["checkout_id"] = checkout_id
        result = http_json(
            f"{intasend_base()}/payment/status/",
            payload,
            {"Authorization": f"Bearer {secret}"},
        )
        if result.get("_status", 200) < 400:
            return apply_invoice_state(ref, result)
    checkout = row.get("checkout")
    if checkout and daraja_ready() and row.get("status") == "pending":
        try:
            result = daraja_query(checkout)
        except Exception as err:
            return {**row, "error": str(err)}
        code = str(result.get("ResultCode", result.get("errorCode", "")))
        if code in {"0", "00"}:
            return remember(ref, {"status": "paid", "raw": result})
        if code and code not in {"", "4999", "1037"}:
            return remember(ref, {"status": "failed", "raw": result})
    return PAYMENTS.get(ref) or row


def mark_intasend_webhook(body: dict) -> dict:
    want = env("INTASEND_CHALLENGE")
    got = str(body.get("challenge") or "")
    if want and got != want:
        return {"ok": False, "error": "Webhook challenge did not match."}
    invoice = body.get("invoice") if isinstance(body.get("invoice"), dict) else body
    ref = str(invoice.get("api_ref") or body.get("api_ref") or "")[:12]
    invoice_id = str(invoice.get("invoice_id") or body.get("invoice_id") or "")
    if not ref:
        for key, row in PAYMENTS.items():
            if str(row.get("invoice") or "") == invoice_id:
                ref = key
                break
    if not ref:
        ref = invoice_id or f"WH{int(time.time())}"[:12]
    return apply_invoice_state(ref, body if body.get("invoice") else {"invoice": invoice})


class ShopHandler(SimpleHTTPRequestHandler):
    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt: str, *args) -> None:
        print(f"[shop] {self.address_string()} {fmt % args}")

    def _json(self, payload: dict, status: int = 200, extra: dict | None = None) -> None:
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", CORS_HEADERS)
        self.send_header("Access-Control-Allow-Methods", "GET,POST,OPTIONS")
        self.send_header("Content-Length", str(len(raw)))
        for key, value in (extra or {}).items():
            self.send_header(key, value)
        self.end_headers()
        self.wfile.write(raw)

    def _html(self, body: str, status: int = 200) -> None:
        raw = body.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _token(self) -> str:
        auth = self.headers.get("Authorization") or ""
        if auth.lower().startswith("bearer "):
            return auth.split(" ", 1)[1].strip()
        return parse_cookie_token(self.headers.get("Cookie") or "")

    def _auth_register(self, body: dict) -> None:
        name = str(body.get("name") or "").strip()
        email = str(body.get("email") or "").strip().lower()
        phone = str(body.get("phone") or "").strip()[:32]
        password = str(body.get("password") or "")
        if not name or not valid_email(email):
            return self._json({"ok": False, "error": "Name and a valid email are required."}, 400)
        issues = password_issues(password)
        if issues:
            return self._json({"ok": False, "error": "Use a strong password with " + ", ".join(issues) + "."}, 400)
        existing = user_by_email(email)
        if existing:
            if existing.get("google_id") and not existing.get("password_hash"):
                return self._json({"ok": False, "error": "That email already uses Google. Sign in with Google."}, 409)
            return self._json({"ok": False, "error": "That email already has an account. Sign in instead."}, 409)
        try:
            row = create_user(name[:80], email, phone, password, "customer")
        except UniqueError:
            return self._json({"ok": False, "error": "That email already has an account. Sign in instead."}, 409)
        token = create_session(int(row["id"]))
        return self._json(
            {"ok": True, "token": token, "user": public_user(row)},
            extra={"Set-Cookie": session_cookie(token)},
        )

    def _auth_login(self, body: dict, admin_only: bool = False) -> None:
        email = str(body.get("email") or "").strip().lower()
        password = str(body.get("password") or "")
        if not email or not password:
            return self._json({"ok": False, "error": "Email and password are required."}, 401)
        row = user_by_email(email)
        if row and row.get("google_id") and not row.get("password_hash"):
            return self._json({"ok": False, "error": "This account uses Google. Sign in with Google."}, 401)
        if not row or not verify_password(password, row.get("password_hash") or ""):
            return self._json({"ok": False, "error": "No account with that email and password."}, 401)
        if admin_only and row["role"] != "admin":
            return self._json({"ok": False, "error": "Admin accounts only."}, 403)
        token = create_session(int(row["id"]))
        return self._json(
            {"ok": True, "token": token, "user": public_user(row)},
            extra={"Set-Cookie": session_cookie(token)},
        )

    def _auth_google(self, body: dict) -> None:
        if not google_client_id():
            return self._json({"ok": False, "error": "Google sign-in is not configured yet."}, 503)
        profile = verify_google_token(str(body.get("credential") or ""))
        if not profile:
            return self._json({"ok": False, "error": "Google could not verify that sign-in."}, 401)
        row = upsert_google_user(profile)
        token = create_session(int(row["id"]))
        return self._json(
            {"ok": True, "token": token, "user": public_user(row)},
            extra={"Set-Cookie": session_cookie(token)},
        )

    def _auth_forgot(self, body: dict) -> None:
        result = request_password_reset(str(body.get("email") or ""), str(body.get("phone") or ""))
        status = 200 if result.get("ok") else 400
        return self._json(result, status)

    def _auth_reset(self, body: dict) -> None:
        result = reset_password(
            str(body.get("password") or ""),
            token=str(body.get("token") or ""),
            code=str(body.get("code") or "").strip(),
            email=str(body.get("email") or "").strip().lower(),
        )
        if not result.get("ok"):
            return self._json(result, 400)
        return self._json(result, extra={"Set-Cookie": session_cookie(result["token"])})

    def _auth_me(self) -> None:
        row = user_from_token(self._token())
        if not row:
            return self._json({"ok": False, "error": "Sign in required."}, 401)
        return self._json({"ok": True, "user": public_user(row)})

    def _require_user(self):
        row = user_from_token(self._token())
        if not row:
            self._json({"ok": False, "error": "Sign in required."}, 401)
            return None
        return row

    def _gift_paid(self, ref: str) -> bool:
        if not ref:
            return False
        row = PAYMENTS.get(ref) or {}
        return str(row.get("status") or "") == "paid"

    def _gift_list(self) -> None:
        user = self._require_user()
        if not user:
            return
        return self._json({"ok": True, "cards": list_cards(user)})

    def _gift_issue(self, body: dict) -> None:
        user = self._require_user()
        if not user:
            return
        ref = str(body.get("payRef") or body.get("pay_ref") or "").strip()
        result = issue_card(user, body or {}, paid=self._gift_paid(ref) or str(ref).startswith("local-"))
        return self._json(result, 200 if result.get("ok") else 400)

    def _gift_transfer(self, body: dict) -> None:
        user = self._require_user()
        if not user:
            return
        result = transfer_card(user, body or {})
        return self._json(result, 200 if result.get("ok") else 400)

    def _gift_confirm(self, body: dict) -> None:
        user = self._require_user()
        if not user:
            return
        result = confirm_transfer(user, body or {})
        return self._json(result, 200 if result.get("ok") else 400)

    def _gift_cancel(self, body: dict) -> None:
        user = self._require_user()
        if not user:
            return
        result = cancel_transfer(user, body or {})
        return self._json(result, 200 if result.get("ok") else 400)

    def _gift_redeem(self, body: dict) -> None:
        user = self._require_user()
        if not user:
            return
        result = redeem_card(user, body or {})
        return self._json(result, 200 if result.get("ok") else 400)

    def _gift_qr(self, body: dict) -> None:
        user = self._require_user()
        if not user:
            return
        result = issue_qr(user, body or {})
        return self._json(result, 200 if result.get("ok") else 400)

    def _gift_scan(self, body: dict) -> None:
        admin = self._require_admin()
        if not admin:
            return
        result = scan_qr(admin, body or {})
        return self._json(result, 200 if result.get("ok") else 400)

    def _auth_favorites(self, body: dict) -> None:
        row = user_from_token(self._token())
        if not row:
            return self._json({"ok": False, "error": "Sign in required."}, 401)
        favs = set_favorites(int(row["id"]), body.get("favorites") or body.get("ids") or [])
        if body.get("optIn") or body.get("marketing") is True:
            set_marketing(int(row["id"]), True)
        row = user_from_token(self._token()) or row
        return self._json({"ok": True, "favorites": favs, "user": public_user(row)})

    def _unsubscribe_page(self) -> None:
        query = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        token = (query.get("t") or query.get("token") or [""])[0]
        row = user_by_unsub_token(token)
        ok = False
        email = ""
        if row:
            email = str(row.get("email") or "")
            ok = unsubscribe_email(email)
        message = (
            "You've been unsubscribed from Nizu's Fashion emails. You will still get order and dispatch messages."
            if ok
            else "That unsubscribe link is not valid. Sign in and save your profile, or email care@nizusfashion.co.ke."
        )
        return self._html(
            f"""<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
            <title>Unsubscribe · Nizu's Fashion</title>
            <style>body{{font-family:Inter,Arial,sans-serif;max-width:520px;margin:48px auto;padding:0 16px;color:#111}}
            a{{color:#111}}</style></head><body>
            <p style="letter-spacing:.12em;text-transform:uppercase;font-weight:800">Nizu's Fashion</p>
            <h1>Email preferences</h1>
            <p>{message}</p>
            <p><a href="/">Back to the shop</a></p>
            </body></html>"""
        )

    def _auth_profile(self, body: dict) -> None:
        row = user_from_token(self._token())
        if not row:
            return self._json({"ok": False, "error": "Sign in required."}, 401)
        marketing = body.get("marketing")
        if marketing is None:
            marketing = body.get("marketingOptIn")
        updated, error = update_profile(
            int(row["id"]),
            str(body.get("name") or ""),
            str(body.get("phone") or ""),
            None if marketing is None else bool(marketing),
        )
        if error:
            return self._json({"ok": False, "error": error}, 400)
        return self._json({"ok": True, "user": public_user(updated)})

    def _notify_order(self, body: dict) -> None:
        result = notify_paid_order(body or {})
        return self._json(result, 200 if result.get("ok") else 400)

    def _notify_dispatch(self, body: dict) -> None:
        result = notify_dispatch(body or {})
        return self._json(result, 200 if result.get("ok") else 400)

    def _admin_broadcast(self, body: dict) -> None:
        if not self._require_admin():
            return
        result = broadcast(str(body.get("kind") or ""))
        return self._json(result, 200 if result.get("ok") else 400)

    def _require_admin(self):
        row = user_from_token(self._token())
        if not row:
            self._json({"ok": False, "error": "Sign in required."}, 401)
            return None
        if row["role"] != "admin":
            self._json({"ok": False, "error": "Admin accounts only."}, 403)
            return None
        return row

    def _admin_users(self) -> None:
        if not self._require_admin():
            return
        return self._json({"ok": True, "file": storage_label(), "users": list_users()})

    def _admin_discount(self, body: dict) -> None:
        if not self._require_admin():
            return
        result = upsert_discount(body or {})
        return self._json(result, 200 if result.get("ok") else 400)

    def _admin_discounts_bulk(self, body: dict) -> None:
        if not self._require_admin():
            return
        result = upsert_many(body or {})
        return self._json(result, 200 if result.get("ok") else 400)

    def _auth_logout(self) -> None:
        drop_session(self._token())
        return self._json({"ok": True}, extra={"Set-Cookie": session_cookie("", clear=True)})

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", CORS_HEADERS)
        self.send_header("Access-Control-Allow-Methods", "GET,POST,OPTIONS")
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        path = self.path.split("?", 1)[0]
        if path == "/api/pay/config":
            return self._json(pay_config())
        if path.startswith("/api/pay/status"):
            query = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            ref = (query.get("ref") or [""])[0]
            return self._json(pay_status(ref))
        if path == "/api/auth/me":
            return self._auth_me()
        if path == "/api/admin/users":
            return self._admin_users()
        if path == "/api/discounts":
            return self._json({"ok": True, "discounts": load_discounts()})
        if path == "/api/gift/list":
            return self._gift_list()
        if path == "/unsubscribe":
            return self._unsubscribe_page()
        if path.startswith("/api/"):
            return self._json({"error": "Not found"}, 404)
        return super().do_GET()

    def do_POST(self) -> None:  # noqa: N802
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length) if length else b"{}"
        try:
            body = json.loads(raw.decode("utf-8") or "{}")
        except json.JSONDecodeError:
            body = {}
        path = self.path.split("?", 1)[0]
        if path == "/api/auth/register":
            return self._auth_register(body)
        if path == "/api/auth/login":
            return self._auth_login(body, admin_only=False)
        if path == "/api/auth/google":
            return self._auth_google(body)
        if path == "/api/auth/forgot":
            return self._auth_forgot(body)
        if path == "/api/auth/reset":
            return self._auth_reset(body)
        if path == "/api/auth/logout":
            return self._auth_logout()
        if path == "/api/auth/profile":
            return self._auth_profile(body)
        if path == "/api/auth/favorites":
            return self._auth_favorites(body)
        if path == "/api/admin/discounts":
            return self._admin_discount(body)
        if path == "/api/admin/discounts/bulk":
            return self._admin_discounts_bulk(body)
        if path == "/api/notify/order":
            return self._notify_order(body)
        if path == "/api/notify/dispatch":
            return self._notify_dispatch(body)
        if path == "/api/admin/broadcast":
            return self._admin_broadcast(body)
        if path == "/api/gift/issue":
            return self._gift_issue(body)
        if path == "/api/gift/transfer":
            return self._gift_transfer(body)
        if path == "/api/gift/confirm":
            return self._gift_confirm(body)
        if path == "/api/gift/cancel":
            return self._gift_cancel(body)
        if path == "/api/gift/redeem":
            return self._gift_redeem(body)
        if path == "/api/gift/qr":
            return self._gift_qr(body)
        if path == "/api/gift/scan":
            return self._gift_scan(body)
        if path == "/api/admin/login":
            return self._auth_login(body, admin_only=True)
        if path == "/api/pay/stk":
            result = start_stk(body)
            return self._json(result, 200 if result.get("ok") else 400)
        if path in {"/api/pay/card", "/api/pay/checkout"}:
            result = start_card(body)
            return self._json(result, 200 if result.get("ok") else 400)
        if path == "/api/pay/mpesa/callback":
            invoice = (body.get("Body") or {}).get("stkCallback") or body
            ref = str(invoice.get("AccountReference") or invoice.get("MerchantRequestID") or "")
            code = str(invoice.get("ResultCode", "1"))
            if ref:
                remember(ref, {"status": "paid" if code in {"0", "00"} else "failed", "raw": body})
            return self._json({"ok": True})
        if path in {"/api/pay/intasend", "/api/pay/intasend/webhook"}:
            result = mark_intasend_webhook(body or {})
            return self._json({"ok": result.get("status") != "unknown", **{k: result.get(k) for k in ("ref", "status", "error") if result.get(k)}}, 200 if not result.get("error") else 400)
        return self._json({"error": "Not found"}, 404)


def lan_urls(port: int) -> list[str]:
    urls = [f"http://127.0.0.1:{port}/"]
    seen = {"127.0.0.1"}
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ip = info[4][0]
            if ip in seen or ip.startswith("127."):
                continue
            seen.add(ip)
            urls.append(f"http://{ip}:{port}/")
    except OSError:
        pass
    return urls


def serve(port: int, handler: type[SimpleHTTPRequestHandler], label: str) -> ThreadingHTTPServer:
    host = env("SHOP_HOST") or "0.0.0.0"
    httpd = ThreadingHTTPServer((host, port), handler)
    print(f"{label} " + " · ".join(lan_urls(port)), flush=True)
    httpd.serve_forever()
    return httpd


class PayOnlyHandler(ShopHandler):
    def do_GET(self) -> None:  # noqa: N802
        if self.path.startswith("/api/"):
            return ShopHandler.do_GET(self)
        self._json({"ok": True, "service": "nizu-pay"})


def main() -> None:
    init_db()
    ensure_gift_schema()
    load_payments()
    shop_port = int(env("SHOP_PORT") or "5500")
    pay_port = int(env("PAY_PORT") or "8787")
    cfg = pay_config()
    print(f"Payments: {'live' if cfg['live'] else 'sandbox'} · provider {cfg['provider']} · M-Pesa {cfg['mpesa']} · card {cfg['card']}", flush=True)
    if not cfg["mpesa"]:
        print("M-Pesa STK is off until live IntaSend keys or Daraja till keys are in .env.", flush=True)
    if not cfg["card"]:
        print("Card is off until INTASEND_PUBLIC_KEY and INTASEND_SECRET_KEY are in .env.", flush=True)
    print(f"IntaSend webhook {cfg.get('webhook')} · challenge {'on' if env('INTASEND_CHALLENGE') else 'off'}", flush=True)
    print(f"Auth DB {storage_label()} · admin {env('ADMIN_EMAIL', 'admin@nizusfashion.co.ke')} · Google {'on' if google_client_id() else 'off'}", flush=True)
    threading.Thread(target=serve, args=(pay_port, PayOnlyHandler, "Pay API"), daemon=True).start()
    try:
        serve(shop_port, ShopHandler, "Shop")
    except OSError:
        print(f"Shop port {shop_port} is in use — pay API still on {pay_port}.", flush=True)
        threading.Event().wait()


if __name__ == "__main__":
    main()
