"""Shop discounts and favourite-club offer emails."""
from __future__ import annotations

import json
from pathlib import Path

from auth_store import (
    fetchall,
    parse_favs,
    send_email,
    shop_public_url,
    unsub_token,
    valid_email,
)
from notify import EMAIL, _email_img, _esc, shop_email_html

ROOT = Path(__file__).resolve().parent
PATH = ROOT / "data" / "discounts.json"


def load_discounts() -> dict:
    if not PATH.exists():
        return {}
    try:
        data = json.loads(PATH.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, json.JSONDecodeError):
        return {}


def save_discounts(rows: dict) -> dict:
    PATH.parent.mkdir(parents=True, exist_ok=True)
    PATH.write_text(json.dumps(rows, indent=2), encoding="utf-8")
    return rows


def discount_key(body: dict) -> tuple[str, str, str]:
    product_id = str(body.get("productId") or body.get("clubId") or "").strip()[:40]
    season = str(body.get("season") or "").strip()[:12]
    if season.lower() in {"", "all", "any", "*"}:
        return product_id, product_id, ""
    return f"{product_id}|{season}", product_id, season


def build_discount(body: dict) -> dict:
    key, product_id, season = discount_key(body)
    if not product_id:
        return {"ok": False, "error": "Pick a club or product."}
    try:
        percent = int(round(float(body.get("percent") or 0)))
    except (TypeError, ValueError):
        return {"ok": False, "error": "Enter a discount percent."}
    if percent < 0 or percent > 80:
        return {"ok": False, "error": "Discount must be between 0 and 80 percent."}
    try:
        was = int(round(float(body.get("was") or 1400)))
    except (TypeError, ValueError):
        was = 1400
    price = int(round(was * (100 - percent) / 100)) if percent else was
    if percent <= 0:
        return {"ok": True, "removed": True, "key": key, "productId": product_id, "season": season}
    return {
        "ok": True,
        "key": key,
        "discount": {
            "productId": product_id,
            "season": season,
            "team": str(body.get("team") or product_id)[:80],
            "percent": percent,
            "was": was,
            "price": price,
            "image": str(body.get("image") or ""),
            "note": str(body.get("note") or "")[:200],
            "active": True,
        },
    }


def upsert_discount(body: dict) -> dict:
    built = build_discount(body or {})
    if not built.get("ok"):
        return built
    rows = load_discounts()
    if built.get("removed"):
        rows.pop(built["key"], None)
        save_discounts(rows)
        return {"ok": True, "removed": True, "discounts": rows, "emailed": 0}
    row = built["discount"]
    rows[built["key"]] = row
    save_discounts(rows)
    emailed = 0
    sms = 0
    if body.get("email"):
        result = email_club_discount(row)
        emailed = int(result.get("email") or 0)
        sms = int(result.get("sms") or 0)
        if not result.get("ok"):
            return {**result, "discounts": rows, "saved": True}
    return {"ok": True, "discount": row, "discounts": rows, "emailed": emailed, "sms": sms}


def upsert_many(body: dict) -> dict:
    items = body.get("items") if isinstance(body.get("items"), list) else []
    if not items:
        return {"ok": False, "error": "Pick products to discount."}
    rows = load_discounts()
    saved = []
    removed = 0
    for item in items:
        built = build_discount(item if isinstance(item, dict) else {})
        if not built.get("ok"):
            continue
        if built.get("removed"):
            if rows.pop(built["key"], None) is not None:
                removed += 1
            continue
        rows[built["key"]] = built["discount"]
        saved.append(built["discount"])
    save_discounts(rows)
    emailed = 0
    if body.get("email"):
        seen = set()
        for row in saved:
            club = str(row.get("productId") or "").split("|")[0]
            if not club or club in seen:
                continue
            seen.add(club)
            emailed += int(email_club_discount(row).get("email") or 0)
    return {
        "ok": True,
        "discounts": rows,
        "saved": len(saved),
        "removed": removed,
        "emailed": emailed,
    }


def fans_of(club_id: str) -> list[dict]:
    want = str(club_id or "").strip()
    people = []
    if not want:
        return people
    for row in fetchall(
        "SELECT name, email, phone, favorites FROM users WHERE role = 'customer' AND marketing_opt_in = 1"
    ):
        favs = parse_favs(row.get("favorites"))
        if want not in favs:
            continue
        email = str(row.get("email") or "").strip().lower()
        if not valid_email(email):
            continue
        people.append(
            {
                "name": row.get("name") or "",
                "email": email,
                "phone": row.get("phone") or "",
            }
        )
    return people


def email_club_discount(row: dict) -> dict:
    club_id = str(row.get("productId") or "").split("|")[0]
    team = row.get("team") or club_id
    fans = fans_of(club_id)
    if not fans:
        return {
            "ok": True,
            "email": 0,
            "sms": 0,
            "error": f"Saved. No signed-in {team} fans to email yet. Customers must heart the club while signed in, and stay subscribed.",
        }
    shop = shop_public_url()
    hero = _email_img(row.get("image") or "")
    sent = 0
    for person in fans:
        email = person["email"]
        unsub = f"{shop}/unsubscribe?t={unsub_token(email)}"
        extra = f"""
          <p style="margin:0 0 12px;font-size:22px;font-weight:800">{int(row.get('percent') or 0)}% off {_esc(team)}</p>
          <p style="margin:0 0 12px">Was {_esc(f"KES {int(row.get('was') or 0):,}")}. Now {_esc(f"KES {int(row.get('price') or 0):,}")} at Shop B25, Tashmara Mall, Meru.</p>
          <p style="margin:0 0 12px;color:#667085;font-size:13px">You're getting this because {_esc(team)} is in your Nizu favourites.</p>
        """
        copy = {
            "subject": f"{int(row.get('percent') or 0)}% off {team} at Nizu's Fashion",
            "title": f"{team} is on sale",
            "lead": row.get("note") or f"A deal on {team} kits, because you saved the club.",
        }
        EMAIL["club-sale"] = copy
        text, html = shop_email_html(
            "club-sale",
            person.get("name") or "",
            extra,
            hero=hero,
            show_arrivals=False,
            unsub_url=unsub,
            team_note=team,
        )
        if send_email(email, copy["subject"], text, html):
            sent += 1
    return {"ok": True, "email": sent, "sms": 0, "audience": len(fans)}
