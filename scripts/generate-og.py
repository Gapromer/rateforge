from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "public" / "og-image.png"
W, H = 1200, 630

img = Image.new("RGB", (W, H), "#0f172a")
draw = ImageDraw.Draw(img)

# Gradient background (deep slate -> deep indigo)
for y in range(H):
    r = int(15 + (38 - 15) * (y / H))
    g = int(23 + (36 - 23) * (y / H))
    b = int(42 + (98 - 42) * (y / H))
    draw.line([(0, y), (W, y)], fill=(r, g, b))

# Soft radial-style glow accents
overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
od = ImageDraw.Draw(overlay)
od.ellipse([800, -180, 1380, 400], fill=(99, 102, 241, 60))
od.ellipse([-160, 360, 380, 900], fill=(16, 185, 129, 36))
img = Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")
draw = ImageDraw.Draw(img)

def load_font(size: int, bold: bool = False):
    candidates = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
        "/System/Library/Fonts/SFNS.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                continue
    return ImageFont.load_default()

def text_w(txt: str, font) -> int:
    bbox = draw.textbbox((0, 0), txt, font=font)
    return bbox[2] - bbox[0]

f_logo = load_font(42, bold=True)
f_badge = load_font(20, bold=True)
f_title = load_font(58, bold=True)
f_sub = load_font(26, bold=False)
f_pill = load_font(21, bold=True)
f_num = load_font(44, bold=True)
f_label = load_font(18, bold=True)

# Brand mark
draw.rounded_rectangle([72, 62, 134, 124], radius=16, fill="#4f46e5")
draw.text((88, 70), "R", font=f_logo, fill="#ffffff")
draw.ellipse([114, 74, 126, 86], fill="#34d399")
draw.text((152, 72), "RateForge", font=f_logo, fill="#ffffff")

# Auto-sized badge pill
badge_txt = "FREE  ·  100% PRIVATE  ·  NO SIGNUP"
bw = text_w(badge_txt, f_badge) + 40
draw.rounded_rectangle([72, 162, 72 + bw, 206], radius=22, fill="#1e293b", outline="#6366f1", width=2)
draw.text((92, 172), badge_txt, font=f_badge, fill="#c7d2fe")

# Headline (fits cleanly left of x=790)
draw.text((72, 236), "Stop undercharging.", font=f_title, fill="#ffffff")
draw.text((72, 306), "Price every project", font=f_title, fill="#c7d2fe")
draw.text((72, 376), "profitably.", font=f_title, fill="#34d399")

# Subtitle
draw.text((72, 462), "Hourly & day rates · Fixed quotes · Retainers", font=f_sub, fill="#94a3b8")

# Right-hand preview card
cx1, cy1, cx2, cy2 = 815, 162, 1128, 466
draw.rounded_rectangle([cx1, cy1, cx2, cy2], radius=24, fill="#1e293b", outline="#334155", width=2)
draw.text((cx1 + 30, cy1 + 32), "RECOMMENDED RATE", font=f_label, fill="#94a3b8")
draw.text((cx1 + 30, cy1 + 64), "$125 / hr", font=f_num, fill="#ffffff")
draw.line([(cx1 + 30, cy1 + 132), (cx2 - 30, cy1 + 132)], fill="#334155", width=2)

rows = [
    ("Day Rate (8h)", "$1,000", "#34d399"),
    ("Quote Buffer", "+20%", "#a5b4fc"),
    ("Deposit Split", "50 / 50", "#ffffff"),
]
ry = cy1 + 158
for lbl, val, color in rows:
    draw.text((cx1 + 30, ry), lbl, font=f_label, fill="#94a3b8")
    vw = text_w(val, f_pill)
    draw.text((cx2 - 30 - vw, ry - 2), val, font=f_pill, fill=color)
    ry += 44

# Bottom auto-sized chips
chips = ["12+ Role Presets", "3-Tier Anchor Quotes", "PDF / MD / CSV Export", "Pillar Pricing Guide"]
x = 72
for chip in chips:
    cw = text_w(chip, f_pill) + 38
    draw.rounded_rectangle([x, 524, x + cw, 570], radius=12, fill="#1e293b", outline="#334155", width=1)
    draw.text((x + 19, 535), chip, font=f_pill, fill="#e2e8f0")
    x += cw + 16

OUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUT, format="PNG", optimize=True)
print(f"Generated {OUT} ({OUT.stat().st_size} bytes)")
