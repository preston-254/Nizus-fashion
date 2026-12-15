import json
import os
import urllib.parse
import urllib.request
from collections import defaultdict

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BANNER = os.path.join(ROOT, "images", "banners", "kits")
JERSEYS = os.path.join(ROOT, "images", "jerseys")
RETRO = os.path.join(ROOT, "images", "jerseys", "retro")
os.makedirs(BANNER, exist_ok=True)
os.makedirs(RETRO, exist_ok=True)

API = "https://www.thesportsdb.com/api/v1/json/123"
TEAMS = {
    "liverpool": "133602",
    "barcelona": "133739",
    "tottenham": "133616",
    "inter": "133681",
    "newcastle": "134777",
    "al-nassr": None,
    "man-utd": "133612",
    "chelsea": "133610",
    "arsenal": "133604",
    "man-city": "133613",
    "real-madrid": "133738",
}

HEADERS = {"User-Agent": "NizuFashionShop/1.0"}


def get(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as res:
        return res.read()


def get_json(url):
    return json.loads(get(url).decode("utf-8"))


def search_id(name):
    url = f"{API}/searchteams.php?t={urllib.parse.quote(name)}"
    teams = (get_json(url) or {}).get("teams") or []
    for team in teams:
        print("search", name, team.get("idTeam"), team.get("strTeam"), team.get("strLeague"))
    return teams[0]["idTeam"] if teams else None


def equipment(team_id):
    url = f"{API}/lookupequipment.php?id={team_id}"
    return (get_json(url) or {}).get("equipment") or []


def best_home(rows):
    homes = [row for row in rows if (row.get("strType") or "").lower() in ("1st", "home", "home kit")]
    homes = homes or rows
    homes.sort(key=lambda row: row.get("strSeason") or "", reverse=True)
    return homes[0] if homes else None


def retro_homes(rows, limit=1):
    homes = [row for row in rows if (row.get("strType") or "").lower() in ("1st", "home", "home kit")]
    homes = homes or rows
    homes.sort(key=lambda row: row.get("strSeason") or "", reverse=True)
    old = [row for row in homes if (row.get("strSeason") or "") < "2023"]
    picked = (old or homes)[:limit]
    return picked


def punch(path):
    img = Image.open(path).convert("RGBA")
    px = img.load()
    w, h = img.size
    def near(x, y):
        r, g, b, a = px[x, y]
        return a > 0 and r > 232 and g > 232 and b > 232
    seen = [[False] * h for _ in range(w)]
    stack = []
    for x, y in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        stack.append((x, y))
    for x in range(0, w, 8):
        stack.extend([(x, 0), (x, h - 1)])
    for y in range(0, h, 8):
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


def save_png(url, dest, do_punch=True):
    data = get(url)
    with open(dest, "wb") as fh:
        fh.write(data)
    try:
        img = Image.open(dest).convert("RGBA")
        img.save(dest)
        if do_punch:
            before = img.copy()
            punch(dest)
            after = Image.open(dest)
            alpha = after.getchannel("A")
            hist = alpha.histogram()
            clear = hist[0] / max(sum(hist), 1)
            if clear > 0.72:
                before.save(dest)
                print("kept opaque", dest, "clear", round(clear, 2))
            else:
                print("punched", dest, "clear", round(clear, 2))
        else:
            print("saved", dest, os.path.getsize(dest))
        return True
    except Exception as err:
        print("fail", dest, err)
        return False


def main():
    if not TEAMS["al-nassr"]:
        TEAMS["al-nassr"] = search_id("Al Nassr")
    if not TEAMS["tottenham"]:
        TEAMS["tottenham"] = search_id("Tottenham")
    print("ids", TEAMS)
    summary = {}
    for slug, team_id in TEAMS.items():
        if not team_id:
            continue
        rows = equipment(team_id)
        print(slug, "kits", len(rows))
        home = best_home(rows)
        if home and home.get("strEquipment"):
            dest = os.path.join(BANNER, f"{slug}.png")
            save_png(home["strEquipment"], dest)
            jersey = os.path.join(JERSEYS, f"{slug}.png")
            if slug in ("tottenham", "newcastle", "inter", "al-nassr") or not os.path.exists(jersey):
                save_png(home["strEquipment"], jersey)
            summary[slug] = {
                "season": home.get("strSeason"),
                "type": home.get("strType"),
                "url": home.get("strEquipment"),
            }
        for row in retro_homes(rows, 1):
            if not row.get("strEquipment"):
                continue
            dest = os.path.join(RETRO, f"{slug}.png")
            save_png(row["strEquipment"], dest)
            summary.setdefault(slug, {})["retro"] = row.get("strSeason")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
