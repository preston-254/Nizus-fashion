"""Punch the supplied Real Madrid home photo onto a transparent cutout."""
import os
import shutil
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC = os.path.join(
    os.path.expanduser("~"),
    ".grok",
    "agent-host-daemon",
    "projects",
    "c-Users-USER-Documents-nizus-fashion",
    "assets",
    "image-37883a75-2b6e-45b2-b691-247d88630208.png",
)
BANNER = os.path.join(ROOT, "images", "banners", "kits", "madrid.png")
WEBP = os.path.join(ROOT, "images", "banners", "kits", "madrid.webp")
JERSEY = os.path.join(ROOT, "images", "jerseys", "real-madrid.png")
SHOP = os.path.join(ROOT, "images", "jerseys", "real-madrid", "home.png")


def punch(path, thresh=246):
    img = Image.open(path).convert("RGBA")
    px = img.load()
    w, h = img.size

    def near(x, y):
        r, g, b, a = px[x, y]
        return a > 0 and r >= thresh and g >= thresh and b >= thresh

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
    alpha = img.getchannel("A")
    hist = alpha.histogram()
    clear = hist[0] / max(sum(hist), 1)
    print("punched", path, img.size, "clear", round(clear, 3))
    return img, clear


def main():
    if not os.path.exists(SRC):
        raise SystemExit(f"missing source {SRC}")
    os.makedirs(os.path.dirname(BANNER), exist_ok=True)
    os.makedirs(os.path.dirname(SHOP), exist_ok=True)
    shutil.copyfile(SRC, BANNER)
    img, clear = punch(BANNER)
    if clear < 0.08:
        print("retry softer punch")
        shutil.copyfile(SRC, BANNER)
        img, clear = punch(BANNER, thresh=250)
    img.save(WEBP, "WEBP", quality=88, method=6)
    img.save(JERSEY)
    img.save(SHOP)
    print("saved", BANNER, WEBP, JERSEY, SHOP)


if __name__ == "__main__":
    main()
