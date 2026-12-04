#!/usr/bin/env python3
"""wordpos.py <png> [word ...] — OCR word bounding boxes (original scale).

Inverts and upscales (like px.py ocr), runs tesseract TSV, prints
`word x y w h` for every recognized word, or only the named words.
Coordinates are in the original PNG's coordinate system."""
import subprocess
import sys

from PIL import Image, ImageOps

im = Image.open(sys.argv[1]).convert("RGB")
scale = 3
inv = ImageOps.invert(im.resize((im.width * scale, im.height * scale), Image.LANCZOS))
inv.save("/tmp/.wordpos.png")
r = subprocess.run(["tesseract", "/tmp/.wordpos.png", "stdout", "tsv"],
                   capture_output=True, text=True)
want = [w.lower() for w in sys.argv[2:]]
for line in r.stdout.splitlines()[1:]:
    p = line.split("\t")
    if len(p) != 12 or not p[11].strip():
        continue
    w = p[11].strip().lower().strip(".,:;!?")
    if want and w not in want:
        continue
    x, y, ww, hh = (int(p[6]) // scale, int(p[7]) // scale,
                    int(p[8]) // scale, int(p[9]) // scale)
    print(f"{p[11].strip()} {x} {y} {ww} {hh}")
