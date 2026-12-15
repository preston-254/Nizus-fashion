"""Cut studio backdrops with GrabCut so jerseys keep white fabric."""
from __future__ import annotations

import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "images" / "jerseys"


def knock(src: Path, dest: Path) -> None:
    bgr = cv2.imread(str(src), cv2.IMREAD_COLOR)
    if bgr is None:
        raise RuntimeError(f"Could not read {src}")
    h, w = bgr.shape[:2]
    scale = 0.5 if max(w, h) > 700 else 1.0
    work = cv2.resize(bgr, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA) if scale != 1 else bgr
    hh, ww = work.shape[:2]
    mask = np.zeros((hh, ww), np.uint8)
    inset_x = int(ww * 0.10)
    inset_y = int(hh * 0.06)
    rect = (inset_x, inset_y, max(10, ww - 2 * inset_x), max(10, hh - 2 * inset_y))
    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(work, mask, rect, bgd, fgd, 4, cv2.GC_INIT_WITH_RECT)
    keep = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype("uint8")

    # Keep the largest blob so stray studio specks drop out.
    num, labels, stats, _ = cv2.connectedComponentsWithStats(keep, connectivity=8)
    if num > 1:
        biggest = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
        keep = np.where(labels == biggest, 255, 0).astype("uint8")

    if scale != 1:
        keep = cv2.resize(keep, (w, h), interpolation=cv2.INTER_LINEAR)
    keep = cv2.GaussianBlur(keep, (7, 7), 0)
    rgba = cv2.cvtColor(bgr, cv2.COLOR_BGR2BGRA)
    rgba[:, :, 3] = keep
    Image.fromarray(cv2.cvtColor(rgba, cv2.COLOR_BGRA2RGBA)).save(dest, "PNG", optimize=True)


def main() -> None:
    files = sorted(p for p in SRC.glob("*.jpg") if not p.name.startswith("_"))
    only = {Path(p).name for p in sys.argv[1:]} if len(sys.argv) > 1 else None
    for src in files:
        if only and src.name not in only:
            continue
        dest = SRC / f"{src.stem}.png"
        print(f"{src.name} -> {dest.name}", flush=True)
        knock(src, dest)


if __name__ == "__main__":
    main()
