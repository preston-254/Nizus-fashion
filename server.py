#!/usr/bin/env python3
"""Serve Nizu's Fashion and a real M-Pesa + card payment API."""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import ssl
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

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
PAYMENTS: dict[str, dict] = {}
TOKEN_CACHE = {"daraja": ("", 0.0)}
DB_PATH = ROOT / "data" / "nizu.db"
DB_LOCK = threading.Lock()
COOKIE = "nizu_session"
SESSION_DAYS = 7
PBKDF2_ROUNDS = 200_000
CORS_HEADERS = "Content-Type, Authorization"


def env(key: str, default: str = "") -> str:
    return str(ENV.get(key) or os.environ.get(key) or default).strip()


def now_utc() -> datetime:
    return datetime.utcnow()


def iso(dt: datetime | None = None) -> str:
    return (dt or now_utc()).strftime("%Y-%m-%dT%H:%M:%SZ")


def db_conn() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH), timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("ascii"), PBKDF2_ROUNDS)
    return f"pbkdf2$sha256${PBKDF2_ROUNDS}${salt}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        scheme, algo, rounds, salt, digest = str(stored).split("$")
        if scheme != "pbkdf2" or algo != "sha256":
            return False
        got = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("ascii"), int(rounds)).hex()
        return hmac.compare_digest(got, digest)
    except (TypeError, ValueError):
        return False


def public_user(row: sqlite3.Row) -> dict:
    return {
        "id": int(row["id"]),
        "name": row["name"],
        "email": row["email"],
        "phone": row["phone"] or "",
        "role": row["role"],
    }


def seed_user(conn: sqlite3.Connection, email: str, name: str, password: str, role: str, phone: str = "") -> None:
    email = email.strip().lower()
    if not email:
        return
    existing = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
    if existing:
        conn.execute(
            "UPDATE users SET name = ?, password_hash = ?, role = ? WHERE email = ?",
            (name.strip() or email, hash_password(password), role, email),
        )
        return
    conn.execute(
        "INSERT INTO users (email, name, phone, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        (email, name.strip() or email, phone, hash_password(password), role, iso()),
    )


def init_db() -> None:
    with DB_LOCK:
        conn = db_conn()
        try:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS users (
                  id INTEGER PRIMARY KEY AUTOINCREMENT,
                  email TEXT NOT NULL UNIQUE,
                  name TEXT NOT NULL,
                  phone TEXT NOT NULL DEFAULT '',
                  password_hash TEXT NOT NULL,
                  role TEXT NOT NULL DEFAULT 'customer',
                  created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS sessions (
                  token TEXT PRIMARY KEY,
                  user_id INTEGER NOT NULL,
                  created_at TEXT NOT NULL,
                  expires_at TEXT NOT NULL,
                  FOREIGN KEY(user_id) REFERENCES users(id)
                );
                CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
                """
            )
            # Local demo only — override with ADMIN_EMAIL / ADMIN_PASSWORD in .env (see .env.example).
            seed_user(
                conn,
                env("ADMIN_EMAIL", "admin@nizusfashion.co.ke"),
                env("ADMIN_NAME", "Shop Admin"),
                env("ADMIN_PASSWORD", "Admin123!"),
                "admin",
            )
            seed_user(
                conn,
                env("DESK_EMAIL", "desk@nizusfashion.co.ke"),
                env("DESK_NAME", "Dispatch Desk"),
                env("DESK_PASSWORD", "Desk123!"),
                "desk",
            )
            conn.commit()
        finally:
            conn.close()


def user_by_email(email: str) -> sqlite3.Row | None:
    email = email.strip().lower()
    with DB_LOCK:
        conn = db_conn()
        try:
            return conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
        finally:
            conn.close()


def create_user(name: str, email: str, phone: str, password: str, role: str = "customer") -> sqlite3.Row:
    with DB_LOCK:
        conn = db_conn()
        try:
            cur = conn.execute(
                "INSERT INTO users (email, name, phone, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                (email, name, phone, hash_password(password), role, iso()),
            )
            conn.commit()
            return conn.execute("SELECT * FROM users WHERE id = ?", (cur.lastrowid,)).fetchone()
        finally:
            conn.close()


def create_session(user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    created = now_utc()
    expires = created + timedelta(days=SESSION_DAYS)
    with DB_LOCK:
        conn = db_conn()
        try:
            conn.execute("DELETE FROM sessions WHERE expires_at < ?", (iso(),))
            conn.execute(
                "INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
                (token, user_id, iso(created), iso(expires)),
            )
            conn.commit()
        finally:
            conn.close()
    return token


def user_from_token(token: str) -> sqlite3.Row | None:
    token = (token or "").strip()
    if not token:
        return None
    with DB_LOCK:
        conn = db_conn()
        try:
            return conn.execute(
                """
                SELECT u.* FROM sessions s
                JOIN users u ON u.id = s.user_id
                WHERE s.token = ? AND s.expires_at > ?
                """,
                (token, iso()),
            ).fetchone()
        finally:
            conn.close()


def drop_session(token: str) -> None:
    token = (token or "").strip()
    if not token:
        return
    with DB_LOCK:
        conn = db_conn()
        try:
            conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
            conn.commit()
        finally:
            conn.close()


def session_cookie(token: str, clear: bool = False) -> str:
    if clear:
        return f"{COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"
    age = SESSION_DAYS * 86400
    return f"{COOKIE}={urllib.parse.quote(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age={age}"


def valid_email(value: str) -> bool:
    text = value.strip()
    if "@" not in text or text.startswith("@") or text.endswith("@"):
        return False
    local, _, host = text.partition("@")
    return bool(local) and "." in host


def parse_cookie_token(raw: str) -> str:
    for part in (raw or "").split(";"):
        if "=" not in part:
            continue
        key, value = part.strip().split("=", 1)
        if key == COOKIE:
            return urllib.parse.unquote(value.strip())
    return ""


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
        if not name or not valid_email(email) or len(password) < 6:
            return self._json({"ok": False, "error": "Name, a valid email and a password of at least 6 characters are required."}, 400)
        if user_by_email(email):
            return self._json({"ok": False, "error": "That email already has an account. Sign in instead."}, 409)
        try:
            row = create_user(name[:80], email, phone, password, "customer")
        except sqlite3.IntegrityError:
            return self._json({"ok": False, "error": "That email already has an account. Sign in instead."}, 409)
        token = create_session(int(row["id"]))
        return self._json(
            {"ok": True, "token": token, "user": public_user(row)},
            extra={"Set-Cookie": session_cookie(token)},
        )

    def _auth_login(self, body: dict, admin_only: bool = False) -> None:
        email = str(body.get("email") or "").strip().lower()
        password = str(body.get("password") or "")
        row = user_by_email(email) if email and password else None
        if not row or not verify_password(password, row["password_hash"]):
            return self._json({"ok": False, "error": "No account with that email and password."}, 401)
        if admin_only and row["role"] != "admin":
            return self._json({"ok": False, "error": "Admin accounts only."}, 403)
        token = create_session(int(row["id"]))
        return self._json(
            {"ok": True, "token": token, "user": public_user(row)},
            extra={"Set-Cookie": session_cookie(token)},
        )

    def _auth_me(self) -> None:
        row = user_from_token(self._token())
        if not row:
            return self._json({"ok": False, "error": "Sign in required."}, 401)
        return self._json({"ok": True, "user": public_user(row)})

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
        with DB_LOCK:
            conn = db_conn()
            try:
                rows = conn.execute(
                    "SELECT id, name, email, phone, role, created_at FROM users ORDER BY id"
                ).fetchall()
            finally:
                conn.close()
        users = [
            {
                "id": int(row["id"]),
                "name": row["name"],
                "email": row["email"],
                "phone": row["phone"] or "",
                "role": row["role"],
                "created_at": row["created_at"],
            }
            for row in rows
        ]
        return self._json({"ok": True, "file": str(DB_PATH), "users": users})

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
        if path == "/api/auth/logout":
            return self._auth_logout()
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
    print(f"Auth DB {DB_PATH} · admin {env('ADMIN_EMAIL', 'admin@nizusfashion.co.ke')}", flush=True)
    threading.Thread(target=serve, args=(pay_port, PayOnlyHandler, "Pay API"), daemon=True).start()
    try:
        serve(shop_port, ShopHandler, "Shop")
    except OSError:
        print(f"Shop port {shop_port} is in use — pay API still on {pay_port}.", flush=True)
        threading.Event().wait()


if __name__ == "__main__":
    main()
