from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "public" / "og-image.png"
W, H = 1200, 630

# Swiss Ledger Matte Graphite Palette (#0e0e0c canvas, #151512 surface, #f2f0e9 ink, #38c993 signal)
img = Image.new("RGB", (W, H), "#0e0e0c")
draw = ImageDraw.Draw(img)

# Subtle architectural dot grid
for y in range(20, H, 28):
    for x in range(20, W, 28):
        draw.ellipse([x - 1, y - 1, x + 1, y + 1], fill="#24231f")

# Outer hairline frame
draw.rectangle([32, 32, W - 32, H - 32], outline="#282722", width=1)
draw.line([(32, 118), (W - 32, 118)], fill="#282722", width=1)
draw.line([(32, H - 88), (W - 32, H - 88)], fill="#282722", width=1)

def load_font(size: int, kind: str = "sans_bold"):
    paths = {
        "serif": [
            "/System/Library/Fonts/Supplemental/Georgia.ttf",
            "/System/Library/Fonts/Supplemental/Times New Roman.ttf",
        ],
        "serif_italic": [
            "/System/Library/Fonts/Supplemental/Georgia Italic.ttf",
            "/System/Library/Fonts/Supplemental/Times New Roman Italic.ttf",
        ],
        "sans_bold": [
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
            "/System/Library/Fonts/Helvetica.ttc",
        ],
        "sans": [
            "/System/Library/Fonts/Supplemental/Arial.ttf",
            "/System/Library/Fonts/Helvetica.ttc",
        ],
        "mono": [
            "/System/Library/Fonts/Supplemental/Courier New Bold.ttf",
            "/System/Library/Fonts/Menlo.ttc",
        ],
    }
    for p in paths.get(kind, []):
        if Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                continue
    return ImageFont.load_default()

def text_w(txt: str, font) -> int:
    b = draw.textbbox((0, 0), txt, font=font)
    return b[2] - b[0]

f_logo = load_font(26, "mono")
f_eyebrow = load_font(18, "mono")
f_h1 = load_font(68, "serif")
f_h1_i = load_font(68, "serif_italic")
f_sub = load_font(24, "sans")
f_num = load_font(48, "mono")
f_tbl = load_font(18, "mono")

# Top bar
draw.rounded_rectangle([64, 56, 108, 100], radius=8, fill="#f2f0e9")
draw.text((74, 64), "R.", font=f_logo, fill="#0e0e0c")
draw.text((124, 64), "RateForge", font=load_font(28, "sans_bold"), fill="#f2f0e9")
rt = "01 / PRICING INSTRUMENT"
draw.text((W - 64 - text_w(rt, f_eyebrow), 68), rt, font=f_eyebrow, fill="#827e73")

# Left editorial column
draw.text((64, 160), "FREE · 100% CLIENT-SIDE · NO SIGNUP", font=f_eyebrow, fill="#38c993")
draw.text((64, 206), "Stop undercharging.", font=f_h1, fill="#f2f0e9")
draw.text((64, 286), "Price every project", font=f_h1_i, fill="#38c993")
draw.text((64, 366), "with precision.", font=f_h1, fill="#f2f0e9")
draw.text((64, 466), "Rates, quotes, retainers & VAT — zero fluff.", font=f_sub, fill="#b5b1a5")

# Right Swiss Ledger readout card
cx1, cy1, cx2, cy2 = 772, 168, 1136, 492
draw.rounded_rectangle([cx1, cy1, cx2, cy2], radius=12, fill="#151512", outline="#3c3a33", width=1)
draw.line([(cx1, cy1), (cx2, cy1)], fill="#38c993", width=4)
draw.text((cx1 + 32, cy1 + 34), "RECOMMENDED RATE", font=f_eyebrow, fill="#38c993")
draw.text((cx1 + 32, cy1 + 68), "$125 / hr", font=f_num, fill="#f2f0e9")
draw.line([(cx1 + 32, cy1 + 144), (cx2 - 32, cy1 + 144)], fill="#282722", width=1)

rows = [
    ("DAY RATE (8H)", "$1,000", "#f2f0e9"),
    ("RISK BUFFER", "+20%", "#e2a44a"),
    ("DEPOSIT SPLIT", "50 / 50", "#f2f0e9"),
    ("UTILIZATION", "65%", "#38c993"),
]
ry = cy1 + 168
for lbl, val, color in rows:
    draw.text((cx1 + 32, ry), lbl, font=f_eyebrow, fill="#827e73")
    vw = text_w(val, f_tbl)
    draw.text((cx2 - 32 - vw, ry - 1), val, font=f_tbl, fill=color)
    ry += 38

# Bottom bar
draw.text((64, H - 64), "rateforge.ts6rp4bchc.workers.dev", font=f_eyebrow, fill="#b5b1a5")
right_meta = "33 SEO ROUTES  ·  EN / IT  ·  PDF / CSV / MD"
draw.text((W - 64 - text_w(right_meta, f_eyebrow), H - 64), right_meta, font=f_eyebrow, fill="#827e73")

OUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUT, format="PNG", optimize=True)
print(f"Generated Swiss Ledger OG card: {OUT} ({OUT.stat().st_size} bytes)")
