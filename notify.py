"""Order thank-you and shopper SMS/email for Nizu's Fashion."""
from __future__ import annotations

import time

from auth_store import (
    execute,
    fetchall,
    fetchone,
    iso,
    kenya_msisdn,
    send_email,
    send_sms,
    shop_public_url,
    user_by_email,
    valid_email,
)

SHOP = "Nizu's Fashion"
SHOP_LINE = "Shop B25, Tashmara Mall, Meru"
CARE = "+254 711 392 840"
GH = "https://raw.githubusercontent.com/preston-254/Nizus-fashion/main"
BANNER = f"{GH}/images/banners/kits/chelsea.png"
ARRIVALS = [
    ("Chelsea 26/27", f"{GH}/images/banners/kits/chelsea.png"),
    ("Arsenal 26/27", f"{GH}/images/banners/kits/arsenal.png"),
    ("Man United 26/27", f"{GH}/images/banners/kits/united.png"),
]
_LAST_ORDER: dict[str, float] = {}

SMS = {
    "thanks": (
        "Thank you so much for shopping at Nizu's Fashion. "
        "Your order {order_id} is confirmed. {shop}. {care}"
    ),
    "welcome": (
        "You're on Nizu's Fashion updates. We'll text you new arrivals, kit drops and deals. "
        f"{SHOP_LINE}."
    ),
    "arrivals": (
        "New kits just landed at Nizu's Fashion. This season jerseys KES 1,400, last season KES 500. "
        f"Come see them at {SHOP_LINE}."
    ),
    "discount": (
        "Nizu's Fashion deal: last-season and retro kits KES 500 this week. This season still KES 1,400. "
        f"{SHOP_LINE}."
    ),
    "reminder": (
        "Missing your club colours? Nizu's Fashion still has this season kits at KES 1,400. "
        f"Drop by {SHOP_LINE} — we'd love to see you."
    ),
}

EMAIL = {
    "thanks": {
        "subject": "Thank you so much for shopping at Nizu's Fashion",
        "title": "Thank you so much",
        "lead": "Your order is confirmed. We packed this with care at Tashmara Mall.",
    },
    "arrivals": {
        "subject": "New kits just landed at Nizu's Fashion",
        "title": "New arrivals",
        "lead": "This season jerseys are in at KES 1,400. Last season and retro kits are KES 500.",
    },
    "discount": {
        "subject": "This week's deal at Nizu's Fashion",
        "title": "A deal for you",
        "lead": "Last-season and retro kits are KES 500 this week. This season stays KES 1,400.",
    },
    "reminder": {
        "subject": "We saved your club colours at Nizu's Fashion",
        "title": "Come back for your kit",
        "lead": "Your club is still on the rail at Shop B25. Drop in when you are next in Meru.",
    },
}


def _esc(value: str) -> str:
    return (
        str(value or "")
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


def pretty_kenya(phone: str) -> str:
    digits = kenya_msisdn(phone)
    if not digits:
        return ""
    return "0" + digits[3:]


def remember_shopper(name: str, email: str, phone: str, order_id: str) -> bool:
    msisdn = kenya_msisdn(phone)
    email = (email or "").strip().lower()
    name = (name or "").strip()[:80]
    first = False
    if msisdn:
        existing = fetchone("SELECT msisdn FROM shoppers WHERE msisdn = ?", (msisdn,))
        first = not existing
        if existing:
            execute(
                """
                UPDATE shoppers
                SET email = COALESCE(NULLIF(?, ''), email),
                    name = COALESCE(NULLIF(?, ''), name),
                    last_order = ?,
                    opted_in = 1
                WHERE msisdn = ?
                """,
                (email, name, order_id or "", msisdn),
            )
        else:
            execute(
                """
                INSERT INTO shoppers (msisdn, email, name, last_order, opted_in, created_at)
                VALUES (?, ?, ?, ?, 1, ?)
                """,
                (msisdn, email, name, order_id or "", iso()),
            )
    if email and valid_email(email):
        user = user_by_email(email)
        if user:
            phone_value = pretty_kenya(phone)
            execute(
                """
                UPDATE users
                SET marketing_opt_in = 1,
                    phone = CASE WHEN phone IS NULL OR phone = '' THEN ? ELSE phone END
                WHERE id = ?
                """,
                (phone_value, int(user["id"])),
            )
    return first


def _arrivals_table() -> str:
    cells = "".join(
        f"""
        <td align="center" style="padding:6px;width:33%">
          <img src="{src}" alt="{_esc(label)}" width="160" style="display:block;width:100%;max-width:160px;height:auto;border-radius:8px;border:1px solid #eee">
          <p style="margin:8px 0 0;font-size:12px;color:#111;font-weight:700">{_esc(label)}</p>
        </td>
        """
        for label, src in ARRIVALS
    )
    return f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>{cells}</tr></table>'


def shop_email_html(kind: str, name: str, extra_html: str = "") -> tuple[str, str]:
    copy = EMAIL[kind]
    first = (name or "there").split(" ")[0]
    shop = shop_public_url()
    text = (
        f"Hi {first},\n\n{copy['lead']}\n\n"
        f"{SHOP_LINE}. {CARE}\n{shop}\n\n"
        "This season jerseys KES 1,400 · last season and retro KES 500."
    )
    html = f"""
    <div style="margin:0;padding:0;background:#f5f5f5">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5">
        <tr><td align="center" style="padding:24px 12px">
          <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fff;border-radius:16px;overflow:hidden;font-family:Inter,Arial,sans-serif;color:#111">
            <tr><td style="background:#111;color:#fff;padding:18px 24px;font-weight:800;letter-spacing:.08em;text-transform:uppercase">Nizu's Fashion</td></tr>
            <tr><td style="padding:0"><img src="{BANNER}" alt="Nizu's Fashion kits" width="560" style="display:block;width:100%;height:auto"></td></tr>
            <tr><td style="padding:24px">
              <h1 style="margin:0 0 8px;font-size:26px">{_esc(copy['title'])}</h1>
              <p style="margin:0 0 14px;font-size:15px;line-height:1.55">Hi {_esc(first)}, {_esc(copy['lead'])}</p>
              {extra_html}
              <p style="margin:18px 0 8px;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#667085">New arrivals</p>
              {_arrivals_table()}
              <p style="margin:22px 0 0">
                <a href="{_esc(shop)}" style="display:inline-block;background:#111;color:#fff;padding:12px 18px;border-radius:999px;text-decoration:none;font-weight:700">Shop kits</a>
              </p>
              <p style="margin:18px 0 0;font-size:13px;color:#667085">{_esc(SHOP_LINE)} · {_esc(CARE)}</p>
            </td></tr>
          </table>
        </td></tr>
      </table>
    </div>
    """
    return text, html


def notify_paid_order(payload: dict) -> dict:
    phone = str(payload.get("phone") or "")
    email = str(payload.get("email") or "").strip().lower()
    name = str(payload.get("name") or "").strip()[:80]
    order_id = str(payload.get("orderId") or payload.get("order_id") or "").strip()
    total = payload.get("total")
    items = payload.get("items") or []
    msisdn = kenya_msisdn(phone)
    if not msisdn and not (email and valid_email(email)):
        return {"ok": False, "error": "Add a Kenyan mobile or email for the receipt."}
    stamp_key = msisdn or email
    now = time.time()
    if stamp_key and now - _LAST_ORDER.get(stamp_key, 0) < 20:
        return {"ok": True, "sms": False, "email": False, "skipped": True}
    _LAST_ORDER[stamp_key] = now
    first = remember_shopper(name, email, phone, order_id)
    lines = []
    if order_id:
        lines.append(f"Order {order_id}")
    if total not in (None, ""):
        try:
            lines.append(f"Total KES {int(round(float(total))):,}".replace(",", ","))
        except (TypeError, ValueError):
            pass
    if isinstance(items, list):
        for row in items[:6]:
            lines.append(str(row))
    extra = "".join(f"<p style='margin:0 0 6px;font-size:14px'>{_esc(line)}</p>" for line in lines)
    sms_ok = False
    if msisdn:
        sms_ok = send_sms(msisdn, SMS["thanks"].format(order_id=order_id or "Nizu", shop=SHOP_LINE, care=CARE))
        if first:
            send_sms(msisdn, SMS["welcome"])
    mail_ok = False
    if email and valid_email(email):
        text, html = shop_email_html("thanks", name, extra)
        mail_ok = send_email(email, EMAIL["thanks"]["subject"], text, html)
    return {"ok": True, "sms": sms_ok, "email": mail_ok}


def _audience() -> list[dict]:
    people: dict[str, dict] = {}
    for row in fetchall("SELECT msisdn, email, name FROM shoppers WHERE opted_in = 1"):
        key = kenya_msisdn(row.get("msisdn") or "") or (row.get("email") or "").lower()
        if not key:
            continue
        people[key] = {
            "phone": row.get("msisdn") or "",
            "email": (row.get("email") or "").strip().lower(),
            "name": row.get("name") or "",
        }
    for row in fetchall(
        "SELECT name, email, phone FROM users WHERE role = 'customer' AND marketing_opt_in = 1"
    ):
        email = (row.get("email") or "").strip().lower()
        phone = kenya_msisdn(row.get("phone") or "")
        key = phone or email
        if not key:
            continue
        current = people.get(key) or {"phone": "", "email": "", "name": ""}
        current["phone"] = current["phone"] or phone
        current["email"] = current["email"] or email
        current["name"] = current["name"] or (row.get("name") or "")
        people[key] = current
    return list(people.values())


def broadcast(kind: str) -> dict:
    if kind not in {"arrivals", "discount", "reminder"}:
        return {"ok": False, "error": "Unknown message."}
    audience = _audience()
    if not audience:
        return {"ok": False, "error": "No shoppers on the list yet. They join after a paid order."}
    sms_n = 0
    mail_n = 0
    seen_mail: set[str] = set()
    seen_sms: set[str] = set()
    for person in audience:
        msisdn = kenya_msisdn(person.get("phone") or "")
        email = (person.get("email") or "").strip().lower()
        if msisdn and msisdn not in seen_sms:
            seen_sms.add(msisdn)
            if send_sms(msisdn, SMS[kind]):
                sms_n += 1
        if email and valid_email(email) and email not in seen_mail:
            seen_mail.add(email)
            text, html = shop_email_html(kind, person.get("name") or "")
            if send_email(email, EMAIL[kind]["subject"], text, html):
                mail_n += 1
    return {"ok": True, "kind": kind, "sms": sms_n, "email": mail_n, "audience": len(audience)}
