import os
import urllib.request
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
RETRO = os.path.join(ROOT, "images", "jerseys", "retro")
BANNER = os.path.join(ROOT, "images", "banners", "kits")
CLUBS = os.path.join(ROOT, "images", "jerseys", "clubs")
os.makedirs(RETRO, exist_ok=True)
os.makedirs(CLUBS, exist_ok=True)

HEADERS = {"User-Agent": "NizuFashionShop/1.0"}
FEEDS = {
    "man-utd": "https://r2.thesportsdb.com/images/media/team/equipment/2019-133612-Jersey.png",
    "chelsea": "https://r2.thesportsdb.com/images/media/team/equipment/2019-133610-Jersey.png",
    "arsenal": "https://r2.thesportsdb.com/images/media/team/equipment/2019-133604-Jersey.png",
    "liverpool": "https://r2.thesportsdb.com/images/media/team/equipment/2019-133602-Jersey.png",
    "man-city": "https://r2.thesportsdb.com/images/media/team/equipment/2019-133613-Jersey.png",
    "barcelona": "https://r2.thesportsdb.com/images/media/team/equipment/2019-133739-Jersey.png",
    "real-madrid": "https://r2.thesportsdb.com/images/media/team/equipment/2019-133738-Jersey.png",
}


def get(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as res:
        return res.read()


def punch_file(path):
    img = Image.open(path).convert("RGBA")
    px = img.load()
    w, h = img.size

    def near(x, y):
        r, g, b, a = px[x, y]
        return a > 0 and r > 232 and g > 232 and b > 232

    seen = set()
    stack = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]
    while stack:
        x, y = stack.pop()
        if (x, y) in seen or x < 0 or y < 0 or x >= w or y >= h:
            continue
        seen.add((x, y))
        if not near(x, y):
            continue
        px[x, y] = (0, 0, 0, 0)
        stack.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])
    img.save(path)


def save(url, dest):
    with open(dest, "wb") as fh:
        fh.write(get(url))
    Image.open(dest).convert("RGBA").save(dest)
    before = Image.open(dest).copy()
    punch_file(dest)
    hist = Image.open(dest).getchannel("A").histogram()
    clear = hist[0] / max(sum(hist), 1)
    if clear > 0.72:
        before.save(dest)
        print("opaque", dest)
    else:
        print("punched", dest, round(clear, 2))


def copy_punch(src, dest):
    img = Image.open(src).convert("RGBA")
    img.save(dest)
    punch_file(dest)
    print("banner", dest)


def main():
    for slug, url in FEEDS.items():
        save(url, os.path.join(RETRO, f"{slug}.png"))
    src = os.path.join(ROOT, "images", "jerseys", "premier-league", "chelsea", "2026-27-home-front.png")
    if os.path.exists(src):
        copy_punch(src, os.path.join(BANNER, "chelsea.png"))
    for slug in ("tottenham", "newcastle", "inter", "al-nassr"):
        src = os.path.join(ROOT, "images", "jerseys", f"{slug}.png")
        dest = os.path.join(CLUBS, f"{slug}.png")
        if os.path.exists(src):
            Image.open(src).convert("RGBA").save(dest)
            print("club", dest)


if __name__ == "__main__":
    main()
