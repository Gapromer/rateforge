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
let DURATION: Double = 32.71
let TOTAL_FRAMES = Int(DURATION * Double(FPS))

let projectRoot = CommandLine.arguments.count > 1
    ? URL(fileURLWithPath: CommandLine.arguments[1])
    : URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let masterAudioURL = CommandLine.arguments.count > 2
    ? URL(fileURLWithPath: CommandLine.arguments[2])
    : URL(fileURLWithPath: "/tmp/rf_vo3/master.wav")

let outDir = projectRoot.appendingPathComponent("marketing/instagram")
try? FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)
let outVideoURL = outDir.appendingPathComponent("rateforge-scopecreep-reel.mp4")
let tempSilentURL = FileManager.default.temporaryDirectory.appendingPathComponent("rf3_silent_\(UUID().uuidString).mp4")

// MARK: - Palette (Swiss Ledger Dark)
func hex(_ s: String, alpha: CGFloat = 1.0) -> CGColor {
    var clean = s.trimmingCharacters(in: .whitespacesAndNewlines)
    if clean.hasPrefix("#") { clean.removeFirst() }
    var v: UInt64 = 0
    Scanner(string: clean).scanHexInt64(&v)
    return CGColor(
        colorSpace: CGColorSpaceCreateDeviceRGB(),
        components: [CGFloat((v >> 16) & 0xFF) / 255.0, CGFloat((v >> 8) & 0xFF) / 255.0, CGFloat(v & 0xFF) / 255.0, alpha]
    )!
}

let cBg      = hex("#0e0e0c")
let cCard    = hex("#151512")
let cCardAlt = hex("#1c1c18")
let cEmBg    = hex("#0f261d")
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
func lerp(_ a: Double, _ b: Double, _ t: Double) -> Double { a + (b - a) * t }
func fmtInt(_ v: Int) -> String {
    let f = NumberFormatter(); f.numberStyle = .decimal; f.groupingSeparator = ","
    return f.string(from: NSNumber(value: v)) ?? "\(v)"
}

// MARK: - Fonts
func ctfont(_ name: String, size: CGFloat) -> CTFont { CTFontCreateWithName(name as CFString, size, nil) }

let fSerif     = ctfont("Georgia", size: 82)
let fSerifIt   = ctfont("Georgia-Italic", size: 82)
let fSerifLg   = ctfont("Georgia", size: 92)
let fSerifLgIt = ctfont("Georgia-Italic", size: 92)
let fMono20    = ctfont("Menlo-Bold", size: 20)
let fMono22    = ctfont("Menlo-Bold", size: 22)
let fMono24    = ctfont("Menlo-Bold", size: 24)
let fMono28    = ctfont("Menlo-Bold", size: 28)
let fMono32    = ctfont("Menlo-Bold", size: 32)
let fMono38    = ctfont("Menlo-Bold", size: 38)
let fMono52    = ctfont("Menlo-Bold", size: 52)
let fMono92    = ctfont("Menlo-Bold", size: 92)
let fSans26    = ctfont("HelveticaNeue", size: 26)
let fSans28    = ctfont("HelveticaNeue", size: 28)
let fSans30    = ctfont("HelveticaNeue-Medium", size: 30)
let fSans30B   = ctfont("HelveticaNeue-Bold", size: 30)
let fSans34    = ctfont("HelveticaNeue", size: 34)
let fSans38B   = ctfont("HelveticaNeue-Bold", size: 38)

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

// Synced live captions
let captions: [(Double, Double, String)] = [
    (0.18, 2.55, "\"Can you add one quick change?\""),
    (2.55, 5.75, "That single line costs freelancers thousands."),
    (6.00, 9.25, "$6,000 project · 48 quoted hours."),
    (9.25, 11.70, "Your target rate: $125 / hour."),
    (11.94, 14.90, "Add 18 unpaid hours of quick tweaks."),
    (14.90, 17.50, "Your real rate drops to $91 / hour."),
    (17.50, 19.90, "That's a 27% pay cut."),
    (20.15, 22.35, "Across 10 projects a year..."),
    (22.35, 24.95, "You just gave away $22,500 for free."),
    (25.18, 28.15, "Send a polite change-order email instead."),
    (28.15, 31.85, "Free calculator at RateForge · Link in bio."),
]

func drawCaption(_ ctx: CGContext, t: Double) {
    for (s, e, txt) in captions {
        if t >= s && t <= e {
            let a = min(easeOutCubic(prog(t, s, s + 0.15)), easeOutCubic(1.0 - prog(t, e - 0.15, e)))
            let w = measureWidth(txt, font: fSans30B) + 54
            let bx = 540 - w / 2, by: CGFloat = 1580
            fillRoundRect(ctx, CGRect(x: bx, y: by, width: w, height: 64), radius: 14, fill: hex("#151512", alpha: 0.94), stroke: cRuleHi, lineWidth: 1.5, alpha: CGFloat(a))
            drawText(ctx, txt, x: 540, y: by + 16, font: fSans30B, color: cInk, align: .center, alpha: CGFloat(a))
            break
        }
    }
}

func sceneWindow(_ t: Double, _ s: Double, _ e: Double, fi: Double = 0.25, fo: Double = 0.25) -> Double {
    min(easeOutCubic(prog(t, s, s + fi)), easeOutCubic(1.0 - prog(t, e - fo, e)))
}

func drawChrome(_ ctx: CGContext, t: Double, sceneIdx: Int) {
    ctx.setFillColor(cBg)
    ctx.fill(CGRect(x: 0, y: 0, width: W, height: H))

    let spacing: CGFloat = 48
    let yShift = CGFloat((t * 5.0).truncatingRemainder(dividingBy: Double(spacing)))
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
    let frameP = CGFloat(easeOutCubic(prog(t, 0.0, 0.45)))
    if frameP > 0.01 {
        let midX = CGFloat(W) / 2, hw = (rightX - pad) / 2 * frameP
        drawLine(ctx, CGPoint(x: midX - hw, y: topY), CGPoint(x: midX + hw, y: topY), color: cRule, width: 2)
        drawLine(ctx, CGPoint(x: midX - hw, y: botY), CGPoint(x: midX + hw, y: botY), color: cRule, width: 2)
        let midY = CGFloat(H) / 2, hh = (botY - topY) / 2 * frameP
        drawLine(ctx, CGPoint(x: pad, y: midY - hh), CGPoint(x: pad, y: midY + hh), color: cRule, width: 2)
        drawLine(ctx, CGPoint(x: rightX, y: midY - hh), CGPoint(x: rightX, y: midY + hh), color: cRule, width: 2)
    }

    let ha = CGFloat(easeOutCubic(prog(t, 0.08, 0.40)))
    let headY: CGFloat = 148
    if sceneIdx < 5 {
        fillRoundRect(ctx, CGRect(x: 82, y: headY, width: 48, height: 48), radius: 10, fill: cInk, alpha: ha)
        drawText(ctx, "R.", x: 106, y: headY + 10, font: fMono24, color: cBg, align: .center, alpha: ha)
        drawText(ctx, "RateForge", x: 146, y: headY + 9, font: fSans30, color: cInk, alpha: ha)
    }
    let pulse = 0.5 + 0.5 * sin(t * 9.0)
    for bi in 0..<3 {
        let bh: CGFloat = 8 + CGFloat(pulse * (bi == 1 ? 14 : 7) + (bi == 1 ? 4 : 2))
        fillRoundRect(ctx, CGRect(x: 820 + CGFloat(bi * 10), y: headY + 24 - bh / 2, width: 5, height: bh), radius: 2.5, fill: cGreen, alpha: ha * 0.85)
    }
    drawText(ctx, String(format: "0%d / 05", sceneIdx), x: rightX - 36, y: headY + 13, font: fMono22, color: cDim, align: .right, alpha: ha, letterSpacing: 1.5)
    drawLine(ctx, CGPoint(x: pad, y: 222), CGPoint(x: rightX, y: 222), color: cRule, width: 1.5, alpha: ha)

    drawLine(ctx, CGPoint(x: pad, y: botY - 82), CGPoint(x: rightX, y: botY - 82), color: cRule, width: 1.5, alpha: ha)
    drawLine(ctx, CGPoint(x: pad, y: botY - 82), CGPoint(x: pad + (rightX - pad) * CGFloat(clamp(t / DURATION)), y: botY - 82), color: sceneIdx == 3 || sceneIdx == 4 ? cRed : cGreen, width: 3.0, alpha: ha)
    drawText(ctx, "rateforge-theta.vercel.app", x: 82, y: botY - 56, font: fMono22, color: cMuted, alpha: ha)
    drawText(ctx, sceneIdx == 5 ? "LINK IN BIO  →" : "SCOPE CREEP MATH", x: rightX - 36, y: botY - 56, font: fMono22, color: sceneIdx == 5 ? cGreen : cDim, align: .right, alpha: ha)
}

// MARK: - Scene 1: Client Message Hook (0.0 – 5.88s)
func drawScene1(_ ctx: CGContext, t: Double) {
    let sa = sceneWindow(t, 0.0, 5.90, fi: 0.16, fo: 0.25)
    if sa <= 0.01 { return }

    let ep = easeOutCubic(prog(t, 0.12, 0.45))
    drawText(ctx, "FREELANCE PROFIT LEAK", x: 84, y: 365 + CGFloat((1 - ep) * 18), font: fMono24, color: cRed, alpha: CGFloat(ep * sa), letterSpacing: 2.2)

    // Client chat bubble popping in
    let bp = easeOutBack(prog(t, 0.25, 0.72))
    let by: CGFloat = 460 + CGFloat((1 - clamp(bp)) * 36)
    fillRoundRect(ctx, CGRect(x: 84, y: by, width: 912, height: 290), radius: 28, fill: cCardAlt, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(clamp(bp) * sa))
    drawText(ctx, "CLIENT  ·  JUST NOW", x: 132, y: by + 40, font: fMono20, color: cDim, alpha: CGFloat(clamp(bp) * sa), letterSpacing: 1.4)
    drawText(ctx, "\"Hey, can you just add", x: 132, y: by + 98, font: fSerif, color: cInk, alpha: CGFloat(clamp(bp) * sa))
    drawText(ctx, "one quick change?\"", x: 132, y: by + 184, font: fSerifIt, color: cAmber, alpha: CGFloat(clamp(bp) * sa))

    // Warning reveal synced to vo1 sentence 2 (~2.55s)
    let wp = easeOutQuart(prog(t, 2.50, 3.05))
    drawLine(ctx, CGPoint(x: 84, y: 840), CGPoint(x: 84 + CGFloat(912 * wp), y: 840), color: cRed, width: 3, alpha: CGFloat(sa))
    drawText(ctx, "That one sentence", x: 84, y: 900 + CGFloat((1 - wp) * 30), font: fSerifLg, color: cInk, alpha: CGFloat(wp * sa))
    drawText(ctx, "silently eats thousands", x: 84, y: 1008 + CGFloat((1 - wp) * 30), font: fSerifLgIt, color: cRed, alpha: CGFloat(wp * sa))
    drawText(ctx, "out of your year.", x: 84, y: 1116 + CGFloat((1 - wp) * 30), font: fSerifLg, color: cInk, alpha: CGFloat(wp * sa))

    let tp = easeOutBack(prog(t, 3.25, 3.70))
    if tp > 0.01 {
        fillRoundRect(ctx, CGRect(x: 84, y: 1295, width: 410, height: 74), radius: 14, fill: cRedBg, stroke: cRed, lineWidth: 2, alpha: CGFloat(clamp(tp) * sa))
        drawText(ctx, "THE REAL MATH  →", x: 289, y: 1318, font: fMono24, color: cRed, align: .center, alpha: CGFloat(clamp(tp) * sa), letterSpacing: 1.5)
    }
}

// MARK: - Scene 2: Original Quote (5.88 – 11.82s)
func drawScene2(_ ctx: CGContext, t: Double) {
    let sa = sceneWindow(t, 5.82, 11.85, fi: 0.26, fo: 0.26)
    if sa <= 0.01 { return }

    let ep = easeOutCubic(prog(t, 5.95, 6.32))
    drawText(ctx, "THE ORIGINAL DEAL", x: 84, y: 335 + CGFloat((1 - ep) * 18), font: fMono24, color: cGreen, alpha: CGFloat(ep * sa), letterSpacing: 2.2)

    let l1 = easeOutQuart(prog(t, 6.08, 6.55))
    let l2 = easeOutQuart(prog(t, 6.22, 6.72))
    drawText(ctx, "Signed & scoped", x: 84, y: 405 + CGFloat((1 - l1) * 32), font: fSerif, color: cInk, alpha: CGFloat(l1 * sa))
    drawText(ctx, "on day one.", x: 84, y: 505 + CGFloat((1 - l2) * 32), font: fSerifIt, color: cGreen, alpha: CGFloat(l2 * sa))

    let cp = easeOutQuart(prog(t, 6.55, 7.15))
    fillRoundRect(ctx, CGRect(x: 84, y: 690, width: 912, height: 220), radius: 22, fill: cCard, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(cp * sa))
    drawText(ctx, "PROJECT FEE", x: 132, y: 730, font: fMono22, color: cDim, alpha: CGFloat(cp * sa), letterSpacing: 1.4)
    drawText(ctx, "$6,000", x: 132, y: 778, font: fMono52, color: cInk, alpha: CGFloat(cp * sa))
    drawLine(ctx, CGPoint(x: 540, y: 730), CGPoint(x: 540, y: 870), color: cRule, width: 2, alpha: CGFloat(cp * sa))
    drawText(ctx, "QUOTED EFFORT", x: 588, y: 730, font: fMono22, color: cDim, alpha: CGFloat(cp * sa), letterSpacing: 1.4)
    drawText(ctx, "48 hrs", x: 588, y: 778, font: fMono52, color: cAmber, alpha: CGFloat(cp * sa))

    // Hero target rate pops in on "one-twenty-five an hour" (~9.1s)
    let rp = easeOutBack(prog(t, 8.85, 9.40))
    if rp > 0.01 {
        fillRoundRect(ctx, CGRect(x: 84, y: 975, width: 912, height: 280), radius: 24, fill: cEmBg, stroke: cGreen, lineWidth: 3, alpha: CGFloat(clamp(rp) * sa))
        drawText(ctx, "TARGET EFFECTIVE RATE", x: 132, y: 1020, font: fMono22, color: cGreen, alpha: CGFloat(clamp(rp) * sa), letterSpacing: 1.6)
        let rs = "$125"
        let rw = measureWidth(rs, font: fMono92)
        drawText(ctx, rs, x: 132, y: 1085, font: fMono92, color: cInk, alpha: CGFloat(clamp(rp) * sa))
        drawText(ctx, "/ hour", x: 132 + rw + 22, y: 1126, font: fSans34, color: cMuted, alpha: CGFloat(clamp(rp) * sa))
        drawText(ctx, "HEALTHY MARGIN", x: 952, y: 1125, font: fMono22, color: cGreen, align: .right, alpha: CGFloat(clamp(rp) * sa), letterSpacing: 1.4)
    }
}

// MARK: - Scene 3: Unpaid Hours Collapse (11.82 – 20.02s)
func drawScene3(_ ctx: CGContext, t: Double) {
    let sa = sceneWindow(t, 11.76, 20.05, fi: 0.25, fo: 0.26)
    if sa <= 0.01 { return }

    let ep = easeOutCubic(prog(t, 11.90, 12.30))
    drawText(ctx, "+18 UNPAID HOURS ADDED", x: 84, y: 315 + CGFloat((1 - ep) * 18), font: fMono24, color: cRed, alpha: CGFloat(ep * sa), letterSpacing: 2.0)

    let l1 = easeOutQuart(prog(t, 12.02, 12.50))
    let l2 = easeOutQuart(prog(t, 12.16, 12.64))
    drawText(ctx, "Watch your rate", x: 84, y: 382 + CGFloat((1 - l1) * 30), font: fSerif, color: cInk, alpha: CGFloat(l1 * sa))
    drawText(ctx, "shrink in real time.", x: 84, y: 482 + CGFloat((1 - l2) * 30), font: fSerifIt, color: cRed, alpha: CGFloat(l2 * sa))

    // Animated extra hours 0 -> 18
    let creepP = easeInOutCubic(prog(t, 12.35, 14.85))
    let extra = creepP * 18.0
    let totalH = 48.0 + extra
    let effRate = 6000.0 / totalH
    let dropPct = Int(round(((125.0 - effRate) / 125.0) * 100.0))

    // Stacked hours bar (48h green + expanding red extra)
    let barY: CGFloat = 650
    let fullW: CGFloat = 912
    let quotedW = fullW * CGFloat(48.0 / 66.0)
    let extraW = fullW * CGFloat(extra / 66.0)

    fillRoundRect(ctx, CGRect(x: 84, y: barY, width: fullW, height: 64), radius: 14, fill: cCardAlt, stroke: cRule, lineWidth: 1.5, alpha: CGFloat(sa))
    fillRoundRect(ctx, CGRect(x: 84, y: barY, width: quotedW, height: 64), radius: 14, fill: cEmBg, stroke: cGreen, lineWidth: 2, alpha: CGFloat(sa))
    drawText(ctx, "48 hrs QUOTED", x: 118, y: barY + 20, font: fMono22, color: cGreen, alpha: CGFloat(sa))
    if extraW > 18 {
        fillRoundRect(ctx, CGRect(x: 84 + quotedW, y: barY, width: extraW, height: 64), radius: 10, fill: cRedBg, stroke: cRed, lineWidth: 2, alpha: CGFloat(sa))
        if extraW > 110 {
            drawText(ctx, "+\(Int(round(extra)))h", x: 84 + quotedW + extraW / 2, y: barY + 20, font: fMono22, color: cRed, align: .center, alpha: CGFloat(sa))
        }
    }
    drawText(ctx, "TOTAL EFFORT: \(Int(round(totalH))) HRS (STILL $6,000)", x: 84, y: barY + 86, font: fMono22, color: cMuted, alpha: CGFloat(sa))

    // Live collapsing hourly rate card
    let cardCol = dropPct > 10 ? cRed : cGreen
    let cardBg = dropPct > 10 ? cRedBg : cEmBg
    fillRoundRect(ctx, CGRect(x: 84, y: 840, width: 912, height: 320), radius: 24, fill: cardBg, stroke: cardCol, lineWidth: 3, alpha: CGFloat(sa))
    drawText(ctx, "ACTUAL EFFECTIVE RATE", x: 132, y: 888, font: fMono22, color: cardCol, alpha: CGFloat(sa), letterSpacing: 1.6)
    let rs = "$\(Int(round(effRate)))"
    let rw = measureWidth(rs, font: fMono92)
    drawText(ctx, rs, x: 132, y: 956, font: fMono92, color: cInk, alpha: CGFloat(sa))
    drawText(ctx, "/ hour", x: 132 + rw + 22, y: 996, font: fSans34, color: cMuted, alpha: CGFloat(sa))

    // Red pay cut pill popping in synced to "27% pay cut" (~17.3s)
    if dropPct >= 1 {
        let bw: CGFloat = 290
        fillRoundRect(ctx, CGRect(x: 952 - bw, y: 980, width: bw, height: 68), radius: 14, fill: hex("#401816"), stroke: cRed, lineWidth: 2, alpha: CGFloat(sa))
        drawText(ctx, "−\(dropPct)% PAY CUT", x: 952 - bw / 2, y: 1000, font: fMono24, color: cRed, align: .center, alpha: CGFloat(sa))
    }

    drawLine(ctx, CGPoint(x: 132, y: 1094), CGPoint(x: 948, y: 1094), color: cRuleHi, width: 1.5, alpha: CGFloat(sa))
    let lost = Int(round(extra * 125.0))
    drawText(ctx, "UNPAID VALUE ON THIS PROJECT", x: 132, y: 1114, font: fMono20, color: cMuted, alpha: CGFloat(sa))
    drawText(ctx, "−$\(fmtInt(lost))", x: 948, y: 1110, font: fMono28, color: cRed, align: .right, alpha: CGFloat(sa))

    let hP = easeOutBack(prog(t, 17.5, 18.0))
    if hP > 0.01 {
        drawText(ctx, "You worked 38% longer for the exact same paycheck.", x: 540, y: 1235, font: fSans28, color: cMuted, align: .center, alpha: CGFloat(clamp(hP) * sa))
    }
}

// MARK: - Scene 4: Annual Leak Counter (20.02 – 25.05s)
func drawScene4(_ ctx: CGContext, t: Double) {
    let sa = sceneWindow(t, 19.96, 25.08, fi: 0.25, fo: 0.25)
    if sa <= 0.01 { return }

    let ep = easeOutCubic(prog(t, 20.10, 20.48))
    drawText(ctx, "10 PROJECTS PER YEAR", x: 84, y: 345 + CGFloat((1 - ep) * 18), font: fMono24, color: cRed, alpha: CGFloat(ep * sa), letterSpacing: 2.2)

    let l1 = easeOutQuart(prog(t, 20.22, 20.72))
    let l2 = easeOutQuart(prog(t, 20.36, 20.86))
    drawText(ctx, "Small leaks add up", x: 84, y: 415 + CGFloat((1 - l1) * 32), font: fSerif, color: cInk, alpha: CGFloat(l1 * sa))
    drawText(ctx, "fast over a year.", x: 84, y: 515 + CGFloat((1 - l2) * 32), font: fSerifIt, color: cRed, alpha: CGFloat(l2 * sa))

    // 10 red project leak cells lighting up sequentially
    let cellW: CGFloat = 80, gap: CGFloat = 12, startX: CGFloat = 84
    let gy: CGFloat = 680
    let countP = easeOutCubic(prog(t, 20.6, 22.8))
    let activeCells = Int(floor(countP * 10.0))
    for i in 0..<10 {
        let on = i < activeCells
        let cx = startX + CGFloat(i) * (cellW + gap)
        fillRoundRect(ctx, CGRect(x: cx, y: gy, width: cellW, height: 112), radius: 12, fill: on ? cRedBg : cCard, stroke: on ? cRed : cRule, lineWidth: on ? 2 : 1.5, alpha: CGFloat(sa))
        drawText(ctx, "P\(i + 1)", x: cx + cellW / 2, y: gy + 26, font: fMono20, color: on ? cRed : cDim, align: .center, alpha: CGFloat(sa))
        if on {
            drawText(ctx, "−2.2k", x: cx + cellW / 2, y: gy + 66, font: fMono20, color: cInk, align: .center, alpha: CGFloat(sa))
        }
    }

    // Giant annual loss card
    let annual = Int(round(lerp(2250, 22500, countP)))
    fillRoundRect(ctx, CGRect(x: 84, y: 865, width: 912, height: 340), radius: 26, fill: cRedBg, stroke: cRed, lineWidth: 3, alpha: CGFloat(sa))
    drawText(ctx, "ANNUAL UNPAID SCOPE LEAK", x: 540, y: 920, font: fMono24, color: cRed, align: .center, alpha: CGFloat(sa), letterSpacing: 2.0)
    drawText(ctx, "−$\(fmtInt(annual))", x: 540, y: 992, font: fMono92, color: cInk, align: .center, alpha: CGFloat(sa))
    drawText(ctx, "10 projects × $2,250 leaked each year", x: 540, y: 1124, font: fSans28, color: cMuted, align: .center, alpha: CGFloat(sa))

    let hP = easeOutCubic(prog(t, 22.8, 23.3))
    drawText(ctx, "You don't need more clients — just tighter scope.", x: 540, y: 1280, font: fMono22, color: cAmber, align: .center, alpha: CGFloat(hP * sa))
}

// MARK: - Scene 5: Polite Change-Order Fix + CTA (25.05 – 32.71s)
func drawScene5(_ ctx: CGContext, t: Double) {
    let sa = sceneWindow(t, 25.00, 32.75, fi: 0.30, fo: 0.1)
    if sa <= 0.01 { return }

    // Top half: circular drafting mark + RateForge brand
    let ringP = easeOutCubic(prog(t, 25.10, 25.90))
    let mcx: CGFloat = 540, mcy: CGFloat = 465, rOuter: CGFloat = 132, rInner: CGFloat = 117
    let endA = -.pi / 2 + CGFloat(ringP * .pi * 2)
    strokeCircle(ctx, cx: mcx, cy: mcy, r: rOuter, color: cRuleHi, width: 2.2, startAngle: -.pi / 2, endAngle: endA, alpha: CGFloat(sa))
    strokeCircle(ctx, cx: mcx, cy: mcy, r: rInner, color: cRule, width: 1.4, startAngle: -.pi / 2, endAngle: endA, alpha: CGFloat(sa))
    let lp = easeOutBack(prog(t, 25.2, 25.8))
    let pulse = 1.0 + 0.10 * sin(max(0, t - 26.0) * 4.5)
    drawMonogramR(ctx, cx: mcx, cy: mcy, height: 122 * CGFloat(0.88 + 0.12 * lp), ink: cInk, accent: cGreen, alpha: CGFloat(clamp(lp) * sa), dotScale: CGFloat(pulse))

    // Headline + compact email snippet preview
    let h1 = easeOutQuart(prog(t, 25.35, 25.85))
    drawText(ctx, "Stop eating", x: 540, y: 650 + CGFloat((1 - h1) * 24), font: fSerifLg, color: cInk, align: .center, alpha: CGFloat(h1 * sa))
    drawText(ctx, "extra scope.", x: 540, y: 755 + CGFloat((1 - h1) * 24), font: fSerifLgIt, color: cGreen, align: .center, alpha: CGFloat(h1 * sa))

    // Mini change-order preview box
    let ep = easeOutQuart(prog(t, 25.65, 26.20))
    fillRoundRect(ctx, CGRect(x: 84, y: 905, width: 912, height: 220), radius: 22, fill: cCard, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(ep * sa))
    drawText(ctx, "1-CLICK CHANGE-ORDER EMAIL", x: 132, y: 942, font: fMono20, color: cGreen, alpha: CGFloat(ep * sa), letterSpacing: 1.5)
    drawText(ctx, "\"Happy to add this! Outside original scope (+18h):", x: 132, y: 994, font: fSans26, color: cInk, alpha: CGFloat(ep * sa))
    drawText(ctx, "Change-order fee: $2,250 — reply 'approved' or Phase 2.\"", x: 132, y: 1042, font: fSans26, color: cMuted, alpha: CGFloat(ep * sa))

    // CTA Button with shimmer
    let bp = easeOutBack(prog(t, 26.15, 26.70))
    let bw: CGFloat = 860, bh: CGFloat = 128, bx: CGFloat = 540 - bw / 2, by: CGFloat = 1195
    fillRoundRect(ctx, CGRect(x: bx, y: by, width: bw, height: bh), radius: 22, fill: cInk, alpha: CGFloat(clamp(bp) * sa))
    drawText(ctx, "rateforge-theta.vercel.app", x: 540, y: by + 40, font: fMono38, color: cBg, align: .center, alpha: CGFloat(clamp(bp) * sa))

    for shS in [27.2, 29.8] {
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

    let fp = easeOutCubic(prog(t, 26.6, 27.1))
    drawText(ctx, "/tools/scope-creep-calculator/  ·  FREE", x: 540, y: 1368, font: fMono22, color: cDim, align: .center, alpha: CGFloat(fp * sa))
    drawText(ctx, "TAP LINK IN BIO  →", x: 540, y: 1438, font: fMono24, color: cGreen, align: .center, alpha: CGFloat(fp * sa), letterSpacing: 1.5)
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
    guard writer.canAdd(input) else { throw NSError(domain: "rf3", code: 1) }
    writer.add(input)
    guard writer.startWriting() else { throw writer.error ?? NSError(domain: "rf3", code: 2) }
    writer.startSession(atSourceTime: .zero)

    let cs = CGColorSpaceCreateDeviceRGB()
    for i in 0..<TOTAL_FRAMES {
        while !input.isReadyForMoreMediaData { Thread.sleep(forTimeInterval: 0.002) }
        var buf: CVPixelBuffer?
        guard CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buf) == kCVReturnSuccess, let pb = buf else {
            throw NSError(domain: "rf3", code: 3)
        }
        CVPixelBufferLockBaseAddress(pb, [])
        if let base = CVPixelBufferGetBaseAddress(pb),
           let ctx = CGContext(data: base, width: W, height: H, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(pb), space: cs, bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue) {
            ctx.translateBy(x: 0, y: CGFloat(H))
            ctx.scaleBy(x: 1, y: -1)
            let t = Double(i) / Double(FPS)
            let idx = t < 5.88 ? 1 : t < 11.82 ? 2 : t < 20.02 ? 3 : t < 25.05 ? 4 : 5
            drawChrome(ctx, t: t, sceneIdx: idx)
            drawScene1(ctx, t: t)
            drawScene2(ctx, t: t)
            drawScene3(ctx, t: t)
            drawScene4(ctx, t: t)
            drawScene5(ctx, t: t)
            drawCaption(ctx, t: t)
        }
        CVPixelBufferUnlockBaseAddress(pb, [])
        if !adaptor.append(pb, withPresentationTime: CMTime(value: Int64(i), timescale: FPS)) {
            throw writer.error ?? NSError(domain: "rf3", code: 4)
        }
    }
    input.markAsFinished()
    let sem = DispatchSemaphore(value: 0)
    writer.finishWriting { sem.signal() }
    sem.wait()
    if writer.status != .completed { throw writer.error ?? NSError(domain: "rf3", code: 5) }
}

func muxFinal() throws {
    try? FileManager.default.removeItem(at: outVideoURL)
    let comp = AVMutableComposition()
    let vAsset = AVURLAsset(url: tempSilentURL)
    let aAsset = AVURLAsset(url: masterAudioURL)
    let vDur = vAsset.duration
    guard let vt = vAsset.tracks(withMediaType: .video).first,
          let cvt = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid) else {
        throw NSError(domain: "rf3", code: 10)
    }
    try cvt.insertTimeRange(CMTimeRange(start: .zero, duration: vDur), of: vt, at: .zero)
    if let at = aAsset.tracks(withMediaType: .audio).first,
       let cat = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid) {
        try cat.insertTimeRange(CMTimeRange(start: .zero, duration: CMTimeMinimum(vDur, aAsset.duration)), of: at, at: .zero)
    }
    guard let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetHighestQuality) else {
        throw NSError(domain: "rf3", code: 11)
    }
    ex.outputURL = outVideoURL
    ex.outputFileType = .mp4
    ex.shouldOptimizeForNetworkUse = true
    let sem = DispatchSemaphore(value: 0)
    ex.exportAsynchronously { sem.signal() }
    sem.wait()
    if ex.status != .completed { throw ex.error ?? NSError(domain: "rf3", code: 12) }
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
