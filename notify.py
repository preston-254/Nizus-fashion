"""Order thank-you, dispatch, and shopper SMS/email for Nizu's Fashion."""
from __future__ import annotations

import time
from datetime import datetime

from auth_store import (
    execute,
    fetchall,
    fetchone,
    iso,
    kenya_msisdn,
    last_sms_error,
    send_email,
    send_sms,
    shop_public_url,
    unsub_token,
    user_by_email,
    valid_email,
)

SHOP_LINE = "Shop B25, Tashmara Mall, Meru"
CARE = "+254 711 392 840"
GH = "https://raw.githubusercontent.com/preston-254/Nizus-fashion/main"
BANNER = f"{GH}/images/banners/kits/chelsea.png"
XMAS_BANNER = f"{GH}/images/banners/christmas.png"
ARRIVALS = [
    ("Chelsea 26/27", f"{GH}/images/banners/kits/chelsea.png"),
    ("Arsenal 26/27", f"{GH}/images/banners/kits/arsenal.png"),
    ("Man United 26/27", f"{GH}/images/banners/kits/united.png"),
]
_LAST_ORDER: dict[str, float] = {}

SMS = {
    "thanks": (
        "Thank you so much for shopping at Nizu's Fashion. "
        "Order {order_id} is confirmed. We'll text you new kits and deals. {shop}"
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
    "dispatch": (
        "Nizu's Fashion: Order {order_id} is on the way. "
        "Rider {rider} {phone}{bike}. {shop}"
    ),
    "ready": (
        "Nizu's Fashion: Order {order_id} is ready for pickup at Shop B25, Tashmara Mall, Meru. {care}"
    ),
}

EMAIL = {
    "thanks": {
        "subject": "Thank you so much for shopping at Nizu's Fashion",
        "title": "Thank you so much",
        "lead": "Your order is confirmed. Here is the kit you paid for.",
    },
    "dispatch": {
        "subject": "Your Nizu's Fashion order is on the way",
        "title": "Your order is on the way",
        "lead": "A rider has left Shop B25 with your order.",
    },
    "ready": {
        "subject": "Your Nizu's Fashion order is ready for pickup",
        "title": "Ready at Shop B25",
        "lead": "Your order is packed and waiting at Tashmara Mall.",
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
    "club-sale": {
        "subject": "A favourite club is on sale at Nizu's Fashion",
        "title": "Your club is on sale",
        "lead": "A deal on a kit you saved, at Shop B25, Tashmara Mall, Meru.",
    },
    "gift-code": {
        "subject": "Someone sent you a Nizu gift card",
        "title": "A gift card for you",
        "lead": "Key the code in under Gifts after you sign in.",
    },
    "gift-confirm": {
        "subject": "Confirm your Nizu gift card transfer",
        "title": "Confirm this transfer",
        "lead": "Key the code in on your gift cards to send it.",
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


def _email_img(url: str) -> str:
    text = str(url or "").strip()
    if not text:
        return ""
    if text.lower().endswith(".webp"):
        text = text[:-5] + ".png"
    if text.startswith("http://") or text.startswith("https://"):
        return text
    path = text.lstrip("/").replace("\\", "/")
    if path.startswith("../"):
        path = path[3:]
    return f"{GH}/{path}"


def _kes(value) -> str:
    try:
        return f"KES {int(round(float(value))):,}".replace(",", ",")
    except (TypeError, ValueError):
        return ""


def _item_rows(items) -> list[dict]:
    rows = []
    if not isinstance(items, list):
        return rows
    for row in items[:8]:
        if isinstance(row, str):
            rows.append({"title": row, "qty": 1, "size": "", "price": "", "image": "", "printName": "", "number": ""})
            continue
        if not isinstance(row, dict):
            continue
        rows.append(
            {
                "title": str(row.get("title") or row.get("name") or "Kit"),
                "qty": row.get("qty") or 1,
                "size": str(row.get("size") or ""),
                "price": row.get("price") or "",
                "image": _email_img(str(row.get("image") or "")),
                "printName": str(row.get("printName") or row.get("namePrint") or ""),
                "number": str(row.get("number") or ""),
                "badge": str(row.get("badge") or ""),
            }
        )
    return rows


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


def christmas_on() -> bool:
    now = datetime.now()
    return now.month == 12 or (now.month == 1 and now.day <= 6)


def _christmas_banner_html(shop: str) -> str:
    if not christmas_on():
        return ""
    return f"""
      <tr><td style="padding:0;background:#14532d">
        <img src="{_esc(XMAS_BANNER)}" alt="Merry Christmas from Nizu" width="560" style="display:block;width:100%;max-width:560px;height:auto;background:#14532d">
      </td></tr>
      <tr><td style="background:#9b1c1c;color:#fff;padding:12px 24px;text-align:center">
        <p style="margin:0;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#fde68a">Merry Christmas</p>
        <p style="margin:6px 0 0;font-weight:800;font-size:16px">Gift a kit from Nizu's Fashion</p>
        <p style="margin:6px 0 0;font-size:13px;color:#fecaca">Gift cards from KES 2,000. Transfer with a code to their email.</p>
        <p style="margin:10px 0 0"><a href="{_esc(shop)}" style="color:#fff;font-weight:700">Shop gifts</a></p>
      </td></tr>
    """


def _hero_html(url: str, alt: str) -> str:
    src = _email_img(url)
    if not src:
        return ""
    return (
        f'<tr><td style="padding:0;background:#f5f5f5" align="center">'
        f'<img src="{_esc(src)}" alt="{_esc(alt)}" width="560" '
        f'style="display:block;width:100%;max-width:560px;height:auto;max-height:420px;object-fit:contain;background:#f5f5f5">'
        f"</td></tr>"
    )


def _order_details_html(payload: dict) -> str:
    rows = _item_rows(payload.get("items"))
    order_id = str(payload.get("orderId") or payload.get("order_id") or "")
    pay = str(payload.get("pay") or payload.get("method") or "")
    drop = str(payload.get("drop") or payload.get("address") or "")
    mode = str(payload.get("mode") or "")
    bag = _kes(payload.get("bag"))
    delivery = _kes(payload.get("delivery"))
    total = _kes(payload.get("total"))
    bits = []
    if order_id:
        bits.append(f"<p style='margin:0 0 8px;font-size:16px;font-weight:800'>Order {_esc(order_id)}</p>")
    meta = []
    if pay:
        meta.append(pay)
    if mode == "pickup":
        meta.append("Pickup at Shop B25")
    elif drop:
        meta.append(drop)
    if meta:
        bits.append(f"<p style='margin:0 0 14px;color:#667085;font-size:13px'>{_esc(' · '.join(meta))}</p>")
    for row in rows:
        extra = []
        if row["size"] and row["size"] != "—":
            extra.append(f"Size {row['size']}")
        if row["printName"]:
            extra.append(row["printName"])
        if row["number"]:
            extra.append(f"No. {row['number']}")
        if row["badge"]:
            extra.append(row["badge"])
        detail = " · ".join(extra)
        img = (
            f"<img src='{_esc(row['image'])}' alt='' width='72' style='display:block;width:72px;height:auto;border-radius:8px;border:1px solid #eee'>"
            if row["image"]
            else ""
        )
        price = _kes(row["price"])
        bits.append(
            f"""
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px">
              <tr>
                <td width="84" valign="top">{img}</td>
                <td valign="top" style="padding-left:10px">
                  <p style="margin:0;font-weight:700">{int(row['qty'] or 1)}× {_esc(row['title'])}</p>
                  <p style="margin:4px 0 0;font-size:13px;color:#667085">{_esc(detail)}</p>
                  <p style="margin:6px 0 0;font-weight:700">{_esc(price)}</p>
                </td>
              </tr>
            </table>
            """
        )
    totals = []
    if bag:
        totals.append(f"<tr><td style='padding:2px 0;color:#667085'>Bag</td><td align='right'>{_esc(bag)}</td></tr>")
    if delivery:
        totals.append(f"<tr><td style='padding:2px 0;color:#667085'>Delivery</td><td align='right'>{_esc(delivery)}</td></tr>")
    if total:
        totals.append(f"<tr><td style='padding:8px 0 0;font-weight:800'>Total</td><td align='right' style='padding:8px 0 0;font-weight:800'>{_esc(total)}</td></tr>")
    if totals:
        bits.append(f"<table role='presentation' width='100%' cellpadding='0' cellspacing='0' style='margin-top:8px;border-top:1px solid #eee;padding-top:8px'>{''.join(totals)}</table>")
    return "".join(bits)


def _rider_html(payload: dict) -> str:
    rider = payload.get("rider") or {}
    if not isinstance(rider, dict):
        rider = {}
    name = str(rider.get("name") or payload.get("riderName") or "")
    phone = pretty_kenya(str(rider.get("phone") or payload.get("riderPhone") or "")) or str(rider.get("phone") or "")
    bike = str(rider.get("bike") or "")
    plate = str(rider.get("plate") or "")
    if not name and not phone:
        return ""
    extra = " · ".join(part for part in (bike, plate) if part)
    tel = kenya_msisdn(phone)
    call = f"+{tel}" if tel else phone
    return f"""
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;background:#111;color:#fff;border-radius:12px">
        <tr><td style="padding:16px 18px">
          <p style="margin:0;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#c8c8c8">Your rider</p>
          <p style="margin:6px 0 0;font-size:20px;font-weight:800">{_esc(name or "Nizu rider")}</p>
          <p style="margin:6px 0 0;font-size:15px">{_esc(phone)}{(' · ' + _esc(extra)) if extra else ''}</p>
          <p style="margin:10px 0 0"><a href="tel:{_esc(call)}" style="color:#fff;font-weight:700">Call the rider</a></p>
        </td></tr>
      </table>
    """


def shop_email_html(
    kind: str,
    name: str,
    extra_html: str = "",
    hero: str = "",
    show_arrivals: bool | None = None,
    unsub_url: str = "",
    team_note: str = "",
) -> tuple[str, str]:
    copy = EMAIL[kind]
    first = (name or "there").split(" ")[0]
    shop = shop_public_url()
    if show_arrivals is None:
        show_arrivals = kind in {"arrivals", "discount", "reminder", "club-sale"}
    hero_url = hero or (BANNER if show_arrivals else "")
    why = f" because {team_note} is in your favourites" if team_note else ""
    foot = (
        f"\nYou're getting this{why}. Unsubscribe: {unsub_url}\n"
        if unsub_url
        else ""
    )
    xmas_text = (
        "\nMerry Christmas from Nizu's Fashion. Gift cards from KES 2,000 — transfer a code to someone you love.\n"
        if christmas_on()
        else ""
    )
    text = (
        f"Hi {first},\n{xmas_text}\n{copy['lead']}\n\n"
        f"{SHOP_LINE}. {CARE}\n{shop}\n{foot}"
    )
    arrivals = (
        f"<p style='margin:18px 0 8px;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#667085'>New arrivals</p>{_arrivals_table()}"
        if show_arrivals
        else ""
    )
    unsub_html = (
        f"<p style='margin:18px 0 0;font-size:12px;color:#667085'>You're getting this{ _esc(why) }. "
        f"<a href='{_esc(unsub_url)}' style='color:#667085'>Unsubscribe from Nizu emails</a>.</p>"
        if unsub_url
        else ""
    )
    html = f"""
    <div style="margin:0;padding:0;background:#f5f5f5">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5">
        <tr><td align="center" style="padding:24px 12px">
          <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fff;border-radius:16px;overflow:hidden;font-family:Inter,Arial,sans-serif;color:#111">
            <tr><td style="background:#111;color:#fff;padding:18px 24px;font-weight:800;letter-spacing:.08em;text-transform:uppercase">Nizu's Fashion</td></tr>
            {_christmas_banner_html(shop)}
            {_hero_html(hero_url, copy["title"])}
            <tr><td style="padding:24px">
              <h1 style="margin:0 0 8px;font-size:26px">{_esc(copy['title'])}</h1>
              <p style="margin:0 0 14px;font-size:15px;line-height:1.55">Hi {_esc(first)}, {_esc(copy['lead'])}</p>
              {extra_html}
              {arrivals}
              <p style="margin:22px 0 0">
                <a href="{_esc(shop)}" style="display:inline-block;background:#111;color:#fff;padding:12px 18px;border-radius:999px;text-decoration:none;font-weight:700">Shop kits</a>
              </p>
              <p style="margin:18px 0 0;font-size:13px;color:#667085">{_esc(SHOP_LINE)} · {_esc(CARE)}</p>
              {unsub_html}
            </td></tr>
          </table>
        </td></tr>
      </table>
    </div>
    """
    return text, html


def _hero_from_items(items) -> str:
    for row in _item_rows(items):
        if row.get("image"):
            return row["image"]
    return BANNER


def notify_paid_order(payload: dict) -> dict:
    phone = str(payload.get("phone") or "")
    email = str(payload.get("email") or "").strip().lower()
    name = str(payload.get("name") or "").strip()[:80]
    order_id = str(payload.get("orderId") or payload.get("order_id") or "").strip()
    msisdn = kenya_msisdn(phone)
    if not msisdn and not (email and valid_email(email)):
        return {"ok": False, "error": "Add a Kenyan mobile or email for the receipt."}
    stamp_key = f"pay:{msisdn or email}:{order_id}"
    now = time.time()
    if stamp_key and now - _LAST_ORDER.get(stamp_key, 0) < 20:
        return {"ok": True, "sms": False, "email": False, "skipped": True}
    _LAST_ORDER[stamp_key] = now
    remember_shopper(name, email, phone, order_id)
    extra = _order_details_html(payload)
    hero = _email_img(str(payload.get("image") or "")) or _hero_from_items(payload.get("items"))
    sms_ok = False
    sms_error = ""
    if msisdn:
        sms_ok = send_sms(msisdn, SMS["thanks"].format(order_id=order_id or "Nizu", shop=SHOP_LINE), transactional=True)
        if not sms_ok:
            sms_error = last_sms_error() or "Africa's Talking did not deliver the SMS."
    mail_ok = False
    if email and valid_email(email):
        text, html = shop_email_html("thanks", name, extra, hero=hero, show_arrivals=False)
        mail_ok = send_email(email, EMAIL["thanks"]["subject"] + (f" · {order_id}" if order_id else ""), text, html)
    return {"ok": True, "sms": sms_ok, "email": mail_ok, "smsError": sms_error}


def notify_dispatch(payload: dict) -> dict:
    phone = str(payload.get("phone") or "")
    email = str(payload.get("email") or "").strip().lower()
    name = str(payload.get("name") or "").strip()[:80]
    order_id = str(payload.get("orderId") or payload.get("order_id") or "").strip()
    pickup = str(payload.get("mode") or "") == "pickup"
    msisdn = kenya_msisdn(phone)
    if not msisdn and not (email and valid_email(email)):
        return {"ok": False, "error": "This order has no Kenyan mobile or email."}
    rider = payload.get("rider") if isinstance(payload.get("rider"), dict) else {}
    rider_name = str(rider.get("name") or "our rider")
    rider_phone = pretty_kenya(str(rider.get("phone") or "")) or str(rider.get("phone") or "")
    bike = " · ".join(part for part in (str(rider.get("bike") or ""), str(rider.get("plate") or "")) if part)
    kind = "ready" if pickup else "dispatch"
    extra = (_rider_html(payload) if not pickup else "") + _order_details_html(payload)
    hero = _email_img(str(payload.get("image") or "")) or _hero_from_items(payload.get("items"))
    sms_ok = False
    if msisdn:
        if pickup:
            sms_ok = send_sms(msisdn, SMS["ready"].format(order_id=order_id or "Nizu", care=CARE), transactional=True)
        else:
            sms_ok = send_sms(
                msisdn,
                SMS["dispatch"].format(
                    order_id=order_id or "Nizu",
                    rider=rider_name,
                    phone=rider_phone,
                    bike=f" · {bike}" if bike else "",
                    shop=SHOP_LINE,
                ),
                transactional=True,
            )
    mail_ok = False
    if email and valid_email(email):
        text, html = shop_email_html(kind, name, extra, hero=hero, show_arrivals=False)
        if not pickup and rider_name:
            text += f"\nRider {rider_name} {rider_phone} {bike}\n"
        mail_ok = send_email(email, EMAIL[kind]["subject"] + (f" · {order_id}" if order_id else ""), text, html)
    return {"ok": True, "sms": sms_ok, "email": mail_ok, "kind": kind}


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
            if send_sms(msisdn, SMS[kind], transactional=False):
                sms_n += 1
        if email and valid_email(email) and email not in seen_mail:
            seen_mail.add(email)
            unsub = f"{shop_public_url()}/unsubscribe?t={unsub_token(email)}"
            text, html = shop_email_html(kind, person.get("name") or "", show_arrivals=True, unsub_url=unsub)
            if send_email(email, EMAIL[kind]["subject"], text, html):
                mail_n += 1
    return {"ok": True, "kind": kind, "sms": sms_n, "email": mail_n, "audience": len(audience)}
