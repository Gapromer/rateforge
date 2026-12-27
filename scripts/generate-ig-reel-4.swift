import Foundation
import AVFoundation
import CoreGraphics
import CoreText
import CoreVideo
import AppKit

// MARK: - Config
let W = 1080
let H = 1920
let FPS: Int32 = 30
let DURATION: Double = 25.86
let TOTAL_FRAMES = Int(DURATION * Double(FPS))

let projectRoot = CommandLine.arguments.count > 1
    ? URL(fileURLWithPath: CommandLine.arguments[1])
    : URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let masterAudioURL = CommandLine.arguments.count > 2
    ? URL(fileURLWithPath: CommandLine.arguments[2])
    : URL(fileURLWithPath: "/tmp/rf_vo4/master.wav")

let outDir = projectRoot.appendingPathComponent("marketing/instagram")
try? FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)
let outVideoURL = outDir.appendingPathComponent("rateforge-latefee-reel.mp4")
let tempSilentURL = FileManager.default.temporaryDirectory.appendingPathComponent("rf4_silent_\(UUID().uuidString).mp4")

// MARK: - Palette (Swiss Ledger Dark)
func hex(_ s: String, alpha: CGFloat = 1.0) -> CGColor {
    var clean = s.trimmingCharacters(in: .whitespacesAndNewlines)
    if clean.hasPrefix("#") { clean.removeFirst() }
    var v: UInt64 = 0
    Scanner(string: clean).scanHexInt64(&v)
    return CGColor(
        colorSpace: CGColorSpaceCreateDeviceRGB(),
        components: [
            CGFloat((v >> 16) & 0xFF) / 255.0,
            CGFloat((v >> 8) & 0xFF) / 255.0,
            CGFloat(v & 0xFF) / 255.0,
            alpha
        ]
    )!
}

let cBg      = hex("#0e0e0c")
let cCard    = hex("#151512")
let cCardAlt = hex("#1c1c18")
let cEmBg    = hex("#0f261d")
let cAmberBg = hex("#21180b")
let cRedBg   = hex("#2a1413")
let cRule    = hex("#282722")
let cRuleHi  = hex("#3c3a33")
let cDot     = hex("#1f1e1a")
let cInk     = hex("#f2f0e9")
let cMuted   = hex("#b5b1a5")
let cDim     = hex("#7c786d")
let cGreen   = hex("#38c993")
let cAmber   = hex("#e2a44a")
let cRed     = hex("#e46a64")

// MARK: - Easing
func clamp(_ x: Double, _ a: Double = 0, _ b: Double = 1) -> Double { min(max(x, a), b) }
func prog(_ t: Double, _ s: Double, _ e: Double) -> Double { e <= s ? (t >= e ? 1 : 0) : clamp((t - s) / (e - s)) }
func easeOutCubic(_ x: Double) -> Double { 1.0 - pow(1.0 - clamp(x), 3.0) }
func easeOutQuart(_ x: Double) -> Double { 1.0 - pow(1.0 - clamp(x), 4.0) }
func easeInOutCubic(_ x: Double) -> Double { let u = clamp(x); return u < 0.5 ? 4 * u * u * u : 1 - pow(-2 * u + 2, 3) / 2 }
func easeOutBack(_ x: Double) -> Double { let u = clamp(x); let c1 = 1.70158; return 1 + (c1 + 1) * pow(u - 1, 3) + c1 * pow(u - 1, 2) }
func sceneWindow(_ t: Double, _ s: Double, _ e: Double, fi: Double = 0.25, fo: Double = 0.25) -> Double {
    min(easeOutCubic(prog(t, s, s + fi)), easeOutCubic(1.0 - prog(t, e - fo, e)))
}

// MARK: - Fonts
func ctfont(_ name: String, size: CGFloat) -> CTFont { CTFontCreateWithName(name as CFString, size, nil) }

let fSerif     = ctfont("Georgia", size: 88)
let fSerifIt   = ctfont("Georgia-Italic", size: 88)
let fSerifLg   = ctfont("Georgia", size: 96)
let fSerifLgIt = ctfont("Georgia-Italic", size: 96)
let fMono20    = ctfont("Menlo-Bold", size: 20)
let fMono22    = ctfont("Menlo-Bold", size: 22)
let fMono24    = ctfont("Menlo-Bold", size: 24)
let fMono28    = ctfont("Menlo-Bold", size: 28)
let fMono32    = ctfont("Menlo-Bold", size: 32)
let fMono38    = ctfont("Menlo-Bold", size: 38)
let fMono52    = ctfont("Menlo-Bold", size: 52)
let fMono64    = ctfont("Menlo-Bold", size: 64)
let fMono96    = ctfont("Menlo-Bold", size: 96)
let fSans26    = ctfont("HelveticaNeue", size: 26)
let fSans28    = ctfont("HelveticaNeue", size: 28)
let fSans30    = ctfont("HelveticaNeue-Medium", size: 30)
let fSans30B   = ctfont("HelveticaNeue-Bold", size: 30)
let fSans34    = ctfont("HelveticaNeue-Medium", size: 34)
let fSans36B   = ctfont("HelveticaNeue-Bold", size: 36)

func measureWidth(_ text: String, font: CTFont) -> CGFloat {
    let line = CTLineCreateWithAttributedString(NSAttributedString(string: text, attributes: [NSAttributedString.Key(kCTFontAttributeName as String): font]))
    var a: CGFloat = 0, d: CGFloat = 0, l: CGFloat = 0
    return CGFloat(CTLineGetTypographicBounds(line, &a, &d, &l))
}

func drawText(_ ctx: CGContext, _ text: String, x: CGFloat, y: CGFloat, font: CTFont, color: CGColor, align: NSTextAlignment = .left, alpha: CGFloat = 1.0, letterSpacing: CGFloat = 0) {
    if alpha <= 0.005 { return }
    let eff = color.copy(alpha: color.alpha * alpha) ?? color
    var attrs: [NSAttributedString.Key: Any] = [
        NSAttributedString.Key(kCTFontAttributeName as String): font,
        NSAttributedString.Key(kCTForegroundColorAttributeName as String): eff,
    ]
    if letterSpacing != 0 { attrs[NSAttributedString.Key(kCTKernAttributeName as String)] = letterSpacing }
    let line = CTLineCreateWithAttributedString(NSAttributedString(string: text, attributes: attrs))
    var a: CGFloat = 0, d: CGFloat = 0, l: CGFloat = 0
    let w = CGFloat(CTLineGetTypographicBounds(line, &a, &d, &l))
    let dx = align == .center ? x - w / 2 : (align == .right ? x - w : x)
    ctx.saveGState()
    ctx.textMatrix = CGAffineTransform(scaleX: 1, y: -1)
    ctx.textPosition = CGPoint(x: dx, y: y + a)
    CTLineDraw(line, ctx)
    ctx.restoreGState()
}

func fillRoundRect(_ ctx: CGContext, _ rect: CGRect, radius: CGFloat, fill: CGColor? = nil, stroke: CGColor? = nil, lineWidth: CGFloat = 1.5, alpha: CGFloat = 1.0) {
    if alpha <= 0.005 { return }
    ctx.saveGState()
    ctx.setAlpha(alpha)
    let path = CGPath(roundedRect: rect, cornerWidth: radius, cornerHeight: radius, transform: nil)
    if let f = fill { ctx.addPath(path); ctx.setFillColor(f); ctx.fillPath() }
    if let s = stroke { ctx.addPath(path); ctx.setStrokeColor(s); ctx.setLineWidth(lineWidth); ctx.strokePath() }
    ctx.restoreGState()
}

func drawLine(_ ctx: CGContext, _ p1: CGPoint, _ p2: CGPoint, color: CGColor, width: CGFloat = 1.5, alpha: CGFloat = 1.0) {
    if alpha <= 0.005 { return }
    ctx.saveGState()
    ctx.setAlpha(alpha); ctx.setStrokeColor(color); ctx.setLineWidth(width); ctx.setLineCap(.round)
    ctx.move(to: p1); ctx.addLine(to: p2); ctx.strokePath()
    ctx.restoreGState()
}

func strokeCircle(_ ctx: CGContext, cx: CGFloat, cy: CGFloat, r: CGFloat, color: CGColor, width: CGFloat = 2.0, startAngle: CGFloat = 0, endAngle: CGFloat = .pi * 2, alpha: CGFloat = 1.0) {
    if alpha <= 0.005 { return }
    ctx.saveGState()
    ctx.setAlpha(alpha); ctx.setStrokeColor(color); ctx.setLineWidth(width); ctx.setLineCap(.round)
    ctx.addArc(center: CGPoint(x: cx, y: cy), radius: r, startAngle: startAngle, endAngle: endAngle, clockwise: false)
    ctx.strokePath()
    ctx.restoreGState()
}

func drawMonogramR(_ ctx: CGContext, cx: CGFloat, cy: CGFloat, height: CGFloat, ink: CGColor, accent: CGColor, alpha: CGFloat = 1.0, dotScale: CGFloat = 1.0) {
    if alpha <= 0.005 { return }
    ctx.saveGState()
    ctx.setAlpha(alpha)
    let u = height / 26.0
    let ox = cx - 16.0 * u, oy = cy - 13.0 * u
    func pt(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: ox + x * u, y: oy + y * u) }
    func rc(_ x1: CGFloat, _ y1: CGFloat, _ x2: CGFloat, _ y2: CGFloat) -> CGRect { CGRect(x: ox + x1 * u, y: oy + y1 * u, width: (x2 - x1) * u, height: (y2 - y1) * u) }
    ctx.setFillColor(ink)
    ctx.fill(rc(0, 0, 6.2, 26))
    ctx.fill(rc(5.8, 0, 15.2, 5.2))
    ctx.fill(rc(5.8, 10.6, 15.2, 15.8))
    let bc = pt(15.2, 7.9)
    ctx.beginPath(); ctx.move(to: bc); ctx.addArc(center: bc, radius: 7.9 * u, startAngle: -.pi / 2, endAngle: .pi / 2, clockwise: false); ctx.closePath(); ctx.fillPath()
    ctx.beginPath(); ctx.move(to: pt(10.8, 15.0)); ctx.addLine(to: pt(17.4, 13.4)); ctx.addLine(to: pt(25.4, 26.0)); ctx.addLine(to: pt(18.2, 26.0)); ctx.closePath(); ctx.fillPath()
    ctx.setFillColor(cBg)
    ctx.fill(rc(6.2, 5.2, 15.4, 10.6))
    ctx.beginPath(); ctx.move(to: bc); ctx.addArc(center: bc, radius: 2.7 * u, startAngle: -.pi / 2, endAngle: .pi / 2, clockwise: false); ctx.closePath(); ctx.fillPath()
    let dc = pt(29.2, 22.8), dr = 3.25 * u * dotScale
    ctx.setFillColor(accent)
    ctx.fillEllipse(in: CGRect(x: dc.x - dr, y: dc.y - dr, width: dr * 2, height: dr * 2))
    ctx.restoreGState()
}

// MARK: - Short, Simple Synced Captions
// PLACE vo1: 0.280s -> 3.815s
// PLACE vo2: 4.365s -> 13.299s
// PLACE vo3: 13.849s -> 19.260s
// PLACE vo4: 19.810s -> 24.209s
let captions: [(Double, Double, String)] = [
    (0.20, 1.90, "Waiting on a late invoice?"),
    (1.90, 3.92, "Skip the awkward texts."),
    (4.28, 7.20, "Add a simple 1.5% late fee."),
    (7.20, 10.65, "On $3,500 · 30 days = +$52.50"),
    (10.65, 13.40, "60 days late = +$105.00"),
    (13.78, 16.50, "Pick Gentle, Firm, or Final."),
    (16.50, 19.40, "Copy the email in one click."),
    (19.72, 22.30, "Free tool on RateForge."),
    (22.30, 24.85, "No login needed · Link in bio."),
]

func drawCaption(_ ctx: CGContext, t: Double) {
    for (s, e, txt) in captions {
        if t >= s && t <= e {
            let a = min(easeOutCubic(prog(t, s, s + 0.14)), easeOutCubic(1.0 - prog(t, e - 0.14, e)))
            let w = measureWidth(txt, font: fSans30B) + 56
            let bx = 540 - w / 2, by: CGFloat = 1580
            fillRoundRect(ctx, CGRect(x: bx, y: by, width: w, height: 66), radius: 14, fill: hex("#151512", alpha: 0.94), stroke: cRuleHi, lineWidth: 1.5, alpha: CGFloat(a))
            drawText(ctx, txt, x: 540, y: by + 17, font: fSans30B, color: cInk, align: .center, alpha: CGFloat(a))
            break
        }
    }
}

func drawChrome(_ ctx: CGContext, t: Double, sceneIdx: Int) {
    ctx.setFillColor(cBg)
    ctx.fill(CGRect(x: 0, y: 0, width: W, height: H))

    // Subtle moving dot grid
    let spacing: CGFloat = 48
    let yShift = CGFloat((t * 4.5).truncatingRemainder(dividingBy: Double(spacing)))
    ctx.setFillColor(cDot)
    var y = -spacing + yShift
    while y < CGFloat(H) + spacing {
        var x: CGFloat = 30
        while x < CGFloat(W) {
            ctx.fillEllipse(in: CGRect(x: x - 1.3, y: y - 1.3, width: 2.6, height: 2.6))
            x += spacing
        }
        y += spacing
    }

    let pad: CGFloat = 46, topY: CGFloat = 110, botY: CGFloat = CGFloat(H) - 110, rightX: CGFloat = CGFloat(W) - pad
    let frameP = CGFloat(easeOutCubic(prog(t, 0.0, 0.40)))
    if frameP > 0.01 {
        let midX = CGFloat(W) / 2, hw = (rightX - pad) / 2 * frameP
        drawLine(ctx, CGPoint(x: midX - hw, y: topY), CGPoint(x: midX + hw, y: topY), color: cRule, width: 2)
        drawLine(ctx, CGPoint(x: midX - hw, y: botY), CGPoint(x: midX + hw, y: botY), color: cRule, width: 2)
        let midY = CGFloat(H) / 2, hh = (botY - topY) / 2 * frameP
        drawLine(ctx, CGPoint(x: pad, y: midY - hh), CGPoint(x: pad, y: midY + hh), color: cRule, width: 2)
        drawLine(ctx, CGPoint(x: rightX, y: midY - hh), CGPoint(x: rightX, y: midY + hh), color: cRule, width: 2)
    }

    let ha = CGFloat(easeOutCubic(prog(t, 0.08, 0.36)))
    let headY: CGFloat = 148
    if sceneIdx < 4 {
        fillRoundRect(ctx, CGRect(x: 82, y: headY, width: 48, height: 48), radius: 10, fill: cInk, alpha: ha)
        drawText(ctx, "R.", x: 106, y: headY + 10, font: fMono24, color: cBg, align: .center, alpha: ha)
        drawText(ctx, "RateForge", x: 146, y: headY + 9, font: fSans30, color: cInk, alpha: ha)
    }

    // Subtle live audio indicator bars
    let pulse = 0.5 + 0.5 * sin(t * 8.5)
    for bi in 0..<3 {
        let bh: CGFloat = 8 + CGFloat(pulse * (bi == 1 ? 14 : 7) + (bi == 1 ? 4 : 2))
        fillRoundRect(ctx, CGRect(x: 820 + CGFloat(bi * 10), y: headY + 24 - bh / 2, width: 5, height: bh), radius: 2.5, fill: cAmber, alpha: ha * 0.85)
    }
    drawText(ctx, String(format: "0%d / 04", sceneIdx), x: rightX - 36, y: headY + 13, font: fMono22, color: cDim, align: .right, alpha: ha, letterSpacing: 1.5)
    drawLine(ctx, CGPoint(x: pad, y: 222), CGPoint(x: rightX, y: 222), color: cRule, width: 1.5, alpha: ha)

    // Bottom progress rail
    drawLine(ctx, CGPoint(x: pad, y: botY - 82), CGPoint(x: rightX, y: botY - 82), color: cRule, width: 1.5, alpha: ha)
    drawLine(ctx, CGPoint(x: pad, y: botY - 82), CGPoint(x: pad + (rightX - pad) * CGFloat(clamp(t / DURATION)), y: botY - 82), color: sceneIdx >= 3 ? cGreen : cAmber, width: 3.0, alpha: ha)
    drawText(ctx, "rateforge-theta.vercel.app", x: 82, y: botY - 56, font: fMono22, color: cMuted, alpha: ha)
    drawText(ctx, sceneIdx == 4 ? "LINK IN BIO  →" : "LATE FEE TOOL", x: rightX - 36, y: botY - 56, font: fMono22, color: sceneIdx == 4 ? cGreen : cDim, align: .right, alpha: ha)
}

// MARK: - Scene 1: Simple Hook (0.00 – 4.10s)
func drawScene1(_ ctx: CGContext, t: Double) {
    let sa = sceneWindow(t, 0.0, 4.12, fi: 0.16, fo: 0.25)
    if sa <= 0.01 { return }

    let eP = easeOutCubic(prog(t, 0.10, 0.45))
    fillRoundRect(ctx, CGRect(x: 84, y: 368, width: 34, height: 6), radius: 2, fill: cAmber, alpha: CGFloat(eP * sa))
    drawText(ctx, "LATE INVOICE?", x: 132, y: 358, font: fMono24, color: cAmber, alpha: CGFloat(eP * sa), letterSpacing: 2.2)

    let l1 = easeOutQuart(prog(t, 0.20, 0.72))
    let l2 = easeOutQuart(prog(t, 0.34, 0.86))
    drawText(ctx, "Client didn't", x: 84, y: 425 + CGFloat((1 - l1) * 32), font: fSerif, color: cInk, alpha: CGFloat(l1 * sa))
    drawText(ctx, "pay on time?", x: 84, y: 530 + CGFloat((1 - l2) * 32), font: fSerifIt, color: cAmber, alpha: CGFloat(l2 * sa))

    // One super clean, big invoice card
    let cP = easeOutQuart(prog(t, 0.65, 1.25))
    let cy: CGFloat = 760 + CGFloat((1 - cP) * 44)
    fillRoundRect(ctx, CGRect(x: 84, y: cy, width: 912, height: 390), radius: 26, fill: cCard, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(cP * sa))
    fillRoundRect(ctx, CGRect(x: 84, y: cy, width: 912, height: 7), radius: 3, fill: cRed, alpha: CGFloat(cP * sa))

    drawText(ctx, "INVOICE  ·  INV-014", x: 136, y: cy + 56, font: fMono24, color: cDim, alpha: CGFloat(cP * sa), letterSpacing: 1.5)

    // Red overdue badge pops in
    let bP = easeOutBack(prog(t, 1.15, 1.60))
    if bP > 0.01 {
        fillRoundRect(ctx, CGRect(x: 706, y: cy + 44, width: 238, height: 48), radius: 10, fill: cRedBg, stroke: cRed, lineWidth: 2, alpha: CGFloat(clamp(bP) * sa))
        drawText(ctx, "30 DAYS LATE", x: 825, y: cy + 56, font: fMono20, color: cRed, align: .center, alpha: CGFloat(clamp(bP) * sa), letterSpacing: 1.0)
    }

    drawText(ctx, "$3,500", x: 136, y: cy + 132, font: fMono96, color: cInk, alpha: CGFloat(cP * sa))
    drawLine(ctx, CGPoint(x: 136, y: cy + 278), CGPoint(x: 944, y: cy + 278), color: cRule, width: 1.5, alpha: CGFloat(cP * sa))
    drawText(ctx, "Skip awkward texts. Use a clear rule.", x: 136, y: cy + 312, font: fSans34, color: cMuted, alpha: CGFloat(cP * sa))

    // Simple calm bottom hint
    let hP = easeOutCubic(prog(t, 2.0, 2.5))
    drawText(ctx, "1.5% / MONTH  ·  3 READY EMAILS", x: 540, y: 1235, font: fMono22, color: cDim, align: .center, alpha: CGFloat(hP * sa), letterSpacing: 1.8)
}

// MARK: - Scene 2: Dead-Simple Fee Math (4.10 – 13.55s)
func drawScene2(_ ctx: CGContext, t: Double) {
    let sa = sceneWindow(t, 4.06, 13.60, fi: 0.25, fo: 0.25)
    if sa <= 0.01 { return }

    let eP = easeOutCubic(prog(t, 4.22, 4.60))
    fillRoundRect(ctx, CGRect(x: 84, y: 318, width: 34, height: 6), radius: 2, fill: cAmber, alpha: CGFloat(eP * sa))
    drawText(ctx, "SIMPLE LATE FEE", x: 132, y: 308, font: fMono24, color: cAmber, alpha: CGFloat(eP * sa), letterSpacing: 2.2)

    let l1 = easeOutQuart(prog(t, 4.30, 4.80))
    let l2 = easeOutQuart(prog(t, 4.44, 4.94))
    drawText(ctx, "Add a fair", x: 84, y: 372 + CGFloat((1 - l1) * 28), font: fSerif, color: cInk, alpha: CGFloat(l1 * sa))
    drawText(ctx, "late fee.", x: 84, y: 472 + CGFloat((1 - l2) * 28), font: fSerifIt, color: cAmber, alpha: CGFloat(l2 * sa))

    // Super clean 30-day vs 60-day pill switcher
    // Switches right when vo2 says "Sixty days adds one hundred five" (~10.55s)
    let is60 = easeInOutCubic(prog(t, 10.45, 10.85))
    let swY: CGFloat = 620
    let swP = easeOutCubic(prog(t, 4.65, 5.15))
    fillRoundRect(ctx, CGRect(x: 84, y: swY, width: 912, height: 78), radius: 18, fill: cCard, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(swP * sa))
    let pillX: CGFloat = 92 + CGFloat(is60) * 448
    fillRoundRect(ctx, CGRect(x: pillX, y: swY + 8, width: 448, height: 62), radius: 13, fill: cAmberBg, stroke: cAmber, lineWidth: 2, alpha: CGFloat(swP * sa))
    drawText(ctx, "30 DAYS LATE", x: 316, y: swY + 26, font: fMono24, color: is60 < 0.5 ? cAmber : cDim, align: .center, alpha: CGFloat(swP * sa), letterSpacing: 1.5)
    drawText(ctx, "60 DAYS LATE", x: 764, y: swY + 26, font: fMono24, color: is60 >= 0.5 ? cAmber : cDim, align: .center, alpha: CGFloat(swP * sa), letterSpacing: 1.5)

    // Smooth number values (exact LateFeePage.tsx formula: amt * (0.015/30) * days)
    let feeVal = 52.50 + 52.50 * is60
    let totVal = 3500.0 + feeVal
    let nf = NumberFormatter()
    nf.numberStyle = .decimal
    nf.groupingSeparator = ","
    nf.minimumFractionDigits = 2
    nf.maximumFractionDigits = 2
    let feeStr = "+" + "$" + (nf.string(from: NSNumber(value: feeVal)) ?? String(format: "%.2f", feeVal))
    let totStr = "$" + (nf.string(from: NSNumber(value: totVal)) ?? String(format: "%.2f", totVal))

    // Row 1: Original bill
    let r1 = easeOutQuart(prog(t, 5.05, 5.55))
    var ry: CGFloat = 742
    fillRoundRect(ctx, CGRect(x: 84, y: ry + CGFloat((1 - r1) * 28), width: 912, height: 188), radius: 22, fill: cCard, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(r1 * sa))
    drawText(ctx, "ORIGINAL BILL", x: 132, y: ry + 42 + CGFloat((1 - r1) * 28), font: fMono22, color: cMuted, alpha: CGFloat(r1 * sa), letterSpacing: 1.8)
    drawText(ctx, "$3,500", x: 132, y: ry + 90 + CGFloat((1 - r1) * 28), font: fMono64, color: cInk, alpha: CGFloat(r1 * sa))
    drawText(ctx, "Unpaid invoice", x: 948, y: ry + 112 + CGFloat((1 - r1) * 28), font: fSans28, color: cDim, align: .right, alpha: CGFloat(r1 * sa))

    // Row 2: Late fee (1.5% / month)
    let r2 = easeOutBack(prog(t, 6.20, 6.72))
    ry += 222
    let r2Pop = CGFloat(clamp(r2))
    fillRoundRect(ctx, CGRect(x: 84, y: ry + CGFloat((1 - r2Pop) * 28), width: 912, height: 196), radius: 22, fill: cAmberBg, stroke: cAmber, lineWidth: 3, alpha: CGFloat(r2Pop * sa))
    fillRoundRect(ctx, CGRect(x: 84, y: ry + 30 + CGFloat((1 - r2Pop) * 28), width: 7, height: 136), radius: 3.5, fill: cAmber, alpha: CGFloat(r2Pop * sa))
    drawText(ctx, "LATE FEE  ·  1.5% / MONTH", x: 132, y: ry + 40 + CGFloat((1 - r2Pop) * 28), font: fMono22, color: cAmber, alpha: CGFloat(r2Pop * sa), letterSpacing: 1.8)
    drawText(ctx, feeStr, x: 132, y: ry + 90 + CGFloat((1 - r2Pop) * 28), font: fMono64, color: cInk, alpha: CGFloat(r2Pop * sa))
    drawText(ctx, is60 < 0.5 ? "1 month late" : "2 months late", x: 948, y: ry + 114 + CGFloat((1 - r2Pop) * 28), font: fSans28, color: cAmber, align: .right, alpha: CGFloat(r2Pop * sa))

    // Row 3: New total
    let r3 = easeOutQuart(prog(t, 7.65, 8.20))
    ry += 230
    fillRoundRect(ctx, CGRect(x: 84, y: ry + CGFloat((1 - r3) * 28), width: 912, height: 188), radius: 22, fill: cEmBg, stroke: cGreen, lineWidth: 2.5, alpha: CGFloat(r3 * sa))
    drawText(ctx, "NEW TOTAL DUE", x: 132, y: ry + 42 + CGFloat((1 - r3) * 28), font: fMono22, color: cGreen, alpha: CGFloat(r3 * sa), letterSpacing: 1.8)
    drawText(ctx, totStr, x: 132, y: ry + 90 + CGFloat((1 - r3) * 28), font: fMono64, color: cInk, alpha: CGFloat(r3 * sa))
    drawText(ctx, "Fair & legal", x: 948, y: ry + 112 + CGFloat((1 - r3) * 28), font: fSans28, color: cGreen, align: .right, alpha: CGFloat(r3 * sa))

    // Easy mental-math hint at bottom
    let mP = easeOutCubic(prog(t, 8.40, 8.95))
    drawText(ctx, "$3,500 × 1.5% = $52.50 each month", x: 540, y: 1456, font: fMono22, color: cMuted, align: .center, alpha: CGFloat(mP * sa))
}

// MARK: - Scene 3: 3 Ready-to-Send Emails (13.55 – 19.55s)
func drawScene3(_ ctx: CGContext, t: Double) {
    let sa = sceneWindow(t, 13.50, 19.60, fi: 0.25, fo: 0.25)
    if sa <= 0.01 { return }

    let eP = easeOutCubic(prog(t, 13.68, 14.05))
    fillRoundRect(ctx, CGRect(x: 84, y: 318, width: 34, height: 6), radius: 2, fill: cGreen, alpha: CGFloat(eP * sa))
    drawText(ctx, "1-CLICK EMAIL", x: 132, y: 308, font: fMono24, color: cGreen, alpha: CGFloat(eP * sa), letterSpacing: 2.2)

    let l1 = easeOutQuart(prog(t, 13.78, 14.28))
    let l2 = easeOutQuart(prog(t, 13.92, 14.42))
    drawText(ctx, "Pick your tone.", x: 84, y: 372 + CGFloat((1 - l1) * 28), font: fSerif, color: cInk, alpha: CGFloat(l1 * sa))
    drawText(ctx, "Copy & send.", x: 84, y: 472 + CGFloat((1 - l2) * 28), font: fSerifIt, color: cGreen, alpha: CGFloat(l2 * sa))

    // Active tone synced with vo3 ("gentle, firm, or final")
    let activeIdx = t < 15.65 ? 0 : (t < 17.25 ? 1 : 2)
    let tabLabels = ["GENTLE", "FIRM", "FINAL"]
    let tabColors = [cGreen, cAmber, cRed]
    let tabBgs = [cEmBg, cAmberBg, cRedBg]

    let tabY: CGFloat = 656
    let gap: CGFloat = 20
    let tabW: CGFloat = (912 - gap * 2) / 3
    let tP = easeOutCubic(prog(t, 14.15, 14.65))
    for i in 0..<3 {
        let tx = 84 + CGFloat(i) * (tabW + gap)
        let isAct = i == activeIdx
        fillRoundRect(
            ctx,
            CGRect(x: tx, y: tabY, width: tabW, height: 84),
            radius: 16,
            fill: isAct ? tabBgs[i] : cCard,
            stroke: isAct ? tabColors[i] : cRuleHi,
            lineWidth: isAct ? 3 : 1.5,
            alpha: CGFloat(tP * sa)
        )
        drawText(ctx, tabLabels[i], x: tx + tabW / 2, y: tabY + 28, font: fMono24, color: isAct ? tabColors[i] : cDim, align: .center, alpha: CGFloat(tP * sa), letterSpacing: 1.8)
    }

    // One ultra-clean readable email card (max 3 short lines!)
    let subjects = [
        "Friendly reminder — INV-014",
        "Overdue invoice — 30 days late",
        "FINAL NOTICE — INV-014",
    ]
    let lineAs = [
        "Hi [Name], just bumping invoice #014",
        "Invoice #014 is 30 days past due.",
        "Invoice #014 is overdue with late fee.",
    ]
    let lineBs = [
        "($3,500) to the top of your inbox.",
        "With the 1.5% fee, total is $3,552.50.",
        "Please pay $3,552.50 within 48 hours",
    ]
    let lineCs = [
        "When is payment scheduled? Thanks!",
        "Please confirm the transfer date today.",
        "to avoid pausing any ongoing work.",
    ]
    let actCol = tabColors[activeIdx]

    let cardY: CGFloat = 784
    let cardP = easeOutQuart(prog(t, 14.30, 14.85))
    fillRoundRect(ctx, CGRect(x: 84, y: cardY, width: 912, height: 470), radius: 26, fill: cCard, stroke: actCol, lineWidth: 2.5, alpha: CGFloat(cardP * sa))
    fillRoundRect(ctx, CGRect(x: 84, y: cardY, width: 912, height: 7), radius: 3, fill: actCol, alpha: CGFloat(cardP * sa))

    drawText(ctx, "SUBJECT", x: 136, y: cardY + 52, font: fMono20, color: cDim, alpha: CGFloat(cardP * sa), letterSpacing: 1.6)
    drawText(ctx, subjects[activeIdx], x: 136, y: cardY + 90, font: fSans36B, color: cInk, alpha: CGFloat(cardP * sa))
    drawLine(ctx, CGPoint(x: 136, y: cardY + 162), CGPoint(x: 944, y: cardY + 162), color: cRule, width: 1.5, alpha: CGFloat(cardP * sa))

    drawText(ctx, lineAs[activeIdx], x: 136, y: cardY + 206, font: fSans34, color: cInk, alpha: CGFloat(cardP * sa))
    drawText(ctx, lineBs[activeIdx], x: 136, y: cardY + 266, font: fSans34, color: actCol, alpha: CGFloat(cardP * sa))
    drawText(ctx, lineCs[activeIdx], x: 136, y: cardY + 326, font: fSans34, color: cMuted, alpha: CGFloat(cardP * sa))

    // Copy button lights up "COPIED" right as vo3 says "in one click" (~18.05s)
    let copiedP = easeOutBack(prog(t, 18.00, 18.42))
    let isCopied = copiedP > 0.1
    let btnY: CGFloat = 1308
    fillRoundRect(
        ctx,
        CGRect(x: 220, y: btnY, width: 640, height: 100),
        radius: 20,
        fill: isCopied ? cEmBg : cCardAlt,
        stroke: isCopied ? cGreen : cRuleHi,
        lineWidth: 2.5,
        alpha: CGFloat(cardP * sa)
    )
    drawText(
        ctx,
        isCopied ? "EMAIL COPIED TO CLIPBOARD  ✓" : "COPY EMAIL  ·  1 CLICK",
        x: 540,
        y: btnY + 34,
        font: fMono24,
        color: isCopied ? cGreen : cInk,
        align: .center,
        alpha: CGFloat(cardP * sa),
        letterSpacing: 1.5
    )
}

// MARK: - Scene 4: Simple Clean Outro (19.55 – 25.86s)
func drawScene4(_ ctx: CGContext, t: Double) {
    let sa = sceneWindow(t, 19.50, 25.92, fi: 0.30, fo: 0.08)
    if sa <= 0.01 { return }

    let mcx: CGFloat = 540, mcy: CGFloat = 570
    let rOuter: CGFloat = 162, rInner: CGFloat = 144
    let ringP = easeOutCubic(prog(t, 19.60, 20.30))
    let endA = -.pi / 2 + CGFloat(ringP * .pi * 2)
    strokeCircle(ctx, cx: mcx, cy: mcy, r: rOuter, color: cRuleHi, width: 2.5, startAngle: -.pi / 2, endAngle: endA, alpha: CGFloat(sa))
    strokeCircle(ctx, cx: mcx, cy: mcy, r: rInner, color: cRule, width: 1.5, startAngle: -.pi / 2, endAngle: endA, alpha: CGFloat(sa))

    let lp = easeOutBack(prog(t, 19.70, 20.25))
    let pulse = 1.0 + 0.10 * sin(max(0, t - 20.5) * 4.5)
    drawMonogramR(ctx, cx: mcx, cy: mcy, height: 148 * CGFloat(0.88 + 0.12 * lp), ink: cInk, accent: cGreen, alpha: CGFloat(clamp(lp) * sa), dotScale: CGFloat(pulse))

    let h1 = easeOutQuart(prog(t, 20.00, 20.50))
    let h2 = easeOutQuart(prog(t, 20.16, 20.66))
    drawText(ctx, "RATEFORGE", x: 540, y: 785 + CGFloat((1 - h1) * 16), font: fMono28, color: cMuted, align: .center, alpha: CGFloat(h1 * sa), letterSpacing: 6.0)
    drawText(ctx, "Get paid on time.", x: 540, y: 870 + CGFloat((1 - h1) * 28), font: fSerifLg, color: cInk, align: .center, alpha: CGFloat(h1 * sa))
    drawText(ctx, "Free. No login.", x: 540, y: 985 + CGFloat((1 - h2) * 28), font: fSerifLgIt, color: cGreen, align: .center, alpha: CGFloat(h2 * sa))

    let bp = easeOutBack(prog(t, 20.60, 21.15))
    let bw: CGFloat = 860, bh: CGFloat = 128, bx: CGFloat = 540 - bw / 2, by: CGFloat = 1190
    fillRoundRect(ctx, CGRect(x: bx, y: by, width: bw, height: bh), radius: 22, fill: cInk, alpha: CGFloat(clamp(bp) * sa))
    drawText(ctx, "rateforge-theta.vercel.app", x: 540, y: by + 40, font: fMono38, color: cBg, align: .center, alpha: CGFloat(clamp(bp) * sa))

    for shS in [21.5, 23.7] {
        let sp = prog(t, shS, shS + 0.72)
        if sp > 0 && sp < 1 {
            ctx.saveGState()
            ctx.addPath(CGPath(roundedRect: CGRect(x: bx, y: by, width: bw, height: bh), cornerWidth: 22, cornerHeight: 22, transform: nil))
            ctx.clip()
            let sx = bx - 120 + CGFloat(sp) * (bw + 240)
            ctx.setFillColor(hex("#ffffff", alpha: 0.35))
            ctx.beginPath()
            ctx.move(to: CGPoint(x: sx, y: by)); ctx.addLine(to: CGPoint(x: sx + 70, y: by))
            ctx.addLine(to: CGPoint(x: sx + 20, y: by + bh)); ctx.addLine(to: CGPoint(x: sx - 50, y: by + bh))
            ctx.closePath(); ctx.fillPath()
            ctx.restoreGState()
        }
    }

    let fp = easeOutCubic(prog(t, 21.05, 21.55))
    drawText(ctx, "LATE FEE TOOL  ·  LINK IN BIO  →", x: 540, y: 1380, font: fMono24, color: cGreen, align: .center, alpha: CGFloat(fp * sa), letterSpacing: 1.5)
}

// MARK: - Render & Mux
func renderVideo() throws {
    try? FileManager.default.removeItem(at: tempSilentURL)
    let writer = try AVAssetWriter(outputURL: tempSilentURL, fileType: .mp4)
    let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
        AVVideoCodecKey: AVVideoCodecType.h264,
        AVVideoWidthKey: W,
        AVVideoHeightKey: H,
        AVVideoCompressionPropertiesKey: [
            AVVideoAverageBitRateKey: 4_500_000,
            AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
            AVVideoMaxKeyFrameIntervalKey: 30,
        ],
    ])
    input.expectsMediaDataInRealTime = false
    let adaptor = AVAssetWriterInputPixelBufferAdaptor(
        assetWriterInput: input,
        sourcePixelBufferAttributes: [
            kCVPixelBufferPixelFormatTypeKey as String: Int(kCVPixelFormatType_32ARGB),
            kCVPixelBufferWidthKey as String: W,
            kCVPixelBufferHeightKey as String: H,
        ]
    )
    guard writer.canAdd(input) else { throw NSError(domain: "rf4", code: 1) }
    writer.add(input)
    guard writer.startWriting() else { throw writer.error ?? NSError(domain: "rf4", code: 2) }
    writer.startSession(atSourceTime: .zero)

    let cs = CGColorSpaceCreateDeviceRGB()
    for i in 0..<TOTAL_FRAMES {
        while !input.isReadyForMoreMediaData { Thread.sleep(forTimeInterval: 0.002) }
        var buf: CVPixelBuffer?
        guard CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buf) == kCVReturnSuccess, let pb = buf else {
            throw NSError(domain: "rf4", code: 3)
        }
        CVPixelBufferLockBaseAddress(pb, [])
        if let base = CVPixelBufferGetBaseAddress(pb),
           let ctx = CGContext(data: base, width: W, height: H, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(pb), space: cs, bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue) {
            ctx.translateBy(x: 0, y: CGFloat(H))
            ctx.scaleBy(x: 1, y: -1)
            let t = Double(i) / Double(FPS)
            let idx = t < 4.10 ? 1 : t < 13.55 ? 2 : t < 19.55 ? 3 : 4
            drawChrome(ctx, t: t, sceneIdx: idx)
            drawScene1(ctx, t: t)
            drawScene2(ctx, t: t)
            drawScene3(ctx, t: t)
            drawScene4(ctx, t: t)
            drawCaption(ctx, t: t)
        }
        CVPixelBufferUnlockBaseAddress(pb, [])
        if !adaptor.append(pb, withPresentationTime: CMTime(value: Int64(i), timescale: FPS)) {
            throw writer.error ?? NSError(domain: "rf4", code: 4)
        }
    }
    input.markAsFinished()
    let sem = DispatchSemaphore(value: 0)
    writer.finishWriting { sem.signal() }
    sem.wait()
    if writer.status != .completed { throw writer.error ?? NSError(domain: "rf4", code: 5) }
}

func muxFinal() throws {
    try? FileManager.default.removeItem(at: outVideoURL)
    let comp = AVMutableComposition()
    let vAsset = AVURLAsset(url: tempSilentURL)
    let aAsset = AVURLAsset(url: masterAudioURL)
    let vDur = vAsset.duration
    guard let vt = vAsset.tracks(withMediaType: .video).first,
          let cvt = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid) else {
        throw NSError(domain: "rf4", code: 10)
    }
    try cvt.insertTimeRange(CMTimeRange(start: .zero, duration: vDur), of: vt, at: .zero)
    if let at = aAsset.tracks(withMediaType: .audio).first,
       let cat = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid) {
        try cat.insertTimeRange(CMTimeRange(start: .zero, duration: CMTimeMinimum(vDur, aAsset.duration)), of: at, at: .zero)
    }
    guard let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetHighestQuality) else {
        throw NSError(domain: "rf4", code: 11)
    }
    ex.outputURL = outVideoURL
    ex.outputFileType = .mp4
    ex.shouldOptimizeForNetworkUse = true
    let sem = DispatchSemaphore(value: 0)
    ex.exportAsynchronously { sem.signal() }
    sem.wait()
    if ex.status != .completed { throw ex.error ?? NSError(domain: "rf4", code: 12) }
    try? FileManager.default.removeItem(at: tempSilentURL)
}

print("1/2 Rendering \(TOTAL_FRAMES) frames (\(W)x\(H) @ \(FPS)fps, \(DURATION)s)...")
let t0 = Date()
try renderVideo()
print(String(format: "    Frames rendered in %.1fs", Date().timeIntervalSince(t0)))
print("2/2 Muxing H.264 + Voiceover/Ambient AAC...")
try muxFinal()
let sz = Double(((try FileManager.default.attributesOfItem(atPath: outVideoURL.path))[.size] as? Int64) ?? 0) / (1024 * 1024)
print(String(format: "DONE -> %@ (%.2f MB)", outVideoURL.path, sz))
