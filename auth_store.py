"""Cloud-ready user store: Neon/Postgres, then local SQLite."""
from __future__ import annotations

import hashlib
import hmac
import json
import os
import re
import secrets
import smtplib
import socket
import sqlite3
import ssl
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DB_PATH = ROOT / "data" / "nizu.db"
DB_LOCK = threading.Lock()
COOKIE = "nizu_session"
SESSION_DAYS = 7
PBKDF2_ROUNDS = 200_000
RESET_MINUTES = 30
RESET_COOLDOWN = 45
STRONG_LEN = 10

_ENV: dict[str, str] = {}
_RESET_LAST: dict[str, float] = {}
_ENGINE = "sqlite"
_PG = None


def load_env_file() -> dict[str, str]:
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


def bind_env(env: dict[str, str]) -> None:
    global _ENV
    _ENV = env or {}


def env(key: str, default: str = "") -> str:
    return str(_ENV.get(key) or os.environ.get(key) or default).strip()


def now_utc() -> datetime:
    return datetime.utcnow()


def iso(dt: datetime | None = None) -> str:
    return (dt or now_utc()).strftime("%Y-%m-%dT%H:%M:%SZ")


def database_url() -> str:
    return env("DATABASE_URL") or env("NEON_DATABASE_URL")


def is_postgres() -> bool:
    url = database_url().lower()
    return url.startswith("postgres://") or url.startswith("postgresql://")


def storage_label() -> str:
    if _ENGINE == "neon":
        return "Neon Postgres (cloud)"
    if _ENGINE == "postgres":
        return "Postgres (cloud)"
    return str(DB_PATH)


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("ascii"), PBKDF2_ROUNDS)
    return f"pbkdf2$sha256${PBKDF2_ROUNDS}${salt}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    if not password or not stored:
        return False
    try:
        scheme, algo, rounds, salt, digest = str(stored).split("$")
        if scheme != "pbkdf2" or algo != "sha256":
            return False
        got = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("ascii"), int(rounds)).hex()
        return hmac.compare_digest(got, digest)
    except (TypeError, ValueError):
        return False


def hash_secret(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def password_issues(password: str) -> list[str]:
    issues = []
    if len(password or "") < STRONG_LEN:
        issues.append(f"at least {STRONG_LEN} characters")
    if not re.search(r"[a-z]", password or ""):
        issues.append("a lowercase letter")
    if not re.search(r"[A-Z]", password or ""):
        issues.append("an uppercase letter")
    if not re.search(r"\d", password or ""):
        issues.append("a number")
    if not re.search(r"[^A-Za-z0-9]", password or ""):
        issues.append("a symbol")
    return issues


def valid_email(value: str) -> bool:
    text = value.strip()
    if "@" not in text or text.startswith("@") or text.endswith("@"):
        return False
    local, _, host = text.partition("@")
    return bool(local) and "." in host


def kenya_msisdn(value: str) -> str:
    digits = "".join(ch for ch in str(value or "") if ch.isdigit())
    if digits.startswith("254") and len(digits) == 12 and digits[3] in "71":
        return digits
    if digits.startswith("0") and len(digits) == 10 and digits[1] in "71":
        return "254" + digits[1:]
    if len(digits) == 9 and digits[0] in "71":
        return "254" + digits
    return ""


def pretty_kenya(phone: str) -> str:
    digits = kenya_msisdn(phone)
    if not digits:
        return ""
    return "0" + digits[3:]


def parse_favs(raw) -> list[str]:
    if isinstance(raw, list):
        data = raw
    else:
        try:
            data = json.loads(raw or "[]")
        except (TypeError, json.JSONDecodeError):
            return []
    if not isinstance(data, list):
        return []
    return [str(item)[:40] for item in data if str(item).strip()][:40]


def unsub_token(email: str) -> str:
    secret = env("UNSUB_SECRET") or env("SMTP_PASSWORD") or env("AT_API_KEY") or "nizu-unsub"
    return hmac.new(secret.encode("utf-8"), f"unsub:{(email or '').strip().lower()}".encode("utf-8"), hashlib.sha256).hexdigest()[:32]


def user_by_unsub_token(token: str):
    token = (token or "").strip()
    if len(token) < 16:
        return None
    for row in fetchall("SELECT * FROM users"):
        email = str(row.get("email") or "").strip().lower()
        digest = unsub_token(email)
        if email and len(digest) == len(token) and hmac.compare_digest(digest, token):
            return row
    return None


def unsubscribe_email(email: str) -> bool:
    email = (email or "").strip().lower()
    if not valid_email(email):
        return False
    execute("UPDATE users SET marketing_opt_in = 0 WHERE email = ?", (email,))
    execute("UPDATE shoppers SET opted_in = 0 WHERE email = ?", (email,))
    return True


def set_favorites(user_id: int, ids) -> list[str]:
    clean = parse_favs(ids if isinstance(ids, list) else json.dumps(ids or []))
    execute("UPDATE users SET favorites = ? WHERE id = ?", (json.dumps(clean), int(user_id)))
    return clean


def set_marketing(user_id: int, on: bool) -> None:
    execute("UPDATE users SET marketing_opt_in = ? WHERE id = ?", (1 if on else 0, int(user_id)))


def public_user(row) -> dict:
    data = _row(row)
    return {
        "id": int(data["id"]),
        "name": data["name"],
        "email": data["email"],
        "phone": data.get("phone") or "",
        "role": data.get("role") or "customer",
        "google": bool(data.get("google_id")),
        "password": bool(data.get("password_hash")),
        "needsPhone": bool(data.get("google_id")) and not kenya_msisdn(data.get("phone") or ""),
        "favorites": parse_favs(data.get("favorites")),
        "marketing": bool(int(data.get("marketing_opt_in") or 0)),
    }


def _row(row) -> dict | None:
    if row is None:
        return None
    if isinstance(row, dict):
        return row
    return {key: row[key] for key in row.keys()}


def _qmarks_to_dollar(sql: str) -> str:
    n = 0
    out = []
    for ch in sql:
        if ch == "?":
            n += 1
            out.append(f"${n}")
        else:
            out.append(ch)
    return "".join(out)


def _http_json(url: str, payload: dict | None = None, headers: dict | None = None, method: str = "POST") -> dict:
    data = None if payload is None else json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, method=method)
    if payload is not None:
        req.add_header("Content-Type", "application/json")
    req.add_header("Accept", "application/json")
    for key, value in (headers or {}).items():
        req.add_header(key, value)
    ctx = ssl.create_default_context()
    try:
        with urllib.request.urlopen(req, timeout=30, context=ctx) as res:
            raw = res.read().decode("utf-8") or "{}"
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as err:
        body = err.read().decode("utf-8", errors="replace")
        try:
            parsed = json.loads(body)
        except json.JSONDecodeError:
            parsed = {"error": body or err.reason}
        parsed["_status"] = err.code
        return parsed


def _neon_host(url: str) -> str:
    host = urllib.parse.urlparse(url).hostname or ""
    return host


def _use_neon_http(url: str) -> bool:
    host = _neon_host(url).lower()
    return "neon.tech" in host or "neon.build" in host


class UniqueError(Exception):
    pass


def _ensure_pg8000():
    global _PG
    if _PG:
        return _PG
    try:
        import pg8000  # type: ignore
        _PG = pg8000
        return _PG
    except ImportError:
        import subprocess
        import sys
        subprocess.check_call([sys.executable, "-m", "pip", "install", "pg8000", "-q"])
        import pg8000  # type: ignore
        _PG = pg8000
        return _PG


def _sqlite() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH), timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def fetchone(sql: str, params: tuple | list = ()):
    rows = fetchall(sql, params)
    return rows[0] if rows else None


def fetchall(sql: str, params: tuple | list = ()) -> list[dict]:
    with DB_LOCK:
        return _run(sql, params, many=True)


def execute(sql: str, params: tuple | list = ()) -> dict | None:
    with DB_LOCK:
        rows = _run(sql, params, many=True)
        return rows[0] if rows else None


def _run(sql: str, params: tuple | list, many: bool) -> list[dict]:
    url = database_url()
    args = tuple(params)
    try:
        if _ENGINE == "neon":
            return _run_neon(sql, args)
        if _ENGINE == "postgres":
            return _run_pg(sql, args)
        return _run_sqlite(sql, args)
    except UniqueError:
        raise
    except Exception as err:
        text = str(err).lower()
        if "unique" in text or "duplicate" in text:
            raise UniqueError(str(err)) from err
        raise


def _run_sqlite(sql: str, params: tuple) -> list[dict]:
    conn = _sqlite()
    try:
        cur = conn.execute(sql, params)
        rows = [_row(row) for row in cur.fetchall()] if cur.description else []
        conn.commit()
        return rows
    except sqlite3.IntegrityError as err:
        raise UniqueError(str(err)) from err
    finally:
        conn.close()


def _run_neon(sql: str, params: tuple) -> list[dict]:
    url = database_url()
    host = _neon_host(url)
    endpoint = f"https://{host}/sql"
    query = _qmarks_to_dollar(sql)
    result = _http_json(
        endpoint,
        {"query": query, "params": list(params)},
        {"Neon-Connection-String": url},
    )
    if result.get("_status") and int(result.get("_status") or 0) >= 400:
        err = str(result.get("message") or result.get("error") or result)
        if "unique" in err.lower() or "duplicate" in err.lower():
            raise UniqueError(err)
        raise RuntimeError(err)
    rows = result.get("rows") or []
    return [dict(row) for row in rows]


def _pg_connect():
    pg8000 = _ensure_pg8000()
    url = urllib.parse.urlparse(database_url())
    user = urllib.parse.unquote(url.username or "")
    password = urllib.parse.unquote(url.password or "")
    host = url.hostname or "localhost"
    port = int(url.port or 5432)
    database = (url.path or "/neondb").lstrip("/") or "neondb"
    kwargs = {
        "user": user,
        "password": password,
        "host": host,
        "port": port,
        "database": database,
    }
    if "sslmode=require" in database_url() or "neon.tech" in host:
        kwargs["ssl_context"] = ssl.create_default_context()
    return pg8000.connect(**kwargs)


def _run_pg(sql: str, params: tuple) -> list[dict]:
    conn = _pg_connect()
    try:
        cursor = conn.cursor()
        cursor.execute(sql.replace("?", "%s"), params)
        conn.commit()
        if not cursor.description:
            return []
        cols = [col[0] for col in cursor.description]
        return [dict(zip(cols, row)) for row in cursor.fetchall()]
    finally:
        conn.close()


def _split_sql(script: str) -> list[str]:
    parts = []
    buf = []
    for line in script.splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("--"):
            continue
        buf.append(line)
        if stripped.endswith(";"):
            stmt = "\n".join(buf).strip().rstrip(";")
            buf = []
            if stmt:
                parts.append(stmt)
    tail = "\n".join(buf).strip().rstrip(";")
    if tail:
        parts.append(tail)
    return parts


def _schema_sql() -> str:
    ident = (
        "id INTEGER PRIMARY KEY GENERATED BY DEFAULT AS IDENTITY"
        if is_postgres()
        else "id INTEGER PRIMARY KEY AUTOINCREMENT"
    )
    return f"""
    CREATE TABLE IF NOT EXISTS users (
      {ident},
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL DEFAULT '',
      google_id TEXT UNIQUE,
      role TEXT NOT NULL DEFAULT 'customer',
      marketing_opt_in INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS shoppers (
      msisdn TEXT PRIMARY KEY,
      email TEXT NOT NULL DEFAULT '',
      name TEXT NOT NULL DEFAULT '',
      last_order TEXT NOT NULL DEFAULT '',
      opted_in INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS password_resets (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      code_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used_at TEXT
    );
    """


def _migrate_sqlite() -> None:
    conn = _sqlite()
    try:
        cols = {row[1] for row in conn.execute("PRAGMA table_info(users)")}
        if "google_id" not in cols:
            conn.execute("ALTER TABLE users ADD COLUMN google_id TEXT")
        if "marketing_opt_in" not in cols:
            conn.execute("ALTER TABLE users ADD COLUMN marketing_opt_in INTEGER NOT NULL DEFAULT 0")
        if "favorites" not in cols:
            conn.execute("ALTER TABLE users ADD COLUMN favorites TEXT DEFAULT '[]'")
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS password_resets (
              token_hash TEXT PRIMARY KEY,
              user_id INTEGER NOT NULL,
              code_hash TEXT NOT NULL,
              expires_at TEXT NOT NULL,
              used_at TEXT
            );
            CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
            CREATE INDEX IF NOT EXISTS idx_users_google ON users(google_id);
            CREATE TABLE IF NOT EXISTS shoppers (
              msisdn TEXT PRIMARY KEY,
              email TEXT NOT NULL DEFAULT '',
              name TEXT NOT NULL DEFAULT '',
              last_order TEXT NOT NULL DEFAULT '',
              opted_in INTEGER NOT NULL DEFAULT 1,
              created_at TEXT NOT NULL
            );
            """
        )
        conn.commit()
    finally:
        conn.close()


def _try_sql(sql: str) -> None:
    try:
        execute(sql)
    except Exception:
        pass


def _migrate_columns() -> None:
    _try_sql("ALTER TABLE users ADD COLUMN google_id TEXT")
    _try_sql("ALTER TABLE users ADD COLUMN marketing_opt_in INTEGER NOT NULL DEFAULT 0")
    _try_sql("ALTER TABLE users ADD COLUMN favorites TEXT DEFAULT '[]'")
    _try_sql(
        """
        CREATE TABLE IF NOT EXISTS shoppers (
          msisdn TEXT PRIMARY KEY,
          email TEXT NOT NULL DEFAULT '',
          name TEXT NOT NULL DEFAULT '',
          last_order TEXT NOT NULL DEFAULT '',
          opted_in INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL
        )
        """
    )


def init_engine() -> str:
    global _ENGINE
    url = database_url()
    if url and _use_neon_http(url):
        _ENGINE = "neon"
        return _ENGINE
    if url and is_postgres():
        _ENGINE = "postgres"
        return _ENGINE
    _ENGINE = "sqlite"
    return _ENGINE


def seed_user(email: str, name: str, password: str, role: str, phone: str = "") -> None:
    email = email.strip().lower()
    if not email:
        return
    existing = user_by_email(email)
    if existing:
        execute(
            "UPDATE users SET name = ?, password_hash = ?, role = ? WHERE email = ? RETURNING id",
            (name.strip() or email, hash_password(password), role, email),
        )
        return
    execute(
        "INSERT INTO users (email, name, phone, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?) RETURNING id",
        (email, name.strip() or email, phone, hash_password(password), role, iso()),
    )


def init_db() -> None:
    global _ENGINE
    init_engine()
    try:
        with DB_LOCK:
            for stmt in _split_sql(_schema_sql()):
                _run(stmt, (), many=True)
            if _ENGINE == "sqlite":
                _migrate_sqlite()
    except Exception as err:
        if _ENGINE != "sqlite":
            print(f"Cloud database unavailable ({err}). Using local SQLite at {DB_PATH}.", flush=True)
            _ENGINE = "sqlite"
            with DB_LOCK:
                for stmt in _split_sql(_schema_sql()):
                    _run(stmt, (), many=True)
                _migrate_sqlite()
        else:
            raise
    _migrate_columns()
    seed_user(
        env("ADMIN_EMAIL", "admin@nizusfashion.co.ke"),
        env("ADMIN_NAME", "Shop Admin"),
        env("ADMIN_PASSWORD", "Admin123!"),
        "admin",
    )
    seed_user(
        env("DESK_EMAIL", "desk@nizusfashion.co.ke"),
        env("DESK_NAME", "Dispatch Desk"),
        env("DESK_PASSWORD", "Desk123!"),
        "desk",
    )


def user_by_email(email: str):
    email = (email or "").strip().lower()
    if not email:
        return None
    return fetchone("SELECT * FROM users WHERE email = ?", (email,))


def user_by_google(sub: str):
    sub = (sub or "").strip()
    if not sub:
        return None
    return fetchone("SELECT * FROM users WHERE google_id = ?", (sub,))


def user_from_id(user_id: int):
    return fetchone("SELECT * FROM users WHERE id = ?", (int(user_id),))


def update_profile(user_id: int, name: str, phone: str, marketing=None):
    name = (name or "").strip()[:80]
    if not name:
        return None, "Add your name."
    raw = (phone or "").strip()
    if any(ch.isalpha() for ch in raw):
        return None, "Enter a Kenyan mobile like 07xx xxx xxx — not your name."
    msisdn = kenya_msisdn(raw)
    if raw and not msisdn:
        return None, "Enter a Kenyan number starting with 07 or 01."
    row = execute(
        "UPDATE users SET name = ?, phone = ? WHERE id = ? RETURNING *",
        (name, pretty_kenya(msisdn) if msisdn else "", int(user_id)),
    )
    if marketing is not None:
        set_marketing(int(user_id), bool(marketing))
        row = user_from_id(int(user_id))
    return row or user_from_id(int(user_id)), None


def create_user(name: str, email: str, phone: str, password: str, role: str = "customer"):
    row = execute(
        """
        INSERT INTO users (email, name, phone, password_hash, role, marketing_opt_in, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        RETURNING *
        """,
        (email, name, phone, hash_password(password), role, 1 if role == "customer" else 0, iso()),
    )
    return row


def create_session(user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    created = now_utc()
    expires = created + timedelta(days=SESSION_DAYS)
    execute("DELETE FROM sessions WHERE expires_at < ?", (iso(),))
    execute(
        "INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
        (token, int(user_id), iso(created), iso(expires)),
    )
    return token


def user_from_token(token: str):
    token = (token or "").strip()
    if not token:
        return None
    return fetchone(
        """
        SELECT u.* FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token = ? AND s.expires_at > ?
        """,
        (token, iso()),
    )


def drop_session(token: str) -> None:
    token = (token or "").strip()
    if not token:
        return
    execute("DELETE FROM sessions WHERE token = ?", (token,))


def session_cookie(token: str, clear: bool = False) -> str:
    if clear:
        return f"{COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"
    age = SESSION_DAYS * 86400
    return f"{COOKIE}={urllib.parse.quote(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age={age}"


def parse_cookie_token(raw: str) -> str:
    for part in (raw or "").split(";"):
        if "=" not in part:
            continue
        key, value = part.strip().split("=", 1)
        if key == COOKIE:
            return urllib.parse.unquote(value.strip())
    return ""


def list_users() -> list[dict]:
    rows = fetchall(
        "SELECT id, name, email, phone, role, google_id, created_at FROM users ORDER BY id"
    )
    return [
        {
            "id": int(row["id"]),
            "name": row["name"],
            "email": row["email"],
            "phone": row.get("phone") or "",
            "role": row.get("role") or "customer",
            "google": bool(row.get("google_id")),
            "created_at": row.get("created_at") or "",
        }
        for row in rows
    ]


def shop_public_url() -> str:
    marker = ROOT / "data" / "public_url.txt"
    try:
        text = marker.read_text(encoding="utf-8").strip().rstrip("/")
        if text.startswith("http"):
            return text
    except OSError:
        pass
    raw = env("SHOP_PUBLIC_URL", "").rstrip("/")
    if raw and "127.0.0.1" not in raw and "localhost" not in raw:
        return raw
    try:
        port = env("SHOP_PORT") or "5500"
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ip = info[4][0]
            if ip and not ip.startswith("127."):
                return f"http://{ip}:{port}"
    except OSError:
        pass
    return raw or "http://127.0.0.1:5500"


def smtp_ready() -> bool:
    return bool(env("SMTP_HOST") and env("SMTP_USER") and env("SMTP_PASSWORD")) or bool(env("RESEND_API_KEY"))


def sms_ready() -> bool:
    return bool(env("AT_USERNAME") and env("AT_API_KEY")) or bool(
        env("TWILIO_ACCOUNT_SID") and env("TWILIO_AUTH_TOKEN") and env("TWILIO_FROM")
    )


def google_client_id() -> str:
    return env("GOOGLE_CLIENT_ID")


def auth_public_config() -> dict:
    return {
        "googleClientId": google_client_id(),
        "google": bool(google_client_id()),
        "emailReset": smtp_ready(),
        "smsReset": sms_ready(),
        "cloud": _ENGINE in {"neon", "postgres"},
        "storage": storage_label(),
    }


def _from_address() -> tuple[str, str]:
    raw = env("SMTP_FROM") or env("MAIL_FROM") or env("SMTP_USER") or "Nizu's Fashion <care@nizusfashion.co.ke>"
    if "<" in raw and ">" in raw:
        return raw, raw[raw.find("<") + 1 : raw.find(">")].strip()
    return raw, raw


def send_email(to_email: str, subject: str, text: str, html: str) -> bool:
    header_from, envelope_from = _from_address()
    try:
        if env("RESEND_API_KEY"):
            result = _http_json(
                "https://api.resend.com/emails",
                {
                    "from": header_from,
                    "to": [to_email],
                    "subject": subject,
                    "text": text,
                    "html": html,
                },
                {"Authorization": f"Bearer {env('RESEND_API_KEY')}"},
            )
            ok = not result.get("_status") or int(result.get("_status") or 200) < 300
            print(f"[mail] {'sent' if ok else 'failed'} to account email", flush=True)
            return ok
        if not (env("SMTP_HOST") and env("SMTP_USER") and env("SMTP_PASSWORD")):
            print("[mail] not sent — add SMTP_USER and SMTP_PASSWORD in .env", flush=True)
            return False
        host = env("SMTP_HOST")
        port = int(env("SMTP_PORT") or "587")
        user = env("SMTP_USER")
        password = env("SMTP_PASSWORD").replace(" ", "")
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = header_from
        msg["To"] = to_email
        msg.attach(MIMEText(text, "plain", "utf-8"))
        msg.attach(MIMEText(html, "html", "utf-8"))
        ctx = ssl.create_default_context()
        if port == 465:
            with smtplib.SMTP_SSL(host, port, timeout=20, context=ctx) as smtp:
                smtp.login(user, password)
                smtp.sendmail(envelope_from or user, [to_email], msg.as_string())
        else:
            with smtplib.SMTP(host, port, timeout=20) as smtp:
                smtp.ehlo()
                smtp.starttls(context=ctx)
                smtp.login(user, password)
                smtp.sendmail(envelope_from or user, [to_email], msg.as_string())
        print("[mail] sent to account email", flush=True)
        return True
    except Exception as err:
        print(f"[mail] failed: {type(err).__name__}", flush=True)
        return False


def _at_post(url: str, fields: dict) -> tuple[int, str]:
    body = urllib.parse.urlencode(fields).encode("utf-8")
    req = urllib.request.Request(url, data=body, method="POST")
    req.add_header("Accept", "application/json")
    req.add_header("Content-Type", "application/x-www-form-urlencoded")
    req.add_header("apiKey", env("AT_API_KEY"))
    ctx = ssl.create_default_context()
    try:
        with urllib.request.urlopen(req, timeout=20, context=ctx) as res:
            return res.status, res.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as err:
        raw = err.read().decode("utf-8", "replace") if err.fp else ""
        return int(err.code), raw


_LAST_SMS = {"ok": False, "detail": "", "status": ""}


def last_sms_error() -> str:
    return str(_LAST_SMS.get("detail") or "")


def _at_parse(status: int, raw: str) -> tuple[bool, str, list[str]]:
    data = {}
    try:
        if raw.strip().startswith("{"):
            data = json.loads(raw)
    except json.JSONDecodeError:
        data = {}
    info = data.get("SMSMessageData") or {}
    recipients = info.get("Recipients") or []
    labels = [str(row.get("status") or "") for row in recipients]
    note = str(info.get("Message") or "")[:160]
    joined = ",".join(labels) or "none"
    lowered = [label.lower().replace(" ", "") for label in labels]
    bad = {
        "insufficientbalance",
        "invalidsenderid",
        "invalidphonenumber",
        "userinblacklist",
        "donotdisturbrejected",
        "couldnotroute",
        "rejected",
        "failed",
    }
    if any(label in bad for label in lowered):
        return False, f"http={status} status={joined} {note}".strip(), lowered
    ok = status < 300 and (
        not labels or any("success" in label or label in {"sent", "queued", "processed"} for label in lowered)
    )
    return ok, f"http={status} status={joined} {note}".strip(), lowered


def _sms_human_error(labels: list[str], detail: str) -> str:
    joined = " ".join(labels)
    if "userinblacklist" in joined:
        return (
            "Africa's Talking blocked this number (UserInBlacklist). "
            "Order texts are now sent as alerts, not adverts. "
            "Register a sender ID such as NIZUS in Africa's Talking, then set AT_SENDER=NIZUS in .env."
        )
    if "insufficientbalance" in joined:
        return "Africa's Talking has no SMS credits. Top up the live app, then try again."
    if "invalidsenderid" in joined:
        return "AT_SENDER is not approved yet. Leave it empty or use a sender ID Africa's Talking has approved."
    if "donotdisturbrejected" in joined:
        return "This phone is on Kenya DND, so promotional SMS cannot be delivered."
    if "invalidphonenumber" in joined:
        return "Africa's Talking rejected the mobile number. Use a Kenyan 07 or 01 number."
    return detail or "Africa's Talking did not deliver the SMS."


def send_sms(phone: str, message: str, transactional: bool = True) -> bool:
    global _LAST_SMS
    msisdn = kenya_msisdn(phone)
    _LAST_SMS = {"ok": False, "detail": "", "status": ""}
    if not msisdn:
        _LAST_SMS["detail"] = "No Kenyan mobile on the order."
        print("[sms] skipped — no Kenyan mobile on the order", flush=True)
        return False
    try:
        if env("AT_USERNAME") and env("AT_API_KEY"):
            sandbox = env("AT_USERNAME").lower() == "sandbox"
            url = (
                "https://api.sandbox.africastalking.com/version1/messaging"
                if sandbox
                else "https://api.africastalking.com/version1/messaging"
            )

            def attempt(bulk_mode: str, use_sender: bool) -> tuple[bool, str, list[str]]:
                fields = {
                    "username": env("AT_USERNAME"),
                    "to": f"+{msisdn}",
                    "message": message,
                    "bulkSMSMode": bulk_mode,
                }
                if use_sender and env("AT_SENDER"):
                    fields["from"] = env("AT_SENDER")
                http_status, raw = _at_post(url, fields)
                return _at_parse(http_status, raw)

            mode = "0" if transactional else "1"
            ok, detail, labels = attempt(mode, True)
            if not ok and "invalidsenderid" in labels and env("AT_SENDER"):
                ok, detail, labels = attempt(mode, False)
            if not ok and "userinblacklist" in labels and mode == "1":
                ok, detail, labels = attempt("0", True)
            human = "" if ok else _sms_human_error(labels, detail)
            _LAST_SMS = {"ok": ok, "detail": human or detail, "status": ",".join(labels)}
            print(f"[sms] {'sent' if ok else 'failed'} mode={'alert' if transactional else 'bulk'} {detail}", flush=True)
            return ok
        if env("TWILIO_ACCOUNT_SID") and env("TWILIO_AUTH_TOKEN") and env("TWILIO_FROM"):
            sid = env("TWILIO_ACCOUNT_SID")
            url = f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json"
            body = urllib.parse.urlencode(
                {"To": f"+{msisdn}", "From": env("TWILIO_FROM"), "Body": message}
            ).encode("utf-8")
            req = urllib.request.Request(url, data=body, method="POST")
            token = f"{sid}:{env('TWILIO_AUTH_TOKEN')}"
            req.add_header("Authorization", "Basic " + __import__("base64").b64encode(token.encode()).decode("ascii"))
            req.add_header("Content-Type", "application/x-www-form-urlencoded")
            ctx = ssl.create_default_context()
            with urllib.request.urlopen(req, timeout=20, context=ctx) as res:
                ok = res.status < 300
                print(f"[sms] {'sent' if ok else 'failed'} to customer phone", flush=True)
                return ok
        _LAST_SMS["detail"] = "Add AT_USERNAME and AT_API_KEY in .env"
        print("[sms] not sent — add AT_USERNAME and AT_API_KEY in .env", flush=True)
        return False
    except Exception as err:
        _LAST_SMS = {"ok": False, "detail": type(err).__name__, "status": ""}
        print(f"[sms] failed: {type(err).__name__}", flush=True)
        return False


def _reset_email_html(name: str, link: str, code: str) -> tuple[str, str]:
    text = (
        f"Hi {name},\n\nReset your Nizu's Fashion password with this link:\n{link}\n\n"
        f"Or enter this code: {code}\nIt expires in {RESET_MINUTES} minutes.\n\n"
        "If you did not ask for this, ignore the message."
    )
    html = f"""
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;color:#111">
      <h1 style="font-size:22px">Reset your password</h1>
      <p>Hi {name}, use the button or the SMS/email code to choose a new password.</p>
      <p><a href="{link}" style="display:inline-block;background:#111;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:700">Choose a new password</a></p>
      <p>Code: <strong style="letter-spacing:3px">{code}</strong></p>
      <p style="color:#667085;font-size:13px">Expires in {RESET_MINUTES} minutes. Nizu's Fashion · Tashmara Mall Shop B25, Meru.</p>
    </div>
    """
    return text, html


def request_password_reset(email: str, phone: str = "") -> dict:
    email = (email or "").strip().lower()
    if not valid_email(email):
        return {"ok": False, "error": "Enter a valid email."}
    if not smtp_ready() and not sms_ready():
        return {
            "ok": False,
            "error": "Reset email and SMS are not connected yet. Add SMTP and Africa's Talking keys in .env, then restart python server.py.",
        }
    now = time.time()
    last = _RESET_LAST.get(email, 0)
    if now - last < RESET_COOLDOWN:
        return {"ok": True, "email": False, "sms": False}
    _RESET_LAST[email] = now
    user = user_by_email(email)
    payload = {"ok": True, "email": False, "sms": False}
    if not user:
        return payload
    token = secrets.token_urlsafe(32)
    code = f"{secrets.randbelow(1_000_000):06d}"
    execute("DELETE FROM password_resets WHERE user_id = ? OR expires_at < ?", (int(user["id"]), iso()))
    execute(
        "INSERT INTO password_resets (token_hash, user_id, code_hash, expires_at, used_at) VALUES (?, ?, ?, ?, NULL)",
        (
            hash_secret(token),
            int(user["id"]),
            hash_secret(code),
            iso(now_utc() + timedelta(minutes=RESET_MINUTES)),
        ),
    )
    link = f"{shop_public_url()}/?reset={urllib.parse.quote(token)}#account"
    text, html = _reset_email_html(user["name"], link, code)
    payload["email"] = send_email(user["email"], "Reset your Nizu's Fashion password", text, html)
    stored = kenya_msisdn(user.get("phone") or "")
    typed = kenya_msisdn(phone)
    dest_phone = stored or typed
    if stored and typed and stored != typed:
        dest_phone = stored
    if dest_phone:
        payload["sms"] = send_sms(
            dest_phone,
            f"Nizu's Fashion: your password reset code is {code}. Expires in {RESET_MINUTES} min. Do not share it.",
        )
    if not payload["email"] and not payload["sms"]:
        return {"ok": False, "error": "Could not send the reset email or SMS. Check SMTP and Africa's Talking keys in .env."}
    return payload


def _reset_row(token: str = "", code: str = "", email: str = ""):
    if token:
        return fetchone(
            """
            SELECT r.token_hash, r.user_id, r.expires_at, r.used_at, u.email
            FROM password_resets r JOIN users u ON u.id = r.user_id
            WHERE r.token_hash = ?
            """,
            (hash_secret(token),),
        )
    if code and email:
        user = user_by_email(email)
        if not user:
            return None
        return fetchone(
            """
            SELECT r.token_hash, r.user_id, r.expires_at, r.used_at, u.email
            FROM password_resets r JOIN users u ON u.id = r.user_id
            WHERE r.user_id = ? AND r.code_hash = ?
            ORDER BY r.expires_at DESC
            """,
            (int(user["id"]), hash_secret(code)),
        )
    return None


def reset_password(password: str, token: str = "", code: str = "", email: str = "") -> dict:
    issues = password_issues(password)
    if issues:
        return {"ok": False, "error": "Use a strong password with " + ", ".join(issues) + "."}
    row = _reset_row(token=token, code=code, email=email)
    if not row or row.get("used_at") or str(row.get("expires_at") or "") < iso():
        return {"ok": False, "error": "That reset link or code has expired. Request a new one."}
    execute(
        "UPDATE users SET password_hash = ? WHERE id = ?",
        (hash_password(password), int(row["user_id"])),
    )
    execute(
        "UPDATE password_resets SET used_at = ? WHERE token_hash = ?",
        (iso(), row["token_hash"]),
    )
    execute("DELETE FROM sessions WHERE user_id = ?", (int(row["user_id"]),))
    user = user_from_id(int(row["user_id"]))
    session = create_session(int(user["id"]))
    return {"ok": True, "token": session, "user": public_user(user)}


def verify_google_token(credential: str) -> dict | None:
    client_id = google_client_id()
    if not client_id or not credential:
        return None
    info = _http_json(
        "https://oauth2.googleapis.com/tokeninfo?" + urllib.parse.urlencode({"id_token": credential}),
        None,
        None,
        "GET",
    )
    if info.get("_status") and int(info.get("_status") or 0) >= 400:
        return None
    if str(info.get("aud") or "") != client_id:
        return None
    if str(info.get("email_verified") or "").lower() not in {"true", "1"}:
        return None
    email = str(info.get("email") or "").strip().lower()
    if not valid_email(email):
        return None
    return {
        "sub": str(info.get("sub") or ""),
        "email": email,
        "name": str(info.get("name") or email.split("@")[0]).strip()[:80],
    }


def upsert_google_user(profile: dict):
    sub = profile.get("sub") or ""
    email = profile["email"]
    name = profile.get("name") or email.split("@")[0]
    existing = user_by_google(sub) if sub else None
    if existing:
        return existing
    by_email = user_by_email(email)
    if by_email:
        execute("UPDATE users SET google_id = ?, name = COALESCE(NULLIF(name, ''), ?) WHERE id = ? RETURNING id", (sub, name, int(by_email["id"])))
        return user_from_id(int(by_email["id"]))
    return execute(
        """
        INSERT INTO users (email, name, phone, password_hash, google_id, role, marketing_opt_in, created_at)
        VALUES (?, ?, '', '', ?, 'customer', 1, ?)
        RETURNING *
        """,
        (email, name, sub, iso()),
    )
