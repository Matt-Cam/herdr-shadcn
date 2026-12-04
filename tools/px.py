#!/usr/bin/env python3
"""px.py — pixel helpers for verifying herdr-app shots without eyes.

Usage (run from anywhere):
  px.py sample <png> <x> <y> [x2 y2 ...]        # hex color at points
  px.py runs <png> <y> <xstart> <xend> [color]   # color transitions along a row
  px.py find <png> <hexcolor> [y0 y1]            # bounding box of a color region
  px.py diff <a.png> <b.png>                     # count/list changed pixels
  px.py map <png>                                # 80x24 ASCII brightness map
  px.py ocr <png> [x y w h] [scale]              # inverted+upscaled OCR text
"""
import sys

from PIL import Image, ImageOps


def img(p):
    return Image.open(p).convert("RGB")


def sample(png, coords):
    im = img(png)
    for i in range(0, len(coords), 2):
        x, y = int(coords[i]), int(coords[i + 1])
        print(f"({x},{y}) %02x%02x%02x" % im.getpixel((x, y)))


def runs(png, y, x0, x1, color=None):
    im = img(png)
    prev = None
    if color:
        target = color.lower()
        for x in range(int(x0), int(x1)):
            c = "%02x%02x%02x" % im.getpixel((x, int(y)))
            hit = c == target
            if hit != prev:
                print(x, c, "HIT" if hit else "")
                prev = hit
        return
    for x in range(int(x0), int(x1)):
        c = "%02x%02x%02x" % im.getpixel((x, int(y)))
        if c != prev:
            print(x, c)
            prev = c


def find(png, hexcolor, y0=0, y1=None, step=2):
    im = img(png)
    w, h = im.size
    y1 = y1 or h
    t = tuple(int(hexcolor[i : i + 2], 16) for i in (1, 3, 5)) if hexcolor.startswith("#") else tuple(
        int(hexcolor[i : i + 2], 16) for i in (0, 2, 4)
    )
    xs, ys = [], []
    for y in range(int(y0), int(y1), step):
        for x in range(0, w, step):
            p = im.getpixel((x, y))
            if all(abs(p[i] - t[i]) <= 6 for i in range(3)):
                xs.append(x); ys.append(y)
    if xs:
        print(f"{len(xs)} px, x {min(xs)}-{max(xs)}, y {min(ys)}-{max(ys)}")
    else:
        print("none")


def diff(a, b):
    ia, ib = img(a), img(b)
    if ia.size != ib.size:
        print("size mismatch", ia.size, ib.size)
        return
    pts = [(x, y) for y in range(0, ia.size[1], 2) for x in range(0, ia.size[0], 2)
           if ia.getpixel((x, y)) != ib.getpixel((x, y))]
    if pts:
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        print(f"{len(pts)} px, x {min(xs)}-{max(xs)}, y {min(ys)}-{max(ys)}")
    else:
        print("identical")


def map_(png):
    im = img(png)
    w, h = im.size
    for yy in range(24):
        row = ""
        for xx in range(80):
            r, g, b = im.getpixel((int(xx * w / 80), int(yy * h / 24)))
            row += " .:-=+*#%@"[min(9, int(((r + g + b) / 3) / 26))]
        print(row)


def ocr(png, box=None, scale=2):
    import subprocess
    im = img(png)
    if box:
        im = im.crop(tuple(int(v) for v in box))
    inv = ImageOps.invert(im.resize((im.width * scale, im.height * scale), Image.LANCZOS))
    inv.save("/tmp/.px-ocr.png")
    r = subprocess.run(["tesseract", "/tmp/.px-ocr.png", "stdout"],
                       capture_output=True, text=True)
    print("\n".join(l for l in r.stdout.splitlines() if l.strip()))


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "sample":
        sample(sys.argv[2], sys.argv[3:])
    elif cmd == "runs":
        runs(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5], sys.argv[6] if len(sys.argv) > 6 else None)
    elif cmd == "find":
        find(sys.argv[2], sys.argv[3], *[int(v) for v in sys.argv[4:]] if len(sys.argv) > 4 else [])
    elif cmd == "diff":
        diff(sys.argv[2], sys.argv[3])
    elif cmd == "map":
        map_(sys.argv[2])
    elif cmd == "ocr":
        ocr(sys.argv[2], sys.argv[3:7] if len(sys.argv) >= 7 else None,
            int(sys.argv[7]) if len(sys.argv) > 7 else 2)
    else:
        print(__doc__)
