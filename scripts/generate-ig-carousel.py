from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = Path(__file__).resolve().parent.parent / "marketing" / "instagram"
OUT_DIR.mkdir(parents=True, exist_ok=True)
W, H = 1080, 1350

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

def text_w(draw, txt: str, font) -> int:
    b = draw.textbbox((0, 0), txt, font=font)
    return b[2] - b[0]

def base_slide(idx: int, total: int = 5):
    img = Image.new("RGB", (W, H), "#0e0e0c")
    d = ImageDraw.Draw(img)
    # Subtle architectural dot grid
    for y in range(28, H, 36):
        for x in range(28, W, 36):
            d.ellipse([x - 1, y - 1, x + 1, y + 1], fill="#22211d")
    # Hairline outer frame
    d.rectangle([44, 44, W - 44, H - 44], outline="#282722", width=2)
    d.line([(44, 140), (W - 44, 140)], fill="#282722", width=2)
    d.line([(44, H - 120), (W - 44, H - 120)], fill="#282722", width=2)

    # Top brand header
    d.rounded_rectangle([84, 70, 130, 116], radius=8, fill="#f2f0e9")
    d.text((94, 79), "R.", font=load_font(28, "mono"), fill="#0e0e0c")
    d.text((148, 76), "RateForge", font=load_font(30, "sans_bold"), fill="#f2f0e9")
    pg = f"0{idx} / 0{total}"
    f_mono = load_font(24, "mono")
    d.text((W - 84 - text_w(d, pg, f_mono), 80), pg, font=f_mono, fill="#827e73")

    # Footer
    d.text((84, H - 90), "rateforge-theta.vercel.app", font=load_font(22, "mono"), fill="#b5b1a5")
    hint = "SAVE FOR LATER  →" if idx < total else "LINK IN BIO  →"
    d.text((W - 84 - text_w(d, hint, load_font(22, "mono")), H - 90), hint, font=load_font(22, "mono"), fill="#38c993")
    return img, d

# Slide 1: Hook
img, d = base_slide(1)
d.text((84, 240), "FREELANCE PRICING MISTAKE #1", font=load_font(24, "mono"), fill="#e2a44a")
d.text((84, 310), "Stop dividing", font=load_font(92, "serif"), fill="#f2f0e9")
d.text((84, 415), "your target salary", font=load_font(92, "serif"), fill="#f2f0e9")
d.text((84, 520), "by 2,080 hours.", font=load_font(92, "serif_italic"), fill="#38c993")
d.line([(84, 675), (W - 84, 675)], fill="#282722", width=2)
d.text((84, 725), "It quietly costs freelancers", font=load_font(38, "sans"), fill="#b5b1a5")
d.text((84, 780), "30% to 50% of their income.", font=load_font(38, "sans_bold"), fill="#f2f0e9")
d.rounded_rectangle([84, 900, W - 84, 1080], radius=16, fill="#151512", outline="#3c3a33", width=2)
d.line([(84, 900), (W - 84, 900)], fill="#e46a64", width=5)
d.text((126, 940), "NAIVE MATH:  $85,000 ÷ 2,080", font=load_font(26, "mono"), fill="#827e73")
d.text((126, 995), "= $41 / hour  (WAY TOO LOW)", font=load_font(42, "mono"), fill="#e46a64")
img.save(OUT_DIR / "01_hook.png", optimize=True)

# Slide 2: Reality Check
img, d = base_slide(2)
d.text((84, 210), "THE REAL MATH", font=load_font(24, "mono"), fill="#38c993")
d.text((84, 270), "You don't bill", font=load_font(82, "serif"), fill="#f2f0e9")
d.text((84, 365), "2,080 hours/year.", font=load_font(82, "serif_italic"), fill="#38c993")
rows = [
    ("Total year (52w × 40h)", "2,080 hrs", "#827e73"),
    ("− Vacation, sick & holidays", "−240 hrs", "#e2a44a"),
    ("− Sales, proposals & calls", "−360 hrs", "#e2a44a"),
    ("− Admin, invoicing & learning", "−284 hrs", "#e2a44a"),
    ("REAL BILLABLE CAPACITY", "1,196 hrs", "#38c993"),
]
y = 520
for i, (lbl, val, col) in enumerate(rows):
    bg = "#0f261d" if i == 4 else "#151512"
    bd = "#38c993" if i == 4 else "#282722"
    d.rounded_rectangle([84, y, W - 84, y + 92], radius=12, fill=bg, outline=bd, width=2)
    d.text((120, y + 30), lbl, font=load_font(28, "sans_bold" if i == 4 else "sans"), fill="#f2f0e9" if i == 4 else "#b5b1a5")
    f_v = load_font(30, "mono")
    d.text((W - 120 - text_w(d, val, f_v), y + 29), val, font=f_v, fill=col)
    y += 116
img.save(OUT_DIR / "02_real_hours.png", optimize=True)

# Slide 3: Sustainable Rate Breakdown
img, d = base_slide(3)
d.text((84, 210), "TARGET: $85,000 NET TAKE-HOME", font=load_font(24, "mono"), fill="#38c993")
d.text((84, 270), "What you must", font=load_font(82, "serif"), fill="#f2f0e9")
d.text((84, 365), "actually charge.", font=load_font(82, "serif_italic"), fill="#38c993")
rows = [
    ("Target Net Income", "$85,000", "#f2f0e9"),
    ("+ Blended Taxes (28%)", "+$33,056", "#e2a44a"),
    ("+ Software & Overhead", "+$9,600", "#e46a64"),
    ("= Annual Gross Needed", "$127,656", "#f2f0e9"),
    ("÷ 1,196 billable hrs", "$107 / hr", "#b5b1a5"),
]
y = 510
for lbl, val, col in rows:
    d.text((84, y), lbl, font=load_font(32, "sans"), fill="#b5b1a5")
    f_v = load_font(34, "mono")
    d.text((W - 84 - text_w(d, val, f_v), y - 2), val, font=f_v, fill=col)
    d.line([(84, y + 60), (W - 84, y + 60)], fill="#282722", width=1)
    y += 84
d.rounded_rectangle([84, 960, W - 84, 1140], radius=16, fill="#0f261d", outline="#38c993", width=2)
d.text((124, 995), "WITH +15% PROFIT & RISK BUFFER", font=load_font(22, "mono"), fill="#38c993")
d.text((124, 1042), "$125 / hr   ·   $1,000 / day", font=load_font(46, "mono"), fill="#f2f0e9")
img.save(OUT_DIR / "03_real_rate.png", optimize=True)

# Slide 4: 3 Golden Quote Rules
img, d = base_slide(4)
d.text((84, 210), "STOP LOSING MARGIN", font=load_font(24, "mono"), fill="#e2a44a")
d.text((84, 270), "3 rules before you", font=load_font(82, "serif"), fill="#f2f0e9")
d.text((84, 365), "send any quote.", font=load_font(82, "serif_italic"), fill="#38c993")
rules = [
    ("01", "Add a 15%–30% risk buffer", "Unexpected revisions and edge cases always happen."),
    ("02", "Send 3 anchor options", "Essential / Recommended / Signature lifts deal size."),
    ("03", "Always take 50% upfront", "Start work only after the deposit clears your bank."),
]
y = 535
for num, title, sub in rules:
    d.rounded_rectangle([84, y, W - 84, y + 165], radius=14, fill="#151512", outline="#3c3a33", width=2)
    d.text((124, y + 36), num, font=load_font(36, "mono"), fill="#38c993")
    d.text((206, y + 34), title, font=load_font(36, "sans_bold"), fill="#f2f0e9")
    d.text((206, y + 92), sub, font=load_font(27, "sans"), fill="#b5b1a5")
    y += 196
img.save(OUT_DIR / "04_quote_rules.png", optimize=True)

# Slide 5: CTA
img, d = base_slide(5)
d.text((84, 250), "FREE · ZERO SIGNUP · 100% PRIVATE", font=load_font(24, "mono"), fill="#38c993")
d.text((84, 320), "Calculate your", font=load_font(90, "serif"), fill="#f2f0e9")
d.text((84, 420), "real rate in", font=load_font(90, "serif"), fill="#f2f0e9")
d.text((84, 520), "60 seconds.", font=load_font(90, "serif_italic"), fill="#38c993")

features = [
    "• Hourly & day rate calculator (+ tax presets)",
    "• Fixed quote builder & 3-tier anchor options",
    "• Zero-watermark Invoice PDF generator",
    "• Scope creep & late fee calculators",
    "• Dedicated Italian Forfettario page (/it/)",
]
y = 685
for ft in features:
    d.text((84, y), ft, font=load_font(32, "sans"), fill="#e5e2d9")
    y += 60

d.rounded_rectangle([84, 1025, W - 84, 1140], radius=14, fill="#f2f0e9")
cta = "rateforge-theta.vercel.app"
f_cta = load_font(38, "mono")
d.text(((W - text_w(d, cta, f_cta)) // 2, 1062), cta, font=f_cta, fill="#0e0e0c")
img.save(OUT_DIR / "05_cta.png", optimize=True)

print("Generated 5 Instagram Carousel slides (1080x1350) in", OUT_DIR)
