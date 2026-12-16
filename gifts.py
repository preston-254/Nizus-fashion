"""Server-side Nizu gift cards: issue, transfer, redeem, owner-locked till QR."""
from __future__ import annotations

import hashlib
import hmac
import os
import secrets
import time
from pathlib import Path

from auth_store import UniqueError, execute, fetchall, fetchone, iso, send_email, shop_public_url, valid_email
from notify import EMAIL, shop_email_html

CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
GIFT_AMOUNTS = {2000, 5000, 10000}


def ensure_gift_schema() -> None:
    execute(
        """
        CREATE TABLE IF NOT EXISTS gift_cards (
          id TEXT PRIMARY KEY,
          pan TEXT NOT NULL,
          pin TEXT NOT NULL,
          amount INTEGER NOT NULL,
          balance INTEGER NOT NULL,
          holder TEXT NOT NULL DEFAULT '',
          owner_user_id INTEGER,
          owner_email TEXT NOT NULL DEFAULT '',
          buyer_email TEXT NOT NULL DEFAULT '',
          from_user_id INTEGER,
          from_email TEXT NOT NULL DEFAULT '',
          phone TEXT NOT NULL DEFAULT '',
          note TEXT NOT NULL DEFAULT '',
          theme TEXT NOT NULL DEFAULT 'obsidian',
          pay_ref TEXT,
          redeem_code TEXT,
          pending_email TEXT NOT NULL DEFAULT '',
          pending_name TEXT NOT NULL DEFAULT '',
          sender_confirmed INTEGER NOT NULL DEFAULT 0,
          qr_secret TEXT,
          status TEXT NOT NULL DEFAULT 'active',
          created_at TEXT NOT NULL,
          transferred_at TEXT
        )
        """
    )
    execute(
        """
        CREATE TABLE IF NOT EXISTS gift_scans (
          nonce TEXT PRIMARY KEY,
          card_id TEXT NOT NULL,
          owner_user_id INTEGER NOT NULL,
          exp INTEGER NOT NULL,
          used INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL
        )
        """
    )
    for sql in (
        "ALTER TABLE gift_cards ADD COLUMN sender_confirmed INTEGER NOT NULL DEFAULT 0",
        "ALTER TABLE gift_cards ADD COLUMN qr_secret TEXT",
    ):
        try:
            execute(sql)
        except Exception:
            pass
    for sql in (
        "CREATE UNIQUE INDEX IF NOT EXISTS idx_gift_pay_ref ON gift_cards(pay_ref) WHERE pay_ref IS NOT NULL AND pay_ref != ''",
        "CREATE UNIQUE INDEX IF NOT EXISTS idx_gift_redeem ON gift_cards(redeem_code) WHERE redeem_code IS NOT NULL",
    ):
        try:
            execute(sql)
        except Exception:
            pass


def _theme(amount: int) -> str:
    if amount >= 10000:
        return "gold"
    if amount >= 5000:
        return "violet"
    return "obsidian"


def rotate_qr_secret(card_id: str) -> str:
    secret = secrets.token_urlsafe(18)
    execute("UPDATE gift_cards SET qr_secret = ? WHERE id = ?", (secret, card_id))
    try:
        execute("UPDATE gift_scans SET used = 1 WHERE card_id = ? AND used = 0", (card_id,))
    except Exception:
        pass
    return secret


def mint_code() -> str:
    chunk = lambda: "".join(secrets.choice(CODE_ALPHABET) for _ in range(4))
    return f"NIZU-{chunk()}-{chunk()}"


def normalize_code(value: str) -> str:
    raw = "".join(ch for ch in str(value or "").upper() if ch.isalnum())
    if raw.startswith("NIZU"):
        raw = raw[4:]
    if len(raw) != 8:
        return ""
    return f"NIZU-{raw[:4]}-{raw[4:]}"


def _sender_confirmed(row: dict) -> bool:
    return int(row.get("sender_confirmed") or 0) == 1


def public_card(row: dict, *, mine: bool = True) -> dict:
    status = str(row.get("status") or "active")
    pending = status == "pending"
    confirming = status == "confirming" or (pending and mine and not _sender_confirmed(row))
    return {
        "id": row["id"],
        "pan": row.get("pan") or "",
        "pin": row.get("pin") or "",
        "amount": int(row.get("amount") or 0),
        "balance": int(row.get("balance") or 0),
        "holder": row.get("holder") or "",
        "email": row.get("owner_email") or "",
        "phone": row.get("phone") or "",
        "note": row.get("note") or "",
        "theme": row.get("theme") or _theme(int(row.get("amount") or 0)),
        "payRef": row.get("pay_ref") or "",
        "at": row.get("created_at") or "",
        "status": status,
        "pendingEmail": row.get("pending_email") or "",
        "pendingName": row.get("pending_name") or "",
        "confirming": confirming,
        "sent": pending and _sender_confirmed(row) and not mine,
    }


def list_cards(user: dict) -> list[dict]:
    uid = int(user["id"])
    email = (user.get("email") or "").strip().lower()
    rows = fetchall(
        """
        SELECT * FROM gift_cards
        WHERE (owner_user_id = ? OR (status IN ('active', 'confirming') AND owner_email = ? AND owner_email != ''))
           OR (status = 'pending' AND (from_user_id = ? OR from_email = ?))
        ORDER BY created_at DESC
        """,
        (uid, email, uid, email),
    )
    out = []
    for row in rows:
        status = str(row.get("status") or "")
        mine = int(row.get("owner_user_id") or 0) == uid or (row.get("owner_email") or "").lower() == email
        sent = status == "pending" and (
            int(row.get("from_user_id") or 0) == uid or (row.get("from_email") or "").lower() == email
        )
        if sent and not mine:
            card = public_card(row, mine=not _sender_confirmed(row))
            if not _sender_confirmed(row):
                card["confirming"] = True
                card["sent"] = False
            else:
                card["sent"] = True
            card["pan"] = ""
            card["pin"] = ""
            out.append(card)
        elif mine and status in {"active", "confirming"}:
            out.append(public_card(row, mine=True))
    return out


def _insert(card: dict) -> dict:
    execute(
        """
        INSERT INTO gift_cards (
          id, pan, pin, amount, balance, holder, owner_user_id, owner_email, buyer_email,
          from_user_id, from_email, phone, note, theme, pay_ref, redeem_code, pending_email,
          pending_name, qr_secret, status, created_at, transferred_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            card["id"],
            card["pan"],
            card["pin"],
            int(card["amount"]),
            int(card["balance"]),
            card.get("holder") or "",
            card.get("owner_user_id"),
            card.get("owner_email") or "",
            card.get("buyer_email") or "",
            card.get("from_user_id"),
            card.get("from_email") or "",
            card.get("phone") or "",
            card.get("note") or "",
            card.get("theme") or _theme(int(card["amount"])),
            card.get("pay_ref") or None,
            card.get("redeem_code"),
            card.get("pending_email") or "",
            card.get("pending_name") or "",
            card.get("qr_secret") or secrets.token_urlsafe(18),
            card.get("status") or "active",
            card.get("created_at") or iso(),
            card.get("transferred_at"),
        ),
    )
    return fetchone("SELECT * FROM gift_cards WHERE id = ?", (card["id"],)) or card


def issue_card(user: dict, body: dict, *, paid: bool) -> dict:
    if not paid:
        return {"ok": False, "error": "Pay for the card first, then it can be issued."}
    amount = int(round(float(body.get("amount") or 0)))
    if amount not in GIFT_AMOUNTS:
        return {"ok": False, "error": "Gift cards are KES 2,000, 5,000 or 10,000."}
    pay_ref = str(body.get("payRef") or body.get("pay_ref") or "").strip()
    if pay_ref:
        existing = fetchone("SELECT * FROM gift_cards WHERE pay_ref = ?", (pay_ref,))
        if existing:
            return {"ok": True, "card": public_card(existing), "exists": True}
    card_id = str(body.get("id") or "").strip() or f"GC-{secrets.token_hex(5).upper()}"
    found = fetchone("SELECT * FROM gift_cards WHERE id = ?", (card_id,))
    if found:
        return {"ok": True, "card": public_card(found), "exists": True}
    email = (user.get("email") or "").strip().lower()
    row = _insert(
        {
            "id": card_id,
            "pan": str(body.get("pan") or "")[:19],
            "pin": str(body.get("pin") or "")[:8],
            "amount": amount,
            "balance": int(body.get("balance") or amount),
            "holder": str(body.get("holder") or user.get("name") or "Nizu customer")[:80],
            "owner_user_id": int(user["id"]),
            "owner_email": email,
            "buyer_email": email,
            "phone": str(body.get("phone") or user.get("phone") or "")[:32],
            "note": str(body.get("note") or "")[:120],
            "theme": str(body.get("theme") or _theme(amount)),
            "pay_ref": pay_ref,
            "status": "active",
            "created_at": str(body.get("at") or iso()),
        }
    )
    send_to = str(body.get("sendTo") or body.get("theirEmail") or "").strip().lower()
    if send_to and valid_email(send_to) and send_to != email:
        moved = transfer_card(user, {"id": row["id"], "email": send_to, "name": str(body.get("theirName") or "")})
        if moved.get("ok"):
            return moved
    return {"ok": True, "card": public_card(row)}


def _send_confirm_mail(
    to_email: str, to_name: str, their_name: str, their_email: str, amount: int, code: str
) -> bool:
    shop = shop_public_url()
    first = (to_name or "there").split(" ")[0]
    who = their_name or their_email
    extra = f"""
      <p style="margin:0 0 12px;font-size:22px;font-weight:800">KES {int(amount):,}</p>
      <p style="margin:0 0 12px">To send this Nizu gift card to {_esc_name(who)} ({_esc_name(their_email)}), key this code in on your gift cards. That confirms the transfer — then we email the same code to them.</p>
      <p style="margin:0 0 16px;padding:14px 16px;background:#111;color:#fff;font-size:22px;letter-spacing:.12em;font-weight:800;text-align:center;border-radius:12px">{code}</p>
      <p style="margin:0 0 12px;color:#667085;font-size:13px">Until you confirm, the card stays on your profile.</p>
    """
    EMAIL["gift-confirm"] = {
        "subject": "Confirm your Nizu gift card transfer",
        "title": "Confirm this transfer",
        "lead": f"Key this code in on your gift cards to send it: {code}",
    }
    text, html = shop_email_html("gift-confirm", first, extra, show_arrivals=False)
    text = (
        f"Hi {first},\n\nTo send your KES {int(amount):,} Nizu gift card to {who} ({their_email}), "
        f"key in this code on your gift cards:\n\n{code}\n\n"
        f"That confirms the transfer. We then email the same code to them.\n{shop}\n"
    )
    return send_email(to_email, EMAIL["gift-confirm"]["subject"], text, html)


def _send_code_mail(to_email: str, to_name: str, from_name: str, amount: int, code: str, note: str) -> bool:
    shop = shop_public_url()
    first = (to_name or "there").split(" ")[0]
    extra = f"""
      <p style="margin:0 0 12px;font-size:22px;font-weight:800">KES {int(amount):,}</p>
      <p style="margin:0 0 12px">{_esc_name(from_name)} sent you a Nizu gift card. Sign in at the shop, open Gifts, and key in this code:</p>
      <p style="margin:0 0 16px;padding:14px 16px;background:#111;color:#fff;font-size:22px;letter-spacing:.12em;font-weight:800;text-align:center;border-radius:12px">{code}</p>
      <p style="margin:0 0 12px;color:#667085;font-size:13px">Spend it on any jersey, gym wear, boots or ball at Shop B25, Tashmara Mall, Meru.</p>
      {f'<p style="margin:0 0 12px"><em>“{_esc_name(note)}”</em></p>' if note else ""}
    """
    EMAIL["gift-code"] = {
        "subject": f"{from_name} sent you a Nizu gift card",
        "title": "A gift card for you",
        "lead": f"Key this code in under Gifts after you sign in: {code}",
    }
    text, html = shop_email_html("gift-code", first, extra, show_arrivals=True)
    text = (
        f"Hi {first},\n\n{from_name} sent you a Nizu gift card worth KES {int(amount):,}.\n\n"
        f"Your code: {code}\n\nSign in, open Gifts, and key in the code.\n{shop}\n"
    )
    return send_email(to_email, EMAIL["gift-code"]["subject"], text, html)


def _esc_name(value: str) -> str:
    return (
        str(value or "")
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


def transfer_card(user: dict, body: dict) -> dict:
    card_id = str(body.get("id") or body.get("cardId") or "").strip()
    to_email = str(body.get("email") or "").strip().lower()
    to_name = str(body.get("name") or "").strip()[:80]
    if not card_id:
        return {"ok": False, "error": "Pick a gift card to send."}
    if not valid_email(to_email):
        return {"ok": False, "error": "Add the receiver’s email so we can send the code."}
    uid = int(user["id"])
    mine_email = (user.get("email") or "").strip().lower()
    if to_email == mine_email:
        return {"ok": False, "error": "Send it to someone else — that email is already on your account."}
    row = fetchone("SELECT * FROM gift_cards WHERE id = ?", (card_id,))
    if not row:
        local = body.get("card") if isinstance(body.get("card"), dict) else {}
        if local.get("id") == card_id and int(local.get("amount") or 0) in GIFT_AMOUNTS:
            issued = issue_card(
                user,
                {
                    **local,
                    "amount": local.get("amount"),
                    "payRef": local.get("payRef") or f"local-{card_id}",
                },
                paid=True,
            )
            if not issued.get("ok"):
                return issued
            row = fetchone("SELECT * FROM gift_cards WHERE id = ?", (card_id,))
    if not row:
        return {"ok": False, "error": "That gift card is not on this account."}
    owner = int(row.get("owner_user_id") or 0) == uid or (row.get("owner_email") or "").lower() == mine_email
    if not owner or str(row.get("status") or "") not in {"active", "confirming"}:
        return {"ok": False, "error": "Only the person holding the card can transfer it."}
    if int(row.get("balance") or 0) < 1:
        return {"ok": False, "error": "This card has no balance left."}
    code = mint_code()
    for _ in range(6):
        try:
            execute(
                """
                UPDATE gift_cards
                SET from_user_id = ?,
                    from_email = ?,
                    pending_email = ?,
                    pending_name = ?,
                    redeem_code = ?,
                    sender_confirmed = 0,
                    status = 'confirming',
                    transferred_at = NULL
                WHERE id = ?
                """,
                (uid, mine_email, to_email, to_name, code, card_id),
            )
            rotate_qr_secret(card_id)
            break
        except UniqueError:
            code = mint_code()
    else:
        return {"ok": False, "error": "Could not mint a unique code. Try again."}
    from_name = str(user.get("name") or "Someone")[:80]
    mailed = _send_confirm_mail(mine_email, from_name, to_name or to_email, to_email, int(row["amount"]), code)
    updated = fetchone("SELECT * FROM gift_cards WHERE id = ?", (card_id,))
    card = public_card(updated or row, mine=True)
    return {
        "ok": True,
        "card": card,
        "email": mailed,
        "sentTo": to_email,
        "confirming": True,
        "message": f"We emailed you a code. Key it in to confirm the transfer to {to_email}.",
    }


def confirm_transfer(user: dict, body: dict) -> dict:
    card_id = str(body.get("id") or body.get("cardId") or "").strip()
    code = normalize_code(body.get("code") or "")
    if not code:
        return {"ok": False, "error": "Key in the code from the email we sent you."}
    uid = int(user["id"])
    mine_email = (user.get("email") or "").strip().lower()
    row = fetchone("SELECT * FROM gift_cards WHERE id = ?", (card_id,)) if card_id else None
    if not row and code:
        row = fetchone(
            """
            SELECT * FROM gift_cards
            WHERE redeem_code = ?
              AND (from_user_id = ? OR from_email = ? OR owner_user_id = ? OR owner_email = ?)
            """,
            (code, uid, mine_email, uid, mine_email),
        )
    if not row:
        return {"ok": False, "error": "That gift card is not on this account."}
    card_id = str(row["id"])
    owner = int(row.get("owner_user_id") or 0) == uid or (row.get("owner_email") or "").lower() == mine_email
    from_me = int(row.get("from_user_id") or 0) == uid or (row.get("from_email") or "").lower() == mine_email
    status = str(row.get("status") or "")
    waiting = (status == "confirming" and owner) or (status == "pending" and from_me and not _sender_confirmed(row))
    if not waiting:
        return {"ok": False, "error": "This transfer is not waiting for your confirmation."}
    if normalize_code(row.get("redeem_code") or "") != code:
        return {"ok": False, "error": "That code did not match. Check the email we sent you."}
    to_email = str(row.get("pending_email") or "").strip().lower()
    to_name = str(row.get("pending_name") or "")
    already_pending = status == "pending"
    execute(
        """
        UPDATE gift_cards
        SET owner_user_id = NULL,
            owner_email = '',
            sender_confirmed = 1,
            status = 'pending',
            transferred_at = ?
        WHERE id = ?
        """,
        (iso(), card_id),
    )
    rotate_qr_secret(card_id)
    from_name = str(user.get("name") or "Someone")[:80]
    mailed = True
    if not already_pending:
        mailed = _send_code_mail(
            to_email, to_name or to_email, from_name, int(row["amount"]), code, str(row.get("note") or "")
        )
    updated = fetchone("SELECT * FROM gift_cards WHERE id = ?", (card_id,))
    card = public_card(updated or row, mine=False)
    card["sent"] = True
    card["pan"] = ""
    card["pin"] = ""
    return {
        "ok": True,
        "card": card,
        "email": mailed,
        "sentTo": to_email,
        "message": f"Transfer confirmed. We emailed the code to {to_email}. They key it in under Gifts.",
    }


def cancel_transfer(user: dict, body: dict) -> dict:
    card_id = str(body.get("id") or body.get("cardId") or "").strip()
    if not card_id:
        return {"ok": False, "error": "Pick the gift card to keep."}
    uid = int(user["id"])
    mine_email = (user.get("email") or "").strip().lower()
    row = fetchone("SELECT * FROM gift_cards WHERE id = ?", (card_id,))
    if not row:
        return {"ok": False, "error": "That gift card is not on this account."}
    owner = int(row.get("owner_user_id") or 0) == uid or (row.get("owner_email") or "").lower() == mine_email
    from_me = int(row.get("from_user_id") or 0) == uid or (row.get("from_email") or "").lower() == mine_email
    status = str(row.get("status") or "")
    waiting = (status == "confirming" and owner) or (status == "pending" and from_me and not _sender_confirmed(row))
    if not waiting:
        return {"ok": False, "error": "There is no transfer waiting to cancel."}
    execute(
        """
        UPDATE gift_cards
        SET owner_user_id = COALESCE(owner_user_id, from_user_id, ?),
            owner_email = CASE WHEN owner_email != '' THEN owner_email ELSE COALESCE(from_email, ?) END,
            from_user_id = NULL,
            from_email = '',
            pending_email = '',
            pending_name = '',
            redeem_code = NULL,
            sender_confirmed = 0,
            status = 'active',
            transferred_at = NULL
        WHERE id = ?
        """,
        (uid, mine_email, card_id),
    )
    rotate_qr_secret(card_id)
    updated = fetchone("SELECT * FROM gift_cards WHERE id = ?", (card_id,))
    return {"ok": True, "card": public_card(updated or row, mine=True), "message": "Transfer cancelled. The card is still yours."}


def redeem_card(user: dict, body: dict) -> dict:
    code = normalize_code(body.get("code") or "")
    if not code:
        return {"ok": False, "error": "Use the code from the email, like NIZU-7K2M-P9Q4."}
    row = fetchone("SELECT * FROM gift_cards WHERE redeem_code = ? AND status = 'pending'", (code,))
    if not row:
        return {"ok": False, "error": "That code is not open. Check the email, or ask the sender to transfer again."}
    if not _sender_confirmed(row):
        return {"ok": False, "error": "The sender still has to key in the code to confirm this transfer."}
    email = (user.get("email") or "").strip().lower()
    execute(
        """
        UPDATE gift_cards
        SET owner_user_id = ?,
            owner_email = ?,
            holder = CASE WHEN pending_name != '' THEN pending_name ELSE holder END,
            redeem_code = NULL,
            pending_email = '',
            status = 'active'
        WHERE id = ?
        """,
        (int(user["id"]), email, row["id"]),
    )
    rotate_qr_secret(row["id"])
    updated = fetchone("SELECT * FROM gift_cards WHERE id = ?", (row["id"],))
    return {"ok": True, "card": public_card(updated or row), "message": "Gift card is on your profile."}


def _qr_key() -> bytes:
    env = os.environ.get("GIFT_QR_SECRET") or ""
    if env:
        return env.encode("utf-8")
    path = Path(__file__).resolve().parent / "data" / "gift_qr.key"
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        return path.read_bytes()
    key = secrets.token_bytes(32)
    path.write_bytes(key)
    return key


def _sign_qr(card_id: str, owner_id: int, secret: str, nonce: str, exp: int) -> str:
    msg = f"{card_id}|{owner_id}|{secret}|{nonce}|{exp}".encode("utf-8")
    return hmac.new(_qr_key(), msg, hashlib.sha256).hexdigest()[:16]


def issue_qr(user: dict, body: dict) -> dict:
    card_id = str(body.get("id") or body.get("cardId") or "").strip()
    if not card_id:
        return {"ok": False, "error": "Pick a gift card."}
    uid = int(user["id"])
    email = (user.get("email") or "").strip().lower()
    row = fetchone("SELECT * FROM gift_cards WHERE id = ?", (card_id,))
    if not row:
        return {"ok": False, "error": "That gift card is not on this account."}
    owner = int(row.get("owner_user_id") or 0) == uid or (row.get("owner_email") or "").lower() == email
    if not owner or str(row.get("status") or "") != "active":
        return {"ok": False, "error": "Only the owner can show this till QR."}
    if int(row.get("balance") or 0) < 1:
        return {"ok": False, "error": "This card has no balance left."}
    secret = str(row.get("qr_secret") or "") or rotate_qr_secret(card_id)
    nonce = secrets.token_hex(4)
    exp = int(time.time()) + 300
    execute(
        "INSERT INTO gift_scans (nonce, card_id, owner_user_id, exp, used, created_at) VALUES (?, ?, ?, ?, 0, ?)",
        (nonce, card_id, uid, exp, iso()),
    )
    sig = _sign_qr(card_id, uid, secret, nonce, exp)
    payload = f"NG1|{card_id}|{uid}|{nonce}|{exp}|{sig}"
    return {
        "ok": True,
        "payload": payload,
        "exp": exp,
        "message": "Show this QR at the till. It is unique to you and expires in 5 minutes.",
    }


def scan_qr(admin: dict, body: dict) -> dict:
    raw = str(body.get("payload") or body.get("code") or body.get("barcode") or "").strip()
    parts = raw.split("|")
    if len(parts) != 6 or parts[0] != "NG1":
        return {"ok": False, "error": "That is not a Nizu gift QR."}
    _, card_id, owner_s, nonce, exp_s, sig = parts
    try:
        owner_id = int(owner_s)
        exp = int(exp_s)
    except ValueError:
        return {"ok": False, "error": "That gift QR is damaged."}
    if exp < int(time.time()):
        return {"ok": False, "error": "That QR has expired. Ask the owner to tap the card again."}
    row = fetchone("SELECT * FROM gift_cards WHERE id = ?", (card_id,))
    if not row:
        return {"ok": False, "error": "That gift card is not in the till."}
    secret = str(row.get("qr_secret") or "")
    expected = _sign_qr(card_id, owner_id, secret, nonce, exp)
    if not secret or not hmac.compare_digest(expected, sig):
        return {"ok": False, "error": "That QR is not valid. It may have been copied or the card moved."}
    scan = fetchone("SELECT * FROM gift_scans WHERE nonce = ?", (nonce,))
    if not scan or int(scan.get("used") or 0) == 1:
        return {"ok": False, "error": "That QR was already used. Ask the owner to tap the card again."}
    current_owner = int(row.get("owner_user_id") or 0)
    if current_owner != owner_id:
        return {"ok": False, "error": "This QR is not for the person who owns the card now."}
    if str(row.get("status") or "") != "active":
        return {"ok": False, "error": "This gift card is not active."}
    execute("UPDATE gift_scans SET used = 1 WHERE nonce = ?", (nonce,))
    return {
        "ok": True,
        "card": {
            "id": row["id"],
            "holder": row.get("holder") or "",
            "ownerEmail": row.get("owner_email") or "",
            "amount": int(row.get("amount") or 0),
            "balance": int(row.get("balance") or 0),
            "status": row.get("status") or "",
        },
        "ownerId": owner_id,
        "scannedBy": admin.get("email") or "",
        "message": f"Valid Nizu card for {row.get('holder') or row.get('owner_email') or 'the owner'}. Balance KES {int(row.get('balance') or 0):,}.",
    }
