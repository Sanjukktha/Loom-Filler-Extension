"""Generate icons for the Loom Filler extension.

Design: red rounded-square background, a white paper sheet with a folded corner
sitting on top, a pencil lying across it as if mid-writing, and the letter "L"
(first letter of the app name) drawn on the paper.

Run: `python _make_icons.py` in this folder.
"""
from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).parent

RED = (220, 38, 38, 255)
PAPER = (255, 255, 255, 255)
PAPER_EDGE = (229, 231, 235, 255)
PAPER_FOLD = (209, 213, 219, 255)
INK = (31, 41, 55, 255)
RULE = (229, 231, 235, 255)

PENCIL_BODY = (251, 191, 36, 255)
PENCIL_DARK = (180, 136, 24, 255)
PENCIL_TIP_WOOD = (245, 222, 179, 255)
PENCIL_LEAD = (17, 24, 39, 255)
PENCIL_FERRULE = (156, 163, 175, 255)
PENCIL_ERASER = (244, 114, 182, 255)
PENCIL_OUTLINE = (60, 45, 15, 255)


def draw_icon(size: int) -> Image.Image:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Red rounded-square background.
    bg_radius = int(size * 0.22)
    d.rounded_rectangle([(0, 0), (size - 1, size - 1)], radius=bg_radius, fill=RED)

    # Paper sheet with a folded top-right corner.
    pad = int(size * 0.18)
    p_left = pad
    p_top = int(size * 0.16)
    p_right = size - pad
    p_bottom = int(size * 0.90)
    fold = max(2, int(size * 0.14))

    paper_poly = [
        (p_left, p_top),
        (p_right - fold, p_top),
        (p_right, p_top + fold),
        (p_right, p_bottom),
        (p_left, p_bottom),
    ]
    d.polygon(paper_poly, fill=PAPER, outline=PAPER_EDGE)

    fold_tri = [
        (p_right - fold, p_top),
        (p_right, p_top + fold),
        (p_right - fold, p_top + fold),
    ]
    d.polygon(fold_tri, fill=PAPER_FOLD, outline=PAPER_EDGE)

    # Faint ruling lines (skip for tiny icon where they'd just be noise).
    if size >= 48:
        lines = 3
        inner_left = p_left + int(size * 0.10)
        inner_right = p_right - int(size * 0.10)
        top_band = p_top + int(size * 0.45)
        bottom_band = p_bottom - int(size * 0.10)
        for i in range(lines):
            y = top_band + (bottom_band - top_band) * i // max(1, lines - 1)
            d.line([(inner_left, y), (inner_right, y)], fill=RULE, width=max(1, size // 96))

    # The letter "L" drawn on the paper.
    letter = "L"
    font = None
    for name in ("arialbd.ttf", "seguisb.ttf", "segoeuib.ttf", "Arial Bold.ttf"):
        try:
            font = ImageFont.truetype(name, int(size * 0.46))
            break
        except OSError:
            continue
    if font is None:
        font = ImageFont.load_default()
    bbox = d.textbbox((0, 0), letter, font=font)
    lx = p_left + int(size * 0.09) - bbox[0]
    ly = p_top + int(size * 0.10) - bbox[1]
    d.text((lx, ly), letter, font=font, fill=INK)

    # Pencil: build horizontally, rotate, composite.
    pencil = build_pencil(size)
    pencil = pencil.rotate(-35, resample=Image.BICUBIC, expand=True)
    px = p_left + int(size * 0.16)
    py = p_top + int(size * 0.34)
    img.alpha_composite(pencil, (px, py))

    return img


def draw_tiny(size: int) -> Image.Image:
    """Simplified 16px icon: red bg, small paper, big bold L. No pencil."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    radius = max(2, int(size * 0.22))
    d.rounded_rectangle([(0, 0), (size - 1, size - 1)], radius=radius, fill=RED)

    # Compact paper sheet centered within the tile.
    pad = max(2, int(size * 0.22))
    d.rectangle([(pad, pad), (size - pad - 1, size - pad - 1)], fill=PAPER)

    # Draw a simple black L using two rectangles — more legible than a font at 16px.
    stroke = max(2, int(size * 0.14))
    inner_pad = pad + max(1, int(size * 0.10))
    top_y = inner_pad
    bottom_y = size - pad - max(1, int(size * 0.14))
    left_x = inner_pad
    right_x = size - pad - max(1, int(size * 0.18))
    # Vertical stroke of the L.
    d.rectangle([(left_x, top_y), (left_x + stroke - 1, bottom_y)], fill=INK)
    # Horizontal stroke of the L.
    d.rectangle([(left_x, bottom_y - stroke + 1), (right_x, bottom_y)], fill=INK)
    return img


def build_pencil(icon_size: int) -> Image.Image:
    """Horizontal pencil sprite: tip on the left, eraser on the right."""
    length = int(icon_size * 0.72)
    thickness = max(4, int(icon_size * 0.14))
    canvas = Image.new("RGBA", (length, thickness + 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(canvas)

    tip_len = int(length * 0.14)
    lead_len = max(2, int(length * 0.05))
    ferrule_len = int(length * 0.10)
    eraser_len = int(length * 0.10)
    body_len = length - (tip_len + ferrule_len + eraser_len)

    x = 0
    top = 2
    bot = top + thickness

    # Wooden tip triangle.
    tip_poly = [
        (x, (top + bot) // 2),
        (x + tip_len, top),
        (x + tip_len, bot),
    ]
    d.polygon(tip_poly, fill=PENCIL_TIP_WOOD, outline=PENCIL_OUTLINE)
    # Lead.
    lead_poly = [
        (x, (top + bot) // 2),
        (x + lead_len, top + thickness // 3),
        (x + lead_len, bot - thickness // 3),
    ]
    d.polygon(lead_poly, fill=PENCIL_LEAD)

    x += tip_len
    # Yellow body + darker underside stripe.
    d.rectangle([(x, top), (x + body_len, bot)], fill=PENCIL_BODY, outline=PENCIL_OUTLINE)
    stripe_top = top + thickness // 2
    d.rectangle([(x, stripe_top), (x + body_len, bot)], fill=PENCIL_DARK)
    d.line([(x, bot), (x + body_len, bot)], fill=PENCIL_OUTLINE, width=1)

    x += body_len
    # Metal ferrule.
    d.rectangle([(x, top), (x + ferrule_len, bot)], fill=PENCIL_FERRULE, outline=PENCIL_OUTLINE)
    if ferrule_len >= 6:
        for i in (1, 2):
            gx = x + ferrule_len * i // 3
            d.line([(gx, top + 1), (gx, bot - 1)], fill=PENCIL_OUTLINE, width=1)

    x += ferrule_len
    # Eraser.
    d.rectangle([(x, top), (x + eraser_len - 1, bot)], fill=PENCIL_ERASER, outline=PENCIL_OUTLINE)

    return canvas


def main() -> None:
    # Render one crisp master at 512 and downscale so every size shows the
    # same paper+pencil+L composition (just smaller). LANCZOS keeps edges sharp.
    master = draw_icon(512)
    for s in (16, 48, 128):
        master.resize((s, s), Image.LANCZOS).save(HERE / f"icon{s}.png")
        print(f"wrote icon{s}.png")


if __name__ == "__main__":
    main()
