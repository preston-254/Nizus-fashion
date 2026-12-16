"""Download photographed 26/27 shirts from FootyLogos kit galleries (not DLS)."""
import os
import re
import time
import urllib.error
import urllib.request
from collections import deque
from io import BytesIO

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "images", "jerseys", "clubs")
HDR = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "*/*",
    "Referer": "https://www.footylogos.com/football-kits",
}

# shop id -> FootyLogos kit-history folder / page slug
TEAMS = {
    "liverpool": "liverpool",
    "arsenal": "arsenal",
    "man-city": "manchester-city",
    "tottenham": "tottenham-hotspur",
    "newcastle": "newcastle-united",
    "aston-villa": "aston-villa",
    "crystal-palace": "crystal-palace",
    "everton": "everton",
    "leeds": "leeds-united",
    "forest": "nottingham-forest",
    "fulham": "fulham-fc",
    "brentford": "brentford-fc",
    "brighton": "brighton-hove-albion",
    "bournemouth": "afc-bournemouth",
    "sunderland": "sunderland",
    "barcelona": "fc-barcelona",
    "atletico": "atletico-madrid",
    "sevilla": "sevilla-fc",
    "villarreal": "villarreal-cf",
    "valencia": "valencia-cf",
    "betis": "real-betis-balompie",
    "athletic": "athletic-club-bilbao",
    "real-sociedad": "real-sociedad",
    "inter": "inter-milan",
    "ac-milan": "ac-milan",
    "juventus": "juventus",
    "napoli": "napoli",
    "roma": "as-roma",
    "lazio": "lazio",
    "atalanta": "atalanta",
    "fiorentina": "fiorentina",
    "bayern": "bayern-munich",
    "dortmund": "borussia-dortmund",
    "leverkusen": "bayer-leverkusen",
    "leipzig": "rb-leipzig",
    "frankfurt": "eintracht-frankfurt",
    "psg": "paris-saint-germain-psg",
    "lyon": "olympique-lyonnais",
    "marseille": "olympique-de-marseille-om",
    "monaco": "as-monaco",
    "lille": "losc-lille",
    "al-nassr": "al-nassr",
}

PAGES = [
    "https://www.footylogos.com/football-kits/premier-league-2026-27",
    "https://www.footylogos.com/football-kits/laliga-2026-27",
    "https://www.footylogos.com/football-kits/serie-a-2026-27",
    "https://www.footylogos.com/football-kits/bundesliga-2026-27",
    "https://www.footylogos.com/football-kits/ligue-1-2026-27",
]

SKIP_HOME = {"chelsea", "man-utd", "real-madrid", "kenya", "inter-miami"}


def get(url, binary=False):
    req = urllib.request.Request(url, headers=HDR)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=30) as res:
                data = res.read()
            return data if binary else data.decode("utf-8", "replace")
        except urllib.error.HTTPError as err:
            if err.code in (502, 503, 429) and attempt < 2:
                time.sleep(0.8 * (attempt + 1))
                continue
            raise


def collect_index():
    found = {}
    for page in PAGES:
        try:
            html = get(page)
        except Exception as err:
            print("index fail", page, err)
            continue
        for path in re.findall(r"/images/kit-history/([a-z0-9-]+)/\1-2026-27-(home|away|third)-kit\.(?:avif|webp|jpg)", html):
            folder, slot = path
            url = f"https://www.footylogos.com/images/kit-history/{folder}/{folder}-2026-27-{slot}-kit.avif"
            found.setdefault((folder, slot), url)
        for url in re.findall(r"https://assets\.footylogos\.com/kits/2026-27/[^\"'\s>]+?cover-([a-z0-9-]+)-2026-27-(home|away|third)-kit-footylogos\.jpg", html):
            pass
        for url in re.findall(r"https://assets\.footylogos\.com/kits/2026-27/[^\"'\s>]+cover-[a-z0-9-]+-2026-27-(?:home|away|third)-kit-footylogos\.jpg", html):
            hit = re.search(r"cover-([a-z0-9-]+)-2026-27-(home|away|third)-kit-footylogos\.jpg", url)
            if not hit:
                continue
            folder, slot = hit.group(1), hit.group(2)
            found[(folder, slot)] = url
        time.sleep(0.25)
    return found


def punch_studio(img):
    full = img.convert("RGBA")
    scale = 4
    small = full.resize((max(1, full.width // scale), max(1, full.height // scale)), Image.Resampling.BILINEAR)
    arr = np.array(small)
    h, w = arr.shape[:2]
    r, g, b = [arr[:, :, i].astype(np.int16) for i in range(3)]
    corners = np.concatenate([
        arr[0:4, 0:4, :3].reshape(-1, 3),
        arr[0:4, -4:, :3].reshape(-1, 3),
        arr[-4:, 0:4, :3].reshape(-1, 3),
        arr[-4:, -4:, :3].reshape(-1, 3),
    ])
    bg = np.median(corners, axis=0)
    if bg.mean() < 170:
        return full, 0.0
    dist = np.maximum(np.maximum(np.abs(r - bg[0]), np.abs(g - bg[1])), np.abs(b - bg[2]))
    sat = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)
    near = (dist < 18) & (sat < 18)
    seen = np.zeros((h, w), dtype=np.uint8)
    q = deque()
    for x in range(w):
        q.append((0, x))
        q.append((h - 1, x))
    for y in range(h):
        q.append((y, 0))
        q.append((y, w - 1))
    while q:
        y, x = q.popleft()
        if y < 0 or x < 0 or y >= h or x >= w or seen[y, x]:
            continue
        seen[y, x] = 1
        if not near[y, x]:
            continue
        arr[y, x, 3] = 0
        q.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    alpha = Image.fromarray(arr).getchannel("A").resize(full.size, Image.Resampling.NEAREST)
    out = full.copy()
    out.putalpha(alpha)
    hist = alpha.histogram()
    clear = hist[0] / max(sum(hist), 1)
    return out, clear


def fit(img, max_side=1000):
    w, h = img.size
    if max(w, h) <= max_side:
        return img
    scale = max_side / max(w, h)
    return img.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)


def index_url(folder, slot, index):
    if (folder, slot) in index:
        return index[(folder, slot)]
    for (name, kind), url in index.items():
        if kind != slot:
            continue
        if folder in name or name in folder:
            return url
    return None


def candidates(shop, folder, slot, index):
    urls = []
    hit = index_url(folder, slot, index)
    if hit:
        urls.append(hit)
    urls.append(f"https://www.footylogos.com/images/kit-history/{folder}/{folder}-2026-27-{slot}-kit.avif")
    if folder != shop:
        urls.append(f"https://www.footylogos.com/images/kit-history/{shop}/{shop}-2026-27-{slot}-kit.avif")
    seen = []
    for url in urls:
        if url not in seen:
            seen.append(url)
    return seen


def save_kit(img, dest):
    img = fit(img.convert("RGBA"))
    punched, clear = punch_studio(img)
    if 0.08 <= clear <= 0.72:
        out = punched
        note = f"punched {clear:.2f}"
    else:
        out = img
        note = f"opaque {clear:.2f}"
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    out.save(dest)
    out.save(dest.replace(".png", ".webp"), "WEBP", quality=86, method=6)
    return note


def main():
    index = collect_index()
    print("indexed", len(index), flush=True)
    for shop, folder in TEAMS.items():
        club_dir = os.path.join(OUT, shop)
        os.makedirs(club_dir, exist_ok=True)
        for slot in ("home", "away", "third"):
            if slot == "home" and shop in SKIP_HOME:
                print("skip home", shop)
                continue
            dest = os.path.join(club_dir, f"{slot}.png")
            done = {
                "liverpool", "arsenal", "man-city", "tottenham", "newcastle",
                "aston-villa", "crystal-palace", "everton", "leeds", "forest",
            }
            if shop in done and os.path.exists(dest):
                print("keep", shop, slot, flush=True)
                continue
            ok = False
            for url in candidates(shop, folder, slot, index):
                try:
                    raw = get(url, binary=True)
                    img = Image.open(BytesIO(raw))
                    note = save_kit(img, dest)
                    print(shop, slot, img.size, note, os.path.getsize(dest), url.split("/")[-1], flush=True)
                    ok = True
                    break
                except Exception:
                    continue
            if not ok:
                print("miss", shop, slot, flush=True)
            time.sleep(0.2)


if __name__ == "__main__":
    main()
