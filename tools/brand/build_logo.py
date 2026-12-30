#!/usr/bin/env python3
"""Build the Bitanga Studio SVG logo set from the master PNG.

Usage:
    python3 tools/brand/build_logo.py [--bit solid|outline] [--bit-outline]
                                      [--anga solid|outline]
                                      [--studio-scale N] [--root DIR]

Needs Python 3 with Pillow, and potrace on PATH (``brew install potrace``).

What it does:
  1. Reads ``tools/brand/source/Bitanga.png`` (3300 x 968) and splits it into
     layers by colour: the orange "Bit" outline, the white "anga" outline and
     the orange "Game Studio" tagline. Faint anti-aliasing pixels (alpha
     <= 128) around "anga" are dropped. By default "Bit" is filled solid
     orange (same colour as "Studio") and "anga" is filled solid (slate
     #334155 on light backgrounds, white on dark ones); both keep their
     counters open.
     --bit-outline and --anga outline bring back the outlined styles.
  2. Drops "Game" and widens "Studio" in vector space after tracing, so it
     spans the width "Game Studio" used to span (x 1582 to 3113 on the
     master grid). The height grows by STUDIO_SCALE and the rest of the
     widening is a horizontal stretch. The bottom edge stays where it was.
  3. Traces every layer with potrace and writes the SVG files to
     ``public/brand/``, the favicon to ``src/app/icon.svg`` and the inline
     path data to ``src/components/ui/brandLogoPaths.ts``.

It prints the measured "Studio" bounding box so the width can be checked
against the target.
"""

from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

DEFAULT_ROOT = Path(__file__).resolve().parents[2]

ORANGE = "#FF6600"
SLATE = "#334155"  # "anga" on light backgrounds: a soft slate, not pure black
TITLE = "Bitanga Studio"

# Master-grid measurements (see docs/specs/brand-logo.md).
TAGLINE_LEFT = 1582  # left edge of "Game"
TAGLINE_RIGHT = 3113  # right edge of "Studio"
STUDIO_LEFT = 2317  # left edge of "Studio"
STUDIO_SCALE = 1.2  # height increase of "Studio"
# Width is always exact; the horizontal stretch is (width factor / height factor).

TOP_PAD = 120  # room above the master; keeps all coordinates positive
PAD = 16  # viewBox padding around the artwork

POTRACE_ARGS = ["-t", "20", "-a", "1.1", "-O", "0.6", "-u", "4"]


# --------------------------------------------------------------------------
# Raster helpers
# --------------------------------------------------------------------------


def split_layers(src: Image.Image) -> tuple[Image.Image, Image.Image]:
    """Return (orange, opaque) binary masks."""
    w, h = src.size
    orange = Image.new("L", (w, h), 0)
    opaque = Image.new("L", (w, h), 0)
    sp, op, ap = src.load(), orange.load(), opaque.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = sp[x, y]
            if a > 128:
                ap[x, y] = 255
                if r > 180 and g < 170 and b < 110 and r - b > 120:
                    op[x, y] = 255
    return orange, opaque


def components(mask: Image.Image):
    """Split a binary mask into connected parts: [(bbox, part mask)]."""
    work = mask.copy()
    parts = []
    while True:
        bbox = work.getbbox()
        if not bbox:
            return parts
        x0, y0, x1, _ = bbox
        wp = work.load()
        seed = next(x for x in range(x0, x1) if wp[x, y0] == 255)
        ImageDraw.floodfill(work, (seed, y0), 128)
        part = work.point(lambda v: 255 if v == 128 else 0)
        parts.append((part.getbbox(), part))
        work = work.point(lambda v: 0 if v == 128 else v)


def union(size, parts) -> Image.Image:
    out = Image.new("L", size, 0)
    for _, part in parts:
        out.paste(255, mask=part)
    return out


def fill_holes(mask: Image.Image) -> Image.Image:
    """Everything the outside cannot reach becomes filled."""
    padded = Image.new("L", (mask.width + 2, mask.height + 2), 0)
    padded.paste(mask, (1, 1))
    ImageDraw.floodfill(padded, (0, 0), 128)
    filled = padded.point(lambda v: 0 if v == 128 else 255)
    return filled.crop((1, 1, mask.width + 1, mask.height + 1))


def solidify(size, outer, inners) -> Image.Image:
    """Turn an outlined letter group into a solid shape that keeps its counters.

    ``outer`` is the outline around the whole group; ``inners`` are the
    outlines around counters (the holes in B, a, g ...).
    """
    solid = fill_holes(union(size, [outer]))
    for _, ring in inners:
        interior = fill_holes(ring)
        interior.paste(0, mask=ring)
        solid.paste(0, mask=interior)
    return solid


def solid_group(size, parts) -> Image.Image:
    """Fill a group of outlined letters, keeping their counters open.

    A part whose bounding box sits inside another part's box is a counter
    outline (the holes in B, a, g); everything else is an outer outline.
    """
    def inside(a, b):
        return a != b and b[0] <= a[0] and b[1] <= a[1] and a[2] <= b[2] and a[3] <= b[3]

    outers = [p for p in parts if not any(inside(p[0], q[0]) for q in parts)]
    inners = [p for p in parts if p not in outers]
    solid = Image.new("L", size, 0)
    for outer in outers:
        solid.paste(255, mask=solidify(size, outer, []))
    for _, ring in inners:
        interior = fill_holes(ring)
        interior.paste(0, mask=ring)
        solid.paste(0, mask=interior)
    return solid


def studio_transform(studio_parts, scale):
    """Affine (kx, cx, ky, cy) that widens the traced "Studio" in vector space.

    x' = kx*x + cx, y' = ky*y + cy. The left edge moves to where "Game"
    started, the bottom stays where it was, the height grows by ``scale``
    and the width becomes exactly the old "Game Studio" width.
    """
    x0 = min(p[0][0] for p in studio_parts)
    x1 = max(p[0][2] for p in studio_parts)
    bottom = max(p[0][3] for p in studio_parts)
    target_w = TAGLINE_RIGHT - TAGLINE_LEFT + 1
    kx = target_w / (x1 - x0)
    ky = scale
    return kx, TAGLINE_LEFT - kx * x0, ky, bottom - ky * bottom


# --------------------------------------------------------------------------
# Tracing
# --------------------------------------------------------------------------

TOKEN = re.compile(r"[MmLlCcZz]|-?\d+(?:\.\d+)?")


def fmt(v: float) -> str:
    s = f"{v:.0f}"
    return "0" if s in ("-0", "", "-") else s


def transform_path(d: str, tx: float, ty: float, sx: float, sy: float) -> str:
    """Bake potrace's translate+scale into a path and re-emit it compactly.

    potrace writes absolute M plus relative l/c segments: relative values
    only need the scale; absolute ones also need the translate. Coordinates
    are re-emitted with relative rounding error carried forward so long
    relative runs do not drift.
    """
    out: list[str] = []
    cmd = ""
    nums: list[float] = []
    # true pen position and the position the rounded output has reached
    pen = [0.0, 0.0]
    drawn = [0.0, 0.0]
    start = [0.0, 0.0]

    def emit():
        nonlocal nums
        if not cmd:
            return
        if cmd == "M":
            x, y = nums[0] * sx + tx, nums[1] * sy + ty
            pen[:] = [x, y]
            start[:] = [x, y]
            rx, ry = round(x), round(y)
            drawn[:] = [rx, ry]
            out.append(f"M{fmt(rx)} {fmt(ry)}")
            return
        step = 2 if cmd == "l" else 6
        segs = []
        for i in range(0, len(nums), step):
            chunk = nums[i:i + step]
            base = list(pen)
            vals = []
            for j in range(0, len(chunk), 2):
                ax = base[0] + chunk[j] * sx
                ay = base[1] + chunk[j + 1] * sy
                vals.append((round(ax - drawn[0]), round(ay - drawn[1])))
            end = (base[0] + chunk[-2] * sx, base[1] + chunk[-1] * sy)
            pen[:] = list(end)
            drawn[0] += vals[-1][0]
            drawn[1] += vals[-1][1]
            segs.append(" ".join(f"{fmt(a)} {fmt(b)}" for a, b in vals))
        out.append(cmd + " ".join(segs))

    for tok in TOKEN.findall(d):
        if tok.isalpha():
            emit()
            cmd, nums = tok, []
            if tok in "Zz":
                out.append("z")
                pen[:] = list(start)
                drawn[:] = [round(start[0]), round(start[1])]
                cmd = ""
        else:
            nums.append(float(tok))
    emit()
    return re.sub(r" -", "-", "".join(out))


def trace(mask: Image.Image, post=(1.0, 0.0, 1.0, 0.0)) -> str:
    """Trace a binary mask and return one SVG path `d` in canvas pixels."""
    bw = mask.point(lambda v: 0 if v else 255).convert("1")
    with tempfile.TemporaryDirectory() as tmp:
        pbm, svg = Path(tmp) / "layer.pbm", Path(tmp) / "layer.svg"
        bw.save(pbm)
        subprocess.run(["potrace", "-s", *POTRACE_ARGS, "--flat", str(pbm), "-o", str(svg)],
                       check=True)
        text = svg.read_text()
    m = re.search(r'translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)', text)
    if not m:
        raise SystemExit("unexpected potrace output")
    d = " ".join(" ".join(s.split()) for s in re.findall(r' d="([^"]+)"', text))
    tx, ty, sx, sy = (float(v) for v in m.groups())
    kx, cx, ky, cy = post
    return transform_path(d, kx * tx + cx, ky * ty + cy, kx * sx, ky * sy)


# --------------------------------------------------------------------------
# SVG output
# --------------------------------------------------------------------------


def bbox_union(boxes):
    xs0, ys0, xs1, ys1 = zip(*boxes)
    return min(xs0), min(ys0), max(xs1), max(ys1)


def view_box(box, pad=PAD, ratio=None):
    x0, y0, x1, y1 = box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad
    if ratio:
        w, h = x1 - x0, y1 - y0
        if w / h > ratio:
            grow = w / ratio - h
            y0, y1 = y0 - grow / 2, y1 + grow / 2
        else:
            grow = h * ratio - w
            x0, x1 = x0 - grow / 2, x1 + grow / 2
    return round(x0), round(y0), round(x1 - x0), round(y1 - y0)


def svg_doc(vb, layers, background=None, title=TITLE) -> str:
    x, y, w, h = vb
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" '
        f'role="img" aria-labelledby="title">',
        f'<title id="title">{title}</title>',
    ]
    if background:
        parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{background}"/>')
    parts += [f'<path fill="{fill}" d="{d}"/>' for fill, d in layers]
    parts.append("</svg>")
    return "\n".join(parts) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description="Build the Bitanga Studio SVG logo set.")
    ap.add_argument("--bit", choices=("solid", "outline"), default="solid",
                    help='style of "Bit" (default: solid orange)')
    ap.add_argument("--bit-outline", action="store_true",
                    help='draw the original outline around a solid "Bit" (off by default)')
    ap.add_argument("--anga", choices=("solid", "outline"), default="solid",
                    help='style of "anga" (default: solid)')
    ap.add_argument("--studio-scale", type=float, default=STUDIO_SCALE,
                    help="height increase of Studio; its width is always the old Game Studio width")
    ap.add_argument("--root", type=Path, default=DEFAULT_ROOT,
                    help="repository root to write into (default: this repo)")
    ap.add_argument("--source", type=Path, default=None,
                    help="master PNG (default: <root>/tools/brand/source/Bitanga.png)")
    args = ap.parse_args()
    root = args.root.resolve()
    source = args.source or root / "tools/brand/source/Bitanga.png"

    if not shutil.which("potrace"):
        print("potrace not found: brew install potrace", file=sys.stderr)
        return 1

    def write(rel: str, text: str) -> None:
        path = root / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text)
        print(f"  {rel}  {len(text.encode()) / 1024:.1f} KB")

    master = Image.open(source).convert("RGBA")
    canvas = Image.new("RGBA", (master.width, master.height + TOP_PAD), (0, 0, 0, 0))
    canvas.paste(master, (0, TOP_PAD))
    size = canvas.size

    print("splitting layers ...")
    orange, opaque = split_layers(canvas)
    orange_parts = components(orange)
    orange_boxes = {p[0] for p in orange_parts}
    tag_bottom = TOP_PAD + 285  # the tagline sits above this line

    bit_parts = [p for p in orange_parts if p[0][2] <= 1300]
    b_parts = [p for p in orange_parts if p[0][2] <= 700]
    studio_parts = [p for p in orange_parts
                    if p[0][0] >= STUDIO_LEFT and p[0][3] <= tag_bottom]
    anga_parts = [p for p in components(opaque)
                  if p[0] not in orange_boxes and p[0][0] >= 1150 and p[0][1] >= tag_bottom]
    if not (bit_parts and b_parts and studio_parts and anga_parts):
        raise SystemExit("could not find every layer in the master")

    kx, cx, ky, cy = studio_transform(studio_parts, args.studio_scale)
    s_x0 = min(p[0][0] for p in studio_parts) * kx + cx
    s_x1 = max(p[0][2] for p in studio_parts) * kx + cx
    s_y0 = min(p[0][1] for p in studio_parts) * ky + cy
    s_y1 = max(p[0][3] for p in studio_parts) * ky + cy
    studio_box = (round(s_x0), round(s_y0), round(s_x1), round(s_y1))
    print(f"Studio: height x{ky:.2f}, width x{kx:.2f} (stretch x{kx / ky:.2f})")
    print(f"  bbox on the master grid: x {s_x0:.0f} -> {s_x1 - 1:.0f}, "
          f"y {s_y0 - TOP_PAD:.0f} -> {s_y1 - 1 - TOP_PAD:.0f} "
          f"(target x {TAGLINE_LEFT} -> {TAGLINE_RIGHT})")

    bit_outline = union(size, bit_parts)
    anga_outline = union(size, anga_parts)
    b_outline = union(size, b_parts)

    print("tracing ...")
    bit_mask = solid_group(size, bit_parts) if args.bit == "solid" else bit_outline
    anga_mask = solid_group(size, anga_parts) if args.anga == "solid" else anga_outline
    b_mask = solid_group(size, b_parts) if args.bit == "solid" else b_outline
    bit_d = trace(bit_mask)
    ring = args.bit == "solid" and args.bit_outline
    bit_ring_d = trace(bit_outline) if ring else None
    b_ring_d = trace(b_outline) if ring else None
    anga_d = trace(anga_mask)
    studio_d = trace(union(size, studio_parts), post=(kx, cx, ky, cy))
    b_d = trace(b_mask)
    b_solid_d = b_d if args.bit == "solid" else trace(solid_group(size, b_parts))

    full_box = bbox_union([bit_outline.getbbox(), anga_outline.getbbox(), studio_box])
    word_box = bbox_union([bit_outline.getbbox(), anga_outline.getbbox()])
    mark_vb = view_box(b_outline.getbbox(), pad=24, ratio=1)
    full_vb = view_box(full_box)

    # The optional "Bit" outline follows "anga": slate on light, white on dark.
    def bit_layers_for(line):
        return [(ORANGE, bit_d)] + ([(line, bit_ring_d)] if ring else [])

    light_bit, dark_bit = bit_layers_for(SLATE), bit_layers_for("#FFFFFF")
    b_layers = [(ORANGE, b_d)] + ([(SLATE, b_ring_d)] if ring else [])

    print("writing ...")
    write("public/brand/bitanga-studio-light.svg",
          svg_doc(full_vb, [*light_bit, (SLATE, anga_d), (ORANGE, studio_d)]))
    write("public/brand/bitanga-studio-dark.svg",
          svg_doc(full_vb, [*dark_bit, ("#FFFFFF", anga_d), (ORANGE, studio_d)]))
    write("public/brand/bitanga-studio-splash.svg",
          svg_doc(view_box(full_box, pad=40, ratio=749 / 221),
                  [*dark_bit, ("#FFFFFF", anga_d), (ORANGE, studio_d)]))
    write("public/brand/bitanga-studio-on-black.svg",
          svg_doc(view_box(full_box, pad=60),
                  [*dark_bit, ("#FFFFFF", anga_d), (ORANGE, studio_d)],
                  background="#000000"))
    write("public/brand/bitanga-mark.svg", svg_doc(mark_vb, b_layers, title="Bitanga"))
    write("public/brand/bitanga-wordmark.svg",
          svg_doc(view_box(word_box), [(ORANGE, bit_d), *([("currentColor", bit_ring_d)] if ring else []),
                           ("currentColor", anga_d)],
                  title="Bitanga"))
    write("src/app/icon.svg", svg_doc(mark_vb, [(ORANGE, b_solid_d)], title="Bitanga"))

    x, y, w, h = full_vb
    write("src/components/ui/brandLogoPaths.ts", (
        "// Generated by tools/brand/build_logo.py. Do not edit by hand.\n\n"
        f'export const BRAND_VIEWBOX = "{x} {y} {w} {h}";\n\n'
        f'/** "Bit" ({args.bit}): orange. */\nexport const BIT_PATH =\n  "{bit_d}";\n\n'
        f'/** Optional outline around "Bit" (--bit-outline): --logo-line. Empty when off. */\n'
        f'export const BIT_OUTLINE_PATH =\n  "{bit_ring_d or ""}";\n\n'
        f'/** "anga" ({args.anga}): slate in light theme, white in dark (--logo-line). */\n'
        f'export const ANGA_PATH =\n  "{anga_d}";\n\n'
        f'/** "Studio": orange. */\nexport const STUDIO_PATH =\n  "{studio_d}";\n'
    ))
    return 0


if __name__ == "__main__":
    sys.exit(main())
