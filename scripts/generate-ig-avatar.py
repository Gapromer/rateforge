from pathlib import Path
from PIL import Image, ImageDraw

OUT_DIR = Path(__file__).resolve().parent.parent / "marketing" / "instagram"
OUT_DIR.mkdir(parents=True, exist_ok=True)

SIZE = 1080
SCALE = 4  # 4x supersampling for razor-sharp anti-aliased geometry
S = SIZE * SCALE
CX, CY = S // 2, S // 2


def render_avatar(
    out_path: Path,
    bg: str,
    dot_grid: str,
    ring_outer: str,
    ring_inner: str,
    ink: str,
    accent: str,
    sub_tick: str,
    baseline_dot: bool = True,
):
    img = Image.new("RGB", (S, S), bg)
    d = ImageDraw.Draw(img)

    # Subtle architectural dot grid (kept low-contrast so the mark dominates at small sizes)
    step = 48 * SCALE
    dot_r = int(1.6 * SCALE)
    for y in range(step // 2, S, step):
        for x in range(step // 2, S, step):
            # Fade dots outside the safe circle slightly by skipping very far corners? Keep uniform for clean crop.
            d.ellipse([x - dot_r, y - dot_r, x + dot_r, y + dot_r], fill=dot_grid)

    # Precision circular drafting rings well inside Instagram's circular crop
    r_outer = 446 * SCALE
    r_inner = 414 * SCALE
    d.ellipse(
        [CX - r_outer, CY - r_outer, CX + r_outer, CY + r_outer],
        outline=ring_outer,
        width=int(2.5 * SCALE),
    )
    d.ellipse(
        [CX - r_inner, CY - r_inner, CX + r_inner, CY + r_inner],
        outline=ring_inner,
        width=int(1.2 * SCALE),
    )

    # Four subtle Swiss drafting cardinal ticks between the two rings
    tick_len = 18 * SCALE
    tick_w = int(2 * SCALE)
    # Top
    d.line([(CX, CY - r_outer - tick_len // 2), (CX, CY - r_inner + tick_len // 3)], fill=sub_tick, width=tick_w)
    # Bottom
    d.line([(CX, CY + r_inner - tick_len // 3), (CX, CY + r_outer + tick_len // 2)], fill=sub_tick, width=tick_w)
    # Left
    d.line([(CX - r_outer - tick_len // 2, CY), (CX - r_inner + tick_len // 3, CY)], fill=sub_tick, width=tick_w)
    # Right
    d.line([(CX + r_inner - tick_len // 3, CY), (CX + r_outer + tick_len // 2, CY)], fill=sub_tick, width=tick_w)

    # Exact geometric "R" drawn directly from a clean Swiss grotesk vector skeleton
    # (matches public/favicon.svg proportions, scaled up for crisp small-avatar legibility)
    # Normalized favicon coordinates for R: x in [0..25.8], y in [0..26]
    # Tighter optical scale leaves generous margin inside the circular drafting ring
    unit = 16.0 * SCALE
    # Optical bounding box spans x=[0 .. 32.45], center ≈ 16.2 -> shift slightly left for circle balance
    ox = CX - int((16.0 if baseline_dot else 13.0) * unit)
    oy = CY - int(13.0 * unit)

    def pt(fx: float, fy: float):
        return (ox + fx * unit, oy + fy * unit)

    # Shift favicon coords (18, 19) -> (0, 0)
    # Vertical stem
    d.rectangle([pt(0, 0), pt(6.2, 26)], fill=ink)

    # Top horizontal bar of bowl
    d.rectangle([pt(5.8, 0), pt(15.2, 5.2)], fill=ink)

    # Middle horizontal bar of bowl
    d.rectangle([pt(5.8, 10.6), pt(15.2, 15.8)], fill=ink)

    # Smooth semicircular outer & inner right curve of bowl (centered vertically at y=7.9)
    bowl_cy = 7.9
    outer_r = 7.9
    inner_r = 2.7
    bowl_cx = 15.2
    d.pieslice(
        [pt(bowl_cx - outer_r, bowl_cy - outer_r), pt(bowl_cx + outer_r, bowl_cy + outer_r)],
        start=270,
        end=90,
        fill=ink,
    )
    # Punch inner bowl counter using background color
    d.pieslice(
        [pt(bowl_cx - inner_r, bowl_cy - inner_r), pt(bowl_cx + inner_r, bowl_cy + inner_r)],
        start=270,
        end=90,
        fill=bg,
    )
    # Clean square inside counter straight segment
    d.rectangle([pt(6.2, 5.2), pt(15.4, 10.6)], fill=bg)

    # Diagonal leg of R (fused cleanly into the bowl curve with zero notch)
    leg = [
        pt(10.8, 15.0),
        pt(17.4, 13.4),
        pt(25.4, 26.0),
        pt(18.2, 26.0),
    ]
    d.polygon(leg, fill=ink)

    # Signal green period / precision dot (subtle +0.05 optical overshoot on baseline)
    if baseline_dot:
        dot_cx, dot_cy = pt(29.2, 22.8)
        r_sig = 3.25 * unit
    else:
        dot_cx, dot_cy = pt(27.2, 3.3)
        r_sig = 3.2 * unit

    d.ellipse(
        [dot_cx - r_sig, dot_cy - r_sig, dot_cx + r_sig, dot_cy + r_sig],
        fill=accent,
    )

    out = img.resize((SIZE, SIZE), Image.Resampling.LANCZOS)
    out.save(out_path, optimize=True)
    print(f"Saved {out_path} ({SIZE}x{SIZE})")


# Primary (Dark Swiss Ledger — matches carousel slides & pops on light and dark Instagram UI)
render_avatar(
    OUT_DIR / "profile-avatar.png",
    bg="#0e0e0c",
    dot_grid="#1e1d19",
    ring_outer="#3c3a33",
    ring_inner="#25241f",
    ink="#f2f0e9",
    accent="#38c993",
    sub_tick="#555248",
    baseline_dot=True,
)

# Alternate (Light Archival Paper — matches RateForge light mode)
render_avatar(
    OUT_DIR / "profile-avatar-light.png",
    bg="#f6f5f0",
    dot_grid="#dedcd3",
    ring_outer="#c7c3b8",
    ring_inner="#dfdcd2",
    ink="#121210",
    accent="#0d6e4e",
    sub_tick="#8f8a7d",
    baseline_dot=True,
)
