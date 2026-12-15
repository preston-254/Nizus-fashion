"""Clear baked front numbers from football kit stills so sponsor marks can sit on the chest."""
from __future__ import annotations

from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / "images" / "jerseys"
SKIP = {
    "kit-back.png",
    "kit-back-bball.png",
    "lakers.png",
    "bulls.png",
    "warriors.png",
}


def jersey_box(alpha: np.ndarray) -> tuple[int, int, int, int]:
    ys, xs = np.where(alpha > 80)
    if len(xs) == 0:
        return 0, 0, 1, 1
    return int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())


def number_mask(rgb: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    x0, y0, x1, y1 = jersey_box(alpha)
    w, h = max(1, x1 - x0), max(1, y1 - y0)
    lum = rgb[:, :, 0] * 0.299 + rgb[:, :, 1] * 0.587 + rgb[:, :, 2] * 0.114
    fabric = np.zeros(alpha.shape, dtype=bool)
    fy0, fy1 = y0 + int(h * 0.62), y0 + int(h * 0.84)
    fx0, fx1 = x0 + int(w * 0.32), x0 + int(w * 0.68)
    fabric[fy0:fy1, fx0:fx1] = True
    fabric &= alpha > 80
    if not np.any(fabric):
        fabric = alpha > 80
    med = float(np.median(lum[fabric]))
    glyphs = (alpha > 80) & ((lum > med + 42) | (lum < med - 58))

    search = np.zeros(alpha.shape, dtype=bool)
    search[y0 + int(h * 0.28) : y0 + int(h * 0.62), x0 + int(w * 0.30) : x0 + int(w * 0.70)] = True
    # Keep manufacturer / crest: upper left and upper right thirds.
    protect = np.zeros(alpha.shape, dtype=bool)
    protect[y0 + int(h * 0.16) : y0 + int(h * 0.38), x0 + int(w * 0.12) : x0 + int(w * 0.38)] = True
    protect[y0 + int(h * 0.16) : y0 + int(h * 0.40), x0 + int(w * 0.58) : x0 + int(w * 0.86)] = True
    glyphs &= search
    glyphs &= ~protect

    raw = np.zeros(alpha.shape, np.uint8)
    raw[glyphs] = 255
    num, labels, stats, _ = cv2.connectedComponentsWithStats(raw, connectivity=8)
    keep = np.zeros(alpha.shape, np.uint8)
    min_area = max(180, int(w * h * 0.002))
    cx_lo, cx_hi = x0 + w * 0.36, x0 + w * 0.64
    for i in range(1, num):
        area = stats[i, cv2.CC_STAT_AREA]
        if area < min_area:
            continue
        ys, xs = np.where(labels == i)
        if len(xs) == 0:
            continue
        mx, my = float(xs.mean()), float(ys.mean())
        if not (cx_lo <= mx <= cx_hi):
            continue
        if my < y0 + h * 0.26 or my > y0 + h * 0.62:
            continue
        keep[labels == i] = 255
    keep = cv2.dilate(keep, np.ones((11, 11), np.uint8), iterations=2)
    keep[alpha < 80] = 0
    keep[protect] = 0
    return keep


def inpaint_file(path: Path) -> str:
    im = Image.open(path).convert("RGBA")
    arr = np.array(im)
    rgb = arr[:, :, :3]
    alpha = arr[:, :, 3]
    mask = number_mask(rgb, alpha)
    covered = int(mask.sum() / 255)
    if covered < 120:
        return f"{path.name}: skip ({covered} px)"
    bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
    filled = cv2.inpaint(bgr, mask, 7, cv2.INPAINT_TELEA)
    arr[:, :, :3] = cv2.cvtColor(filled, cv2.COLOR_BGR2RGB)
    Image.fromarray(arr).save(path, "PNG", optimize=True)
    return f"{path.name}: inpainted {covered} px"


def main() -> None:
    for path in sorted(ROOT.glob("*.png")):
        if path.name in SKIP:
            continue
        print(inpaint_file(path), flush=True)


if __name__ == "__main__":
    main()
