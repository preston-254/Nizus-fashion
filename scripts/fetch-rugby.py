"""Download rugby nation and club kits, then punch studio backgrounds."""
import json
import os
import time
import urllib.request
from io import BytesIO

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "images", "jerseys", "rugby")
BANNER = os.path.join(ROOT, "images", "banners", "kits")
os.makedirs(OUT, exist_ok=True)
os.makedirs(BANNER, exist_ok=True)

API = "https://www.thesportsdb.com/api/v1/json/123"
HEADERS = {"User-Agent": "NizuFashionShop/1.0"}

TEAMS = [
    ("all-blacks", 137133, "home"),
    ("springboks", 137137, "home"),
    ("england-rugby", 137123, "home"),
    ("ireland-rugby", 137130, "home"),
    ("wales-rugby", 137141, "home"),
    ("wallabies", 137125, "home"),
    ("france-rugby", 137128, "home"),
    ("scotland-rugby", 137136, "home"),
    ("pumas", 137124, "home"),
    ("fiji-rugby", 137127, "home"),
    ("leinster", 135599, "home"),
    ("munster", 135601, "home"),
    ("stormers", 136670, "home"),
    ("toulouse", 135339, "home"),
    ("crusaders", 136663, "home"),
    ("harlequins", 135202, "home"),
    ("sharks", 136669, "home"),
    ("saracens", 135208, "home"),
    ("leicester-tigers", 135180, "home"),
    ("bulls", 136666, "home"),
]


def get(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as res:
        return res.read()


def equipment(team_id):
    url = f"{API}/lookupequipment.php?id={team_id}"
    return (json.loads(get(url).decode()) or {}).get("equipment") or []


def best_home(rows):
    homes = [row for row in rows if (row.get("strType") or "").lower() in ("1st", "home", "home kit")]
    homes = homes or rows
    homes.sort(key=lambda row: row.get("strSeason") or "", reverse=True)
    return next((row for row in homes if row.get("strEquipment")), None)


def punch_file(path):
    img = Image.open(path).convert("RGBA")
    px = img.load()
    w, h = img.size

    def near(x, y):
        r, g, b, a = px[x, y]
        if a == 0:
            return False
        mx, mn = max(r, g, b), min(r, g, b)
        if r > 232 and g > 232 and b > 232:
            return True
        if mx < 18:
            return True
        return False

    seen = [[False] * h for _ in range(w)]
    stack = []
    for x in range(0, w, 2):
        stack.extend([(x, 0), (x, h - 1)])
    for y in range(0, h, 2):
        stack.extend([(0, y), (w - 1, y)])
    while stack:
        x, y = stack.pop()
        if x < 0 or y < 0 or x >= w or y >= h or seen[x][y]:
            continue
        seen[x][y] = True
        if not near(x, y):
            continue
        px[x, y] = (0, 0, 0, 0)
        stack.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])
    img.save(path)
    hist = img.getchannel("A").histogram()
    clear = hist[0] / max(sum(hist), 1)
    print("  punch", round(clear, 2), path)
    return clear


def save_kit(slug, url):
    dest_dir = os.path.join(OUT, slug)
    os.makedirs(dest_dir, exist_ok=True)
    dest = os.path.join(dest_dir, "home.png")
    raw = get(url)
    img = Image.open(BytesIO(raw)).convert("RGBA")
    img.save(dest)
    clear = punch_file(dest)
    if clear > 0.82:
        Image.open(BytesIO(raw)).convert("RGBA").save(dest)
        print("  kept opaque", slug)
    webp = dest.replace(".png", ".webp")
    Image.open(dest).save(webp, "WEBP", quality=86, method=6)
    return dest


def main():
    summary = {}
    for slug, team_id, _slot in TEAMS:
        try:
            dest_dir = os.path.join(OUT, slug)
            dest = os.path.join(dest_dir, "home.png")
            if os.path.exists(dest) and os.path.getsize(dest) > 8000:
                print("have", slug)
                summary[slug] = {"file": dest.replace("\\", "/")}
                continue
            rows = equipment(team_id)
            time.sleep(1.4)
            home = best_home(rows)
            if not home:
                print("skip", slug, "no kit")
                continue
            url = home["strEquipment"]
            print(slug, home.get("strSeason"), home.get("strType"), url.split("/")[-1], "n", len(rows))
            dest = save_kit(slug, url)
            summary[slug] = {"season": home.get("strSeason"), "file": dest.replace("\\", "/")}
            time.sleep(0.4)
        except Exception as err:
            print("fail", slug, err)
            time.sleep(2)
    banner_map = {
        "springboks": "springboks.png",
        "all-blacks": "all-blacks.png",
        "leinster": "leinster.png",
    }
    for slug, name in banner_map.items():
        src = os.path.join(OUT, slug, "home.png")
        if os.path.exists(src):
            img = Image.open(src).convert("RGBA")
            img.save(os.path.join(BANNER, name))
            img.save(os.path.join(BANNER, name.replace(".png", ".webp")), "WEBP", quality=86, method=6)
            print("banner", name)
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
