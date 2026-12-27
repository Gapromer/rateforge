#!/usr/bin/env python3
"""
Reusable Swiss Ledger Instagram Reel Cover Generator (1080x1920, 2x supersampled).

Safe-zone architecture:
- 9:16 full Reel cover : 1080x1920 (y = 0..1920)
- 3:4 modern IG grid   : 1080x1440 (y = 240..1680) -> includes brand header & URL rail
- 1:1 legacy/explore   : 1080x1080 (y = 420..1500) -> includes kicker, hero title, centerpiece card & stat bar

Usage:
  python3 scripts/generate-ig-cover.py                     # render all covers in scripts/ig_covers.json
  python3 scripts/generate-ig-cover.py reel-02-3tier       # render a specific preset id
  python3 scripts/generate-ig-cover.py reel-02-3tier --guides /tmp/cover_guides.png
"""

import argparse
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CONFIG = ROOT / "scripts" / "ig_covers.json"
DEFAULT_OUT_DIR = ROOT / "marketing" / "instagram"

W, H = 1080, 1920
S = 2  # 2x supersampling -> razor-sharp anti-aliased lines, curves & typography
SW, SH = W * S, H * S

# Swiss Ledger Dark Palette
PALETTE = {
    "bg": "#0e0e0c",
    "surface": "#151512",
    "surface_alt": "#1b1b17",
    "dot": "#1f1e1a",
    "rule": "#282722",
    "rule_hi": "#3c3a33",
    "ink": "#f2f0e9",
    "muted": "#b5b1a5",
    "dim": "#7c786d",
    "emerald": "#38c993",
    "emerald_bg": "#0f261d",
    "emerald_pill": "#164030",
    "emerald_glow": (56, 201, 147),
    "amber": "#e2a44a",
    "amber_bg": "#1e170c",
    "amber_pill": "#33240d",
    "amber_glow": (226, 164, 74),
    "red": "#e46a64",
    "red_bg": "#241312",
    "red_pill": "#3d1a18",
    "red_glow": (228, 106, 100),
}

ACCENT_MAP = {
    "emerald": ("emerald", "emerald_bg", "emerald_pill", "emerald_glow"),
    "amber": ("amber", "amber_bg", "amber_pill", "amber_glow"),
    "red": ("red", "red_bg", "red_pill", "red_glow"),
    "muted": ("muted", "surface", "surface_alt", "emerald_glow"),
}


def load_font(size: int, kind: str = "sans_bold") -> ImageFont.FreeTypeFont:
    px = size * S
    specs = {
        "serif": [("/System/Library/Fonts/Supplemental/Georgia.ttf", 0)],
        "serif_italic": [("/System/Library/Fonts/Supplemental/Georgia Italic.ttf", 0)],
        "serif_bold": [("/System/Library/Fonts/Supplemental/Georgia Bold.ttf", 0)],
        "serif_bold_italic": [("/System/Library/Fonts/Supplemental/Georgia Bold Italic.ttf", 0)],
        "sans": [("/System/Library/Fonts/HelveticaNeue.ttc", 0)],
        "sans_bold": [("/System/Library/Fonts/HelveticaNeue.ttc", 1)],
        "sans_medium": [("/System/Library/Fonts/HelveticaNeue.ttc", 10)],
        "mono": [("/System/Library/Fonts/Menlo.ttc", 0)],
        "mono_bold": [("/System/Library/Fonts/Menlo.ttc", 1)],
    }
    for path, idx in specs.get(kind, specs["sans_bold"]):
        if Path(path).exists():
            try:
                return ImageFont.truetype(path, px, index=idx)
            except Exception:
                continue
    return ImageFont.load_default()


def hex_to_rgb(h: str):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def draw_tracked_text(
    draw: ImageDraw.ImageDraw,
    xy,
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: str,
    tracking: float = 0.0,
    anchor: str = "lt",
):
    """Draw text with optical letter-spacing (in 1x px)."""
    if tracking == 0:
        draw.text(xy, text, font=font, fill=fill, anchor=anchor)
        return
    tr = tracking * S
    widths = [draw.textlength(ch, font=font) for ch in text]
    total_w = sum(widths) + tr * max(0, len(text) - 1)
    x, y = xy
    if anchor.startswith("m"):
        x -= total_w / 2
    elif anchor.startswith("r"):
        x -= total_w
    v_anchor = anchor[1] if len(anchor) > 1 else "t"
    cx = x
    for ch, cw in zip(text, widths):
        draw.text((cx, y), ch, font=font, fill=fill, anchor=f"l{v_anchor}")
        cx += cw + tr


def fit_font(draw: ImageDraw.ImageDraw, text: str, kind: str, start_size: int, max_width_1x: int, min_size: int = 56):
    size = start_size
    while size >= min_size:
        f = load_font(size, kind)
        if draw.textlength(text, font=f) <= max_width_1x * S:
            return f, size
        size -= 2
    return load_font(min_size, kind), min_size


def draw_monogram_r(draw: ImageDraw.ImageDraw, cx: float, cy: float, height: float, bg: str, ink: str, accent: str):
    """Exact geometric RateForge R. monogram matching public/favicon.svg & profile-avatar.png."""
    unit = height / 26.0
    ox = cx - 16.0 * unit
    oy = cy - 13.0 * unit

    def pt(fx: float, fy: float):
        return (ox + fx * unit, oy + fy * unit)

    # Vertical stem
    draw.rectangle([pt(0, 0), pt(6.2, 26)], fill=ink)
    # Top & mid bowl bars
    draw.rectangle([pt(5.8, 0), pt(15.2, 5.2)], fill=ink)
    draw.rectangle([pt(5.8, 10.6), pt(15.2, 15.8)], fill=ink)
    # Semicircular bowl outer & inner
    bowl_cx, bowl_cy, outer_r, inner_r = 15.2, 7.9, 7.9, 2.7
    draw.pieslice(
        [pt(bowl_cx - outer_r, bowl_cy - outer_r), pt(bowl_cx + outer_r, bowl_cy + outer_r)],
        start=270,
        end=90,
        fill=ink,
    )
    draw.pieslice(
        [pt(bowl_cx - inner_r, bowl_cy - inner_r), pt(bowl_cx + inner_r, bowl_cy + inner_r)],
        start=270,
        end=90,
        fill=bg,
    )
    draw.rectangle([pt(6.2, 5.2), pt(15.4, 10.6)], fill=bg)
    # Diagonal leg
    draw.polygon([pt(10.8, 15.0), pt(17.4, 13.4), pt(25.4, 26.0), pt(18.2, 26.0)], fill=ink)
    # Signal dot
    dot_cx, dot_cy = pt(29.2, 22.8)
    r_sig = 3.25 * unit
    draw.ellipse([dot_cx - r_sig, dot_cy - r_sig, dot_cx + r_sig, dot_cy + r_sig], fill=accent)


def add_subtle_radial_glow(base_img: Image.Image, center_1x, radius_1x: int, rgb, peak_alpha: float = 0.095):
    """Very subtle editorial corner glow (matte architectural depth, zero neon)."""
    # Render glow at 1/4 res and upscale smoothly for silky banding-free falloff
    gw, gh = W // 4, H // 4
    cx, cy = center_1x[0] / 4.0, center_1x[1] / 4.0
    rad = radius_1x / 4.0
    overlay = Image.new("RGBA", (gw, gh), (0, 0, 0, 0))
    px = overlay.load()
    r, g, b = rgb
    for y in range(gh):
        dy = y - cy
        dy2 = dy * dy
        for x in range(gw):
            dx = x - cx
            dist = (dx * dx + dy2) ** 0.5
            if dist < rad:
                t = 1.0 - (dist / rad)
                # Smooth cubic falloff
                a = int(255 * peak_alpha * (t * t * (3.0 - 2.0 * t)))
                if a > 0:
                    px[x, y] = (r, g, b, a)
    overlay = overlay.resize((SW, SH), Image.Resampling.BICUBIC)
    base_rgba = base_img.convert("RGBA")
    return Image.alpha_composite(base_rgba, overlay).convert("RGB")


def draw_registration_cross(draw: ImageDraw.ImageDraw, cx: int, cy: int, arm: int, color: str, width: int = 2):
    x, y, a, w = cx * S, cy * S, arm * S, max(1, width * S)
    draw.line([(x - a, y), (x + a, y)], fill=color, width=w)
    draw.line([(x, y - a), (x, y + a)], fill=color, width=w)


def draw_guides(img_1x: Image.Image, out_path: Path):
    """Save a QA proof showing Instagram 3:4 grid & 1:1 square safe-zone crop lines."""
    proof = img_1x.convert("RGBA")
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)

    # Shade outside 3:4 crop (y=0..240, y=1680..1920)
    d.rectangle([0, 0, W, 240], fill=(228, 106, 100, 42))
    d.rectangle([0, 1680, W, H], fill=(228, 106, 100, 42))

    # 3:4 portrait grid crop box
    d.rectangle([0, 240, W - 1, 1680], outline=(226, 164, 74, 230), width=4)
    d.text((20, 248), "3:4 IG PROFILE GRID (y=240..1680)", fill=(226, 164, 74, 255), font=ImageFont.truetype("/System/Library/Fonts/Menlo.ttc", 22, index=1))

    # 1:1 square safe zone box
    d.rectangle([0, 420, W - 1, 1500], outline=(56, 201, 147, 230), width=4)
    d.text((20, 428), "1:1 SAFE ZONE (y=420..1500)", fill=(56, 201, 147, 255), font=ImageFont.truetype("/System/Library/Fonts/Menlo.ttc", 22, index=1))

    proof = Image.alpha_composite(proof, ov).convert("RGB")
    proof.save(out_path, optimize=True)
    print(f"Saved crop-guide proof -> {out_path}")


def render_cover(spec: dict, out_dir: Path = DEFAULT_OUT_DIR, guide_path: Path | None = None):
    accent_key = spec.get("accent", "emerald")
    c_main_k, c_bg_k, c_pill_k, c_glow_k = ACCENT_MAP.get(accent_key, ACCENT_MAP["emerald"])
    accent = PALETTE[c_main_k]
    accent_bg = PALETTE[c_bg_k]
    accent_pill = PALETTE[c_pill_k]
    glow_rgb = PALETTE[c_glow_k]

    # Base canvas
    img = Image.new("RGB", (SW, SH), PALETTE["bg"])
    img = add_subtle_radial_glow(img, (860, 560), 780, glow_rgb, peak_alpha=0.095)
    img = add_subtle_radial_glow(img, (210, 1420), 620, PALETTE["amber_glow"], peak_alpha=0.032)

    d = ImageDraw.Draw(img)

    # Architectural dot grid (subtle, crisp 36px pitch)
    step = 36 * S
    r_dot = int(1.4 * S)
    for y in range(18 * S, SH, step):
        for x in range(18 * S, SW, step):
            d.ellipse([x - r_dot, y - r_dot, x + r_dot, y + r_dot], fill=PALETTE["dot"])

    # Outer hairline frame (visible in full 9:16 Reels tab)
    fx0, fy0, fx1, fy1 = 52, 92, W - 52, H - 92
    d.rectangle([fx0 * S, fy0 * S, fx1 * S, fy1 * S], outline=PALETTE["rule"], width=int(1.6 * S))

    # Corner registration crosshairs
    for cx, cy in [(fx0, fy0), (fx1, fy0), (fx0, fy1), (fx1, fy1)]:
        draw_registration_cross(d, cx, cy, arm=12, color=PALETTE["rule_hi"], width=2)

    # Subtle 3:4 internal grid margin rule ticks (aesthetic Swiss drafting lines)
    for tx in (fx0, fx1):
        d.line([((tx - 8) * S, 240 * S), ((tx + 8) * S, 240 * S)], fill=PALETTE["rule_hi"], width=2 * S)
        d.line([((tx - 8) * S, 1680 * S), ((tx + 8) * S, 1680 * S)], fill=PALETTE["rule_hi"], width=2 * S)

    # ── TOP 3:4 HEADER BAR (y = 286..336 — visible in both 3:4 grid & 9:16 Reel!) ──
    hx_l = 84
    hx_r = W - 84
    hdr_cy = 308

    # Mini R. badge matching avatar
    badge_sz = 46
    bx0, by0 = hx_l, hdr_cy - badge_sz // 2
    d.rounded_rectangle(
        [bx0 * S, by0 * S, (bx0 + badge_sz) * S, (by0 + badge_sz) * S],
        radius=10 * S,
        fill=PALETTE["surface"],
        outline=PALETTE["rule_hi"],
        width=int(1.5 * S),
    )
    draw_monogram_r(
        d,
        cx=(bx0 + badge_sz / 2) * S,
        cy=(by0 + badge_sz / 2) * S,
        height=24 * S,
        bg=PALETTE["surface"],
        ink=PALETTE["ink"],
        accent=accent,
    )
    draw_tracked_text(
        d,
        ((bx0 + badge_sz + 18) * S, hdr_cy * S),
        "RATEFORGE",
        font=load_font(22, "mono_bold"),
        fill=PALETTE["ink"],
        tracking=3.0,
        anchor="lm",
    )

    episode = spec.get("episode", "REEL · 01").upper()
    ep_font = load_font(19, "mono_bold")
    ep_w_1x = sum(d.textlength(ch, font=ep_font) for ch in episode) / S + 2.0 * max(0, len(episode) - 1)
    pill_w = ep_w_1x + 34
    pill_h = 40
    px0 = hx_r - pill_w
    py0 = hdr_cy - pill_h / 2
    d.rounded_rectangle(
        [px0 * S, py0 * S, hx_r * S, (py0 + pill_h) * S],
        radius=20 * S,
        fill=PALETTE["surface"],
        outline=PALETTE["rule_hi"],
        width=int(1.5 * S),
    )
    draw_tracked_text(
        d,
        ((px0 + pill_w / 2) * S, hdr_cy * S),
        episode,
        font=ep_font,
        fill=PALETTE["muted"],
        tracking=2.0,
        anchor="mm",
    )

    # Crisp hairline divider right under header (outside 1:1 crop, anchors 3:4 header)
    d.line([(hx_l * S, 368 * S), (hx_r * S, 368 * S)], fill=PALETTE["rule"], width=int(1.5 * S))

    # ── 1:1 SAFE ZONE HERO POSTER (y = 420..1500) ──
    # Kicker with small accent bar
    kicker_y = 468
    d.rectangle([hx_l * S, (kicker_y - 3) * S, (hx_l + 30) * S, (kicker_y + 3) * S], fill=accent)
    draw_tracked_text(
        d,
        ((hx_l + 44) * S, kicker_y * S),
        spec.get("kicker", "FREELANCE PRICING").upper(),
        font=load_font(22, "mono_bold"),
        fill=accent,
        tracking=2.6,
        anchor="lm",
    )

    # Massive editorial serif headline (optimized for 120px grid thumbnails!)
    line1 = spec.get("title_line1", "")
    line2 = spec.get("title_line2", "")
    f_l1, sz1 = fit_font(d, line1, "serif", 110, W - 168, min_size=72)
    f_l2, sz2 = fit_font(d, line2, "serif_italic", 114, W - 168, min_size=72)
    title_y1 = 516
    title_y2 = title_y1 + int(sz1 * 1.12)
    d.text((hx_l * S, title_y1 * S), line1, font=f_l1, fill=PALETTE["ink"], anchor="lt")
    d.text((hx_l * S, title_y2 * S), line2, font=f_l2, fill=accent, anchor="lt")

    # Crisp short subtitle
    sub = spec.get("subtitle", "")
    if sub:
        sub_y = title_y2 + int(sz2 * 1.24) + 12
        d.text((hx_l * S, sub_y * S), sub, font=load_font(33, "sans_medium"), fill=PALETTE["muted"], anchor="lt")

    # ── CENTERPIECE CARD (Stacked 3-Row Ledger Visual) ──
    rows = spec.get("rows", [])
    card_top = 868
    card_bot = 1368
    card_h = card_bot - card_top

    # Outer ledger container frame around the rows (clean architectural polish)
    # Give inner vertical spacing proportional to row count
    row_gap = 18
    n_rows = max(1, len(rows))
    # Highlighted row gets slightly extra height for visual focal point
    weights = [1.18 if r.get("highlight") else 0.91 for r in rows]
    total_avail = card_h - row_gap * (n_rows - 1)
    total_w_sum = sum(weights)

    ry = float(card_top)
    for row, w_mult in zip(rows, weights):
        rh = total_avail * (w_mult / total_w_sum)
        r_acc_k = row.get("accent", "muted")
        rc_main_k, rc_bg_k, rc_pill_k, _ = ACCENT_MAP.get(r_acc_k, ACCENT_MAP["muted"])
        r_col = PALETTE[rc_main_k]
        is_hi = bool(row.get("highlight", False))
        r_bg = PALETTE[rc_bg_k] if is_hi else (PALETTE["surface_alt"] if r_acc_k == "amber" else PALETTE["surface"])
        r_border = r_col if is_hi else (PALETTE["rule_hi"])
        r_bw = 3 if is_hi else 2

        d.rounded_rectangle(
            [hx_l * S, ry * S, hx_r * S, (ry + rh) * S],
            radius=22 * S,
            fill=r_bg,
            outline=r_border,
            width=int(r_bw * S),
        )
        # Left vertical architectural indicator bar
        bar_inset = 26
        bar_w = 7 if is_hi else 5
        d.rounded_rectangle(
            [(hx_l + 18) * S, (ry + bar_inset) * S, (hx_l + 18 + bar_w) * S, (ry + rh - bar_inset) * S],
            radius=3 * S,
            fill=r_col if (is_hi or r_acc_k in ("amber", "red")) else PALETTE["rule_hi"],
        )

        pad_l = hx_l + 50
        pad_r = hx_r - 40
        label = row.get("label", "").upper()
        meta = row.get("meta", "")
        value = row.get("value", "")
        badge = row.get("badge")
        bar_frac = float(row.get("bar", 0.0))

        # Top row inside card: label + optional badge / meta
        top_y = ry + (36 if is_hi else 30)
        draw_tracked_text(
            d,
            (pad_l * S, top_y * S),
            label,
            font=load_font(21 if is_hi else 19, "mono_bold"),
            fill=r_col if (is_hi or r_acc_k in ("amber", "red")) else PALETTE["muted"],
            tracking=1.8,
            anchor="lm",
        )

        if badge:
            bf = load_font(17, "mono_bold")
            bw_1x = sum(d.textlength(ch, font=bf) for ch in badge) / S + 1.4 * max(0, len(badge) - 1)
            pw = bw_1x + 26
            ph = 34
            d.rounded_rectangle(
                [(pad_r - pw) * S, (top_y - ph / 2) * S, pad_r * S, (top_y + ph / 2) * S],
                radius=8 * S,
                fill=PALETTE[rc_pill_k],
                outline=r_col,
                width=int(1.5 * S),
            )
            draw_tracked_text(
                d,
                ((pad_r - pw / 2) * S, top_y * S),
                badge,
                font=bf,
                fill=r_col,
                tracking=1.4,
                anchor="mm",
            )
        elif meta:
            draw_tracked_text(
                d,
                (pad_r * S, top_y * S),
                meta,
                font=load_font(19, "mono_bold"),
                fill=PALETTE["dim"],
                tracking=1.0,
                anchor="rm",
            )

        # Big price / metric value
        val_y = ry + (rh * 0.52 if bar_frac > 0 else rh * 0.62)
        val_size = 66 if is_hi else 52
        d.text(
            (pad_l * S, val_y * S),
            value,
            font=load_font(val_size, "mono_bold"),
            fill=PALETTE["ink"] if is_hi else (PALETTE["ink"] if r_acc_k == "amber" else "#c9c5ba"),
            anchor="lm",
        )

        # Right-side note (e.g. "$3,000 deposit")
        right_note = row.get("note", "")
        if right_note:
            d.text(
                (pad_r * S, (val_y + 4) * S),
                right_note,
                font=load_font(22, "sans_medium"),
                fill=PALETTE["muted"] if is_hi else PALETTE["dim"],
                anchor="rm",
            )

        # Proportional anchor bar
        if bar_frac > 0:
            bar_y = ry + rh - (28 if is_hi else 24)
            bar_h_px = 10 if is_hi else 8
            track_w = pad_r - pad_l
            d.rounded_rectangle(
                [pad_l * S, (bar_y - bar_h_px / 2) * S, pad_r * S, (bar_y + bar_h_px / 2) * S],
                radius=5 * S,
                fill=PALETTE["surface_alt"] if r_acc_k != "amber" else "#2a2114",
            )
            fill_x1 = pad_l + track_w * min(max(bar_frac, 0.04), 1.0)
            d.rounded_rectangle(
                [pad_l * S, (bar_y - bar_h_px / 2) * S, fill_x1 * S, (bar_y + bar_h_px / 2) * S],
                radius=5 * S,
                fill=r_col if (is_hi or r_acc_k in ("amber", "red")) else "#6e6b62",
            )

        ry += rh + row_gap

    # ── BOTTOM STAT STRIP (still inside 1:1 safe zone y <= 1500!) ──
    chips = spec.get("chips", [])
    if chips:
        chip_y = 1438
        chip_gap = 18
        chip_w = (W - 168 - chip_gap * (len(chips) - 1)) / len(chips)
        chip_h = 56
        cx = hx_l
        for ch in chips:
            d.rounded_rectangle(
                [cx * S, (chip_y - chip_h / 2) * S, (cx + chip_w) * S, (chip_y + chip_h / 2) * S],
                radius=12 * S,
                fill=PALETTE["surface"],
                outline=PALETTE["rule_hi"],
                width=int(1.5 * S),
            )
            draw_tracked_text(
                d,
                ((cx + chip_w / 2) * S, chip_y * S),
                ch.upper(),
                font=load_font(18, "mono_bold"),
                fill=PALETTE["muted"],
                tracking=1.4,
                anchor="mm",
            )
            cx += chip_w + chip_gap

    # ── 3:4 FOOTER URL RAIL (y = 1556..1628 — visible in 3:4 grid & 9:16 Reel!) ──
    d.line([(hx_l * S, 1552 * S), (hx_r * S, 1552 * S)], fill=PALETTE["rule"], width=int(1.5 * S))
    url_txt = spec.get("url", "rateforge-theta.vercel.app")
    cta_txt = spec.get("cta", "WATCH REEL  →").upper()
    d.text((hx_l * S, 1604 * S), url_txt, font=load_font(22, "mono_bold"), fill=PALETTE["muted"], anchor="lm")
    draw_tracked_text(
        d,
        (hx_r * S, 1604 * S),
        cta_txt,
        font=load_font(21, "mono_bold"),
        fill=accent,
        tracking=1.6,
        anchor="rm",
    )

    # Bottom quiet colophon (9:16 Reels tab only, away from IG controls overlap)
    colophon = spec.get("colophon", "FREE  ·  ZERO SIGNUP  ·  ZERO WATERMARKS").upper()
    draw_tracked_text(
        d,
        ((W / 2) * S, 1748 * S),
        colophon,
        font=load_font(18, "mono_bold"),
        fill=PALETTE["dim"],
        tracking=2.0,
        anchor="mm",
    )

    out_dir.mkdir(parents=True, exist_ok=True)
    out_file = out_dir / spec["output"]
    final = img.resize((W, H), Image.Resampling.LANCZOS)
    final.save(out_file, optimize=True)
    print(f"Saved {out_file} ({W}x{H})")

    if guide_path is not None:
        draw_guides(final, guide_path)


def main():
    parser = argparse.ArgumentParser(description="Generate RateForge Swiss Ledger Instagram Reel covers.")
    parser.add_argument("id", nargs="?", help="Preset ID from scripts/ig_covers.json (omit to render all)")
    parser.add_argument("--config", type=Path, default=DEFAULT_CONFIG, help="Path to JSON cover presets")
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT_DIR, help="Output directory")
    parser.add_argument("--guides", type=Path, default=None, help="Optional path to save 3:4 & 1:1 crop guide proof")
    args = parser.parse_args()

    data = json.loads(args.config.read_text(encoding="utf-8"))
    covers = data.get("covers", [])
    if args.id:
        covers = [c for c in covers if c["id"] == args.id]
        if not covers:
            raise SystemExit(f"Preset '{args.id}' not found in {args.config}")

    for spec in covers:
        render_cover(spec, out_dir=args.out_dir, guide_path=args.guides)


if __name__ == "__main__":
    main()
