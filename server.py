#!/usr/bin/env python3
"""Serve Nizu's Fashion and a real M-Pesa + card payment API."""
from __future__ import annotations

import base64
import json
import os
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
    storage_label,
    update_profile,
    upsert_google_user,
    user_by_email,
    user_from_token,
    valid_email,
    verify_google_token,
    verify_password,
)
from notify import broadcast, notify_dispatch, notify_paid_order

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
PAYMENTS: dict[str, dict] = {}
TOKEN_CACHE = {"daraja": ("", 0.0)}
CORS_HEADERS = "Content-Type, Authorization"


def env(key: str, default: str = "") -> str:
    return str(ENV.get(key) or os.environ.get(key) or default).strip()


def intasend_live() -> bool:
    return env("INTASEND_LIVE", "false").lower() in {"1", "true", "yes", "live"}


def intasend_base() -> str:
    return "https://payment.intasend.com/api/v1" if intasend_live() else "https://sandbox.intasend.com/api/v1"


def daraja_base() -> str:
    return (
        "https://api.safaricom.co.ke"
        if env("MPESA_ENV", "sandbox").lower() == "live"
        else "https://sandbox.safaricom.co.ke"
    )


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
    public = env("INTASEND_PUBLIC_KEY")
    secret = env("INTASEND_SECRET_KEY")
    daraja = all(env(k) for k in ("MPESA_CONSUMER_KEY", "MPESA_CONSUMER_SECRET", "MPESA_SHORTCODE", "MPESA_PASSKEY"))
    return {
        "live": bool(secret or daraja),
        "provider": "intasend" if secret else ("daraja" if daraja else "sandbox"),
        "mpesa": bool(secret or daraja),
        "card": bool(secret and public),
        "publicKey": public if secret else "",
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
    PAYMENTS[ref] = {**PAYMENTS.get(ref, {}), **row, "ref": ref, "updated": datetime.utcnow().isoformat() + "Z"}
    return PAYMENTS[ref]


def start_stk(body: dict) -> dict:
    amount = int(round(float(body.get("amount") or 0)))
    phone = kenya_msisdn(body.get("phone") or "")
    ref = str(body.get("reference") or f"NZ{int(time.time())}")[:12]
    if amount < 1:
        return {"ok": False, "error": "Amount must be at least KES 1."}
    if not phone:
        return {"ok": False, "error": "Use a Kenyan M-Pesa number."}
    cfg = pay_config()
    remember(ref, {"status": "pending", "method": "mpesa", "amount": amount, "phone": phone})
    if env("INTASEND_SECRET_KEY"):
        result = http_json(
            f"{intasend_base()}/payment/mpesa-stk-push/",
            {"amount": amount, "phone_number": phone, "api_ref": ref, "narrative": "Nizu's Fashion"},
            {"Authorization": f"Bearer {env('INTASEND_SECRET_KEY')}"},
        )
        invoice = result.get("invoice") or {}
        if result.get("_status", 200) >= 400 and not invoice:
            remember(ref, {"status": "failed", "raw": result})
            return {"ok": False, "error": result.get("detail") or result.get("error") or "M-Pesa prompt failed.", "ref": ref}
        remember(ref, {"status": "pending", "invoice": invoice.get("invoice_id") or result.get("id"), "raw": result})
        return {"ok": True, "ref": ref, "provider": "intasend", "live": True}
    if cfg["provider"] == "daraja":
        token = daraja_token()
        short = env("MPESA_SHORTCODE")
        stamp = datetime.now().strftime("%Y%m%d%H%M%S")
        password = base64.b64encode(f"{short}{env('MPESA_PASSKEY')}{stamp}".encode("utf-8")).decode("ascii")
        result = http_json(
            f"{daraja_base()}/mpesa/stkpush/v1/processrequest",
            {
                "BusinessShortCode": short,
                "Password": password,
                "Timestamp": stamp,
                "TransactionType": "CustomerPayBillOnline",
                "Amount": amount,
                "PartyA": phone,
                "PartyB": short,
                "PhoneNumber": phone,
                "CallBackURL": env("MPESA_CALLBACK_URL") or "https://mydummyurl.com/callback",
                "AccountReference": ref,
                "TransactionDesc": "Nizu Fashion",
            },
            {"Authorization": f"Bearer {token}"},
        )
        if str(result.get("ResponseCode", "1")) not in {"0", "00"}:
            remember(ref, {"status": "failed", "raw": result})
            return {"ok": False, "error": result.get("errorMessage") or result.get("CustomerMessage") or "STK push failed.", "ref": ref}
        remember(ref, {"status": "pending", "checkout": result.get("CheckoutRequestID"), "raw": result})
        return {"ok": True, "ref": ref, "provider": "daraja", "live": True, "checkout": result.get("CheckoutRequestID")}
    return {"ok": False, "error": "Add IntaSend or Daraja keys in .env to send a real STK prompt.", "ref": ref, "sandbox": True}


def start_card(body: dict) -> dict:
    amount = int(round(float(body.get("amount") or 0)))
    email = str(body.get("email") or "care@nizusfashion.co.ke")
    name = str(body.get("name") or "Nizu customer").strip() or "Nizu customer"
    ref = str(body.get("reference") or f"CD{int(time.time())}")[:12]
    if amount < 1:
        return {"ok": False, "error": "Amount must be at least KES 1."}
    secret = env("INTASEND_SECRET_KEY")
    public = env("INTASEND_PUBLIC_KEY")
    if not secret or not public:
        return {"ok": False, "error": "Add INTASEND_PUBLIC_KEY and INTASEND_SECRET_KEY in .env for card payments.", "sandbox": True, "ref": ref}
    first, _, last = name.partition(" ")
    result = http_json(
        f"{intasend_base()}/checkout/",
        {
            "public_key": public,
            "first_name": first or "Nizu",
            "last_name": last or "Customer",
            "email": email,
            "amount": amount,
            "currency": "KES",
            "api_ref": ref,
            "comment": "Nizu's Fashion",
            "redirect_url": str(body.get("redirect") or ""),
        },
        {"Authorization": f"Bearer {secret}"},
    )
    url = result.get("url") or result.get("checkout_url")
    if not url:
        return {"ok": False, "error": result.get("detail") or result.get("error") or "Could not open card checkout.", "raw": result}
    remember(ref, {"status": "pending", "method": "card", "amount": amount, "invoice": result.get("invoice_id") or result.get("id"), "url": url})
    return {"ok": True, "ref": ref, "url": url, "live": True, "provider": "intasend"}


def pay_status(ref: str) -> dict:
    row = PAYMENTS.get(ref) or {"ref": ref, "status": "unknown"}
    secret = env("INTASEND_SECRET_KEY")
    invoice = row.get("invoice")
    if secret and invoice:
        result = http_json(
            f"{intasend_base()}/payment/status/",
            {"invoice_id": invoice},
            {"Authorization": f"Bearer {secret}"},
        )
        state = str((result.get("invoice") or result).get("state") or result.get("status") or "").upper()
        if state in {"COMPLETE", "COMPLETED", "PAID", "SUCCESS"}:
            remember(ref, {"status": "paid", "raw": result})
        elif state in {"FAILED", "CANCELLED", "CANCELED"}:
            remember(ref, {"status": "failed", "raw": result})
    return PAYMENTS.get(ref) or row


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

    def _auth_profile(self, body: dict) -> None:
        row = user_from_token(self._token())
        if not row:
            return self._json({"ok": False, "error": "Sign in required."}, 401)
        updated, error = update_profile(int(row["id"]), str(body.get("name") or ""), str(body.get("phone") or ""))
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
        if path == "/api/notify/order":
            return self._notify_order(body)
        if path == "/api/notify/dispatch":
            return self._notify_dispatch(body)
        if path == "/api/admin/broadcast":
            return self._admin_broadcast(body)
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
        return self._json({"error": "Not found"}, 404)


def serve(port: int, handler: type[SimpleHTTPRequestHandler], label: str) -> ThreadingHTTPServer:
    httpd = ThreadingHTTPServer(("127.0.0.1", port), handler)
    print(f"{label} http://127.0.0.1:{port}/", flush=True)
    httpd.serve_forever()
    return httpd


class PayOnlyHandler(ShopHandler):
    def do_GET(self) -> None:  # noqa: N802
        if self.path.startswith("/api/"):
            return ShopHandler.do_GET(self)
        self._json({"ok": True, "service": "nizu-pay"})


def main() -> None:
    init_db()
    shop_port = int(env("SHOP_PORT") or "5500")
    pay_port = int(env("PAY_PORT") or "8787")
    cfg = pay_config()
    print(f"Payments: {'live' if cfg['live'] else 'sandbox'} · provider {cfg['provider']} · M-Pesa {cfg['mpesa']} · card {cfg['card']}", flush=True)
    print(f"Auth DB {storage_label()} · admin {env('ADMIN_EMAIL', 'admin@nizusfashion.co.ke')} · Google {'on' if google_client_id() else 'off'}", flush=True)
    threading.Thread(target=serve, args=(pay_port, PayOnlyHandler, "Pay API"), daemon=True).start()
    try:
        serve(shop_port, ShopHandler, "Shop")
    except OSError:
        print(f"Shop port {shop_port} is in use — pay API still on {pay_port}.", flush=True)
        threading.Event().wait()


if __name__ == "__main__":
    main()
