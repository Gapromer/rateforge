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
let DURATION: Double = 18.5
let TOTAL_FRAMES = Int(DURATION * Double(FPS))

let scriptDir = URL(fileURLWithPath: CommandLine.arguments[0]).deletingLastPathComponent()
let projectRoot = CommandLine.arguments.count > 1
    ? URL(fileURLWithPath: CommandLine.arguments[1])
    : FileManager.default.currentDirectoryPath.isEmpty
        ? scriptDir.deletingLastPathComponent()
        : URL(fileURLWithPath: FileManager.default.currentDirectoryPath)

let outDir = projectRoot.appendingPathComponent("marketing/instagram")
try? FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)
let outVideoURL = outDir.appendingPathComponent("rateforge-intro-reel.mp4")
let tempSilentURL = FileManager.default.temporaryDirectory.appendingPathComponent("rf_silent_\(UUID().uuidString).mp4")
let tempAudioURL = FileManager.default.temporaryDirectory.appendingPathComponent("rf_audio_\(UUID().uuidString).wav")

// MARK: - Palette (Swiss Ledger Dark)
func hex(_ s: String, alpha: CGFloat = 1.0) -> CGColor {
    var clean = s.trimmingCharacters(in: .whitespacesAndNewlines)
    if clean.hasPrefix("#") { clean.removeFirst() }
    var v: UInt64 = 0
    Scanner(string: clean).scanHexInt64(&v)
    let r = CGFloat((v >> 16) & 0xFF) / 255.0
    let g = CGFloat((v >> 8) & 0xFF) / 255.0
    let b = CGFloat(v & 0xFF) / 255.0
    return CGColor(colorSpace: CGColorSpaceCreateDeviceRGB(), components: [r, g, b, alpha])!
}

let cBg      = hex("#0e0e0c")
let cCard    = hex("#151512")
let cCardAlt = hex("#1b1b17")
let cEmBg    = hex("#0f261d")
let cRule    = hex("#282722")
let cRuleHi  = hex("#3c3a33")
let cDot     = hex("#1f1e1a")
let cInk     = hex("#f2f0e9")
let cMuted   = hex("#b5b1a5")
let cDim     = hex("#7c786d")
let cGreen   = hex("#38c993")
let cAmber   = hex("#e2a44a")
let cRed     = hex("#e46a64")

// MARK: - Easing Helpers
func clamp(_ x: Double, _ a: Double = 0, _ b: Double = 1) -> Double {
    return min(max(x, a), b)
}
func prog(_ t: Double, _ start: Double, _ end: Double) -> Double {
    if end <= start { return t >= end ? 1 : 0 }
    return clamp((t - start) / (end - start))
}
func easeOutCubic(_ x: Double) -> Double {
    let u = clamp(x)
    return 1.0 - pow(1.0 - u, 3.0)
}
func easeOutQuart(_ x: Double) -> Double {
    let u = clamp(x)
    return 1.0 - pow(1.0 - u, 4.0)
}
func easeInOutCubic(_ x: Double) -> Double {
    let u = clamp(x)
    return u < 0.5 ? 4 * u * u * u : 1 - pow(-2 * u + 2, 3) / 2
}
func easeOutBack(_ x: Double) -> Double {
    let u = clamp(x)
    let c1 = 1.70158
    let c3 = c1 + 1.0
    return 1.0 + c3 * pow(u - 1.0, 3.0) + c1 * pow(u - 1.0, 2.0)
}
func lerp(_ a: Double, _ b: Double, _ t: Double) -> Double {
    return a + (b - a) * t
}
func fmtInt(_ v: Int) -> String {
    let f = NumberFormatter()
    f.numberStyle = .decimal
    f.groupingSeparator = ","
    return f.string(from: NSNumber(value: v)) ?? "\(v)"
}

// MARK: - Drawing Utilities (top-left origin via flipped coordinates)
func font(_ name: String, size: CGFloat) -> CTFont {
    return CTFontCreateWithName(name as CFString, size, nil)
}

let fSerif     = font("Georgia", size: 86)
let fSerifSm   = font("Georgia", size: 76)
let fSerifIt   = font("Georgia-Italic", size: 86)
let fSerifItSm = font("Georgia-Italic", size: 76)
let fSerifLg   = font("Georgia", size: 96)
let fSerifLgIt = font("Georgia-Italic", size: 96)
let fMono18    = font("Menlo-Bold", size: 20)
let fMono22    = font("Menlo-Bold", size: 22)
let fMono24    = font("Menlo-Bold", size: 24)
let fMono28    = font("Menlo-Bold", size: 28)
let fMono32    = font("Menlo-Bold", size: 32)
let fMono38    = font("Menlo-Bold", size: 38)
let fMono44    = font("Menlo-Bold", size: 44)
let fMono52    = font("Menlo-Bold", size: 52)
let fMono96    = font("Menlo-Bold", size: 98)
let fSans26    = font("HelveticaNeue", size: 26)
let fSans28    = font("HelveticaNeue", size: 28)
let fSans30    = font("HelveticaNeue-Medium", size: 30)
let fSans32    = font("HelveticaNeue-Bold", size: 32)
let fSans34    = font("HelveticaNeue", size: 34)
let fSans36B   = font("HelveticaNeue-Bold", size: 36)

func measureText(_ text: String, font: CTFont) -> CGSize {
    let attrs: [NSAttributedString.Key: Any] = [
        NSAttributedString.Key(kCTFontAttributeName as String): font
    ]
    let astr = NSAttributedString(string: text, attributes: attrs)
    let line = CTLineCreateWithAttributedString(astr)
    var ascent: CGFloat = 0, descent: CGFloat = 0, leading: CGFloat = 0
    let w = CTLineGetTypographicBounds(line, &ascent, &descent, &leading)
    return CGSize(width: w, height: ascent + descent)
}

func drawText(_ ctx: CGContext, _ text: String, x: CGFloat, y: CGFloat, font: CTFont, color: CGColor, align: NSTextAlignment = .left, alpha: CGFloat = 1.0, letterSpacing: CGFloat = 0) {
    if alpha <= 0.005 { return }
    let effColor = color.copy(alpha: color.alpha * alpha) ?? color
    var attrs: [NSAttributedString.Key: Any] = [
        NSAttributedString.Key(kCTFontAttributeName as String): font,
        NSAttributedString.Key(kCTForegroundColorAttributeName as String): effColor
    ]
    if letterSpacing != 0 {
        attrs[NSAttributedString.Key(kCTKernAttributeName as String)] = letterSpacing
    }
    let astr = NSAttributedString(string: text, attributes: attrs)
    let line = CTLineCreateWithAttributedString(astr)
    var ascent: CGFloat = 0, descent: CGFloat = 0, leading: CGFloat = 0
    let w = CGFloat(CTLineGetTypographicBounds(line, &ascent, &descent, &leading))
    var drawX = x
    if align == .center { drawX = x - w / 2.0 }
    else if align == .right { drawX = x - w }
    ctx.saveGState()
    // Our context is flipped (y increases downward); flip locally for upright CoreText
    ctx.textMatrix = CGAffineTransform(scaleX: 1, y: -1)
    ctx.textPosition = CGPoint(x: drawX, y: y + ascent)
    CTLineDraw(line, ctx)
    ctx.restoreGState()
}

func fillRoundRect(_ ctx: CGContext, _ rect: CGRect, radius: CGFloat, fill: CGColor? = nil, stroke: CGColor? = nil, lineWidth: CGFloat = 1.5, alpha: CGFloat = 1.0) {
    if alpha <= 0.005 { return }
    ctx.saveGState()
    ctx.setAlpha(alpha)
    let path = CGPath(roundedRect: rect, cornerWidth: radius, cornerHeight: radius, transform: nil)
    if let f = fill {
        ctx.addPath(path)
        ctx.setFillColor(f)
        ctx.fillPath()
    }
    if let s = stroke {
        ctx.addPath(path)
        ctx.setStrokeColor(s)
        ctx.setLineWidth(lineWidth)
        ctx.strokePath()
    }
    ctx.restoreGState()
}

func drawLine(_ ctx: CGContext, _ p1: CGPoint, _ p2: CGPoint, color: CGColor, width: CGFloat = 1.5, alpha: CGFloat = 1.0) {
    if alpha <= 0.005 { return }
    ctx.saveGState()
    ctx.setAlpha(alpha)
    ctx.setStrokeColor(color)
    ctx.setLineWidth(width)
    ctx.setLineCap(.round)
    ctx.move(to: p1)
    ctx.addLine(to: p2)
    ctx.strokePath()
    ctx.restoreGState()
}

func fillCircle(_ ctx: CGContext, cx: CGFloat, cy: CGFloat, r: CGFloat, color: CGColor, alpha: CGFloat = 1.0) {
    if alpha <= 0.005 { return }
    ctx.saveGState()
    ctx.setAlpha(alpha)
    ctx.setFillColor(color)
    ctx.fillEllipse(in: CGRect(x: cx - r, y: cy - r, width: r * 2, height: r * 2))
    ctx.restoreGState()
}

func strokeCircle(_ ctx: CGContext, cx: CGFloat, cy: CGFloat, r: CGFloat, color: CGColor, width: CGFloat = 2.0, startAngle: CGFloat = 0, endAngle: CGFloat = .pi * 2, alpha: CGFloat = 1.0) {
    if alpha <= 0.005 { return }
    ctx.saveGState()
    ctx.setAlpha(alpha)
    ctx.setStrokeColor(color)
    ctx.setLineWidth(width)
    ctx.setLineCap(.round)
    ctx.addArc(center: CGPoint(x: cx, y: cy), radius: r, startAngle: startAngle, endAngle: endAngle, clockwise: false)
    ctx.strokePath()
    ctx.restoreGState()
}

// Draw geometric RateForge "R." monogram vector at any position/scale
func drawMonogramR(_ ctx: CGContext, cx: CGFloat, cy: CGFloat, height: CGFloat, ink: CGColor, accent: CGColor, alpha: CGFloat = 1.0, dotScale: CGFloat = 1.0) {
    if alpha <= 0.005 { return }
    ctx.saveGState()
    ctx.setAlpha(alpha)
    let unit = height / 26.0
    let ox = cx - 16.0 * unit
    let oy = cy - 13.0 * unit
    func pt(_ x: CGFloat, _ y: CGFloat) -> CGPoint {
        return CGPoint(x: ox + x * unit, y: oy + y * unit)
    }
    func rect(_ x1: CGFloat, _ y1: CGFloat, _ x2: CGFloat, _ y2: CGFloat) -> CGRect {
        return CGRect(x: ox + x1 * unit, y: oy + y1 * unit, width: (x2 - x1) * unit, height: (y2 - y1) * unit)
    }
    ctx.setFillColor(ink)
    ctx.fill(rect(0, 0, 6.2, 26))
    ctx.fill(rect(5.8, 0, 15.2, 5.2))
    ctx.fill(rect(5.8, 10.6, 15.2, 15.8))

    // Outer bowl semicircle
    let bc = pt(15.2, 7.9)
    ctx.beginPath()
    ctx.move(to: bc)
    ctx.addArc(center: bc, radius: 7.9 * unit, startAngle: -.pi / 2, endAngle: .pi / 2, clockwise: false)
    ctx.closePath()
    ctx.fillPath()

    // Diagonal leg fused into bowl
    ctx.beginPath()
    ctx.move(to: pt(10.8, 15.0))
    ctx.addLine(to: pt(17.4, 13.4))
    ctx.addLine(to: pt(25.4, 26.0))
    ctx.addLine(to: pt(18.2, 26.0))
    ctx.closePath()
    ctx.fillPath()

    // Counter punch (background matte graphite)
    ctx.setFillColor(cBg)
    ctx.fill(rect(6.2, 5.2, 15.4, 10.6))
    ctx.beginPath()
    ctx.move(to: bc)
    ctx.addArc(center: bc, radius: 2.7 * unit, startAngle: -.pi / 2, endAngle: .pi / 2, clockwise: false)
    ctx.closePath()
    ctx.fillPath()

    // Signal dot
    let dc = pt(29.2, 22.8)
    let dr = 3.25 * unit * dotScale
    ctx.setFillColor(accent)
    ctx.fillEllipse(in: CGRect(x: dc.x - dr, y: dc.y - dr, width: dr * 2, height: dr * 2))
    ctx.restoreGState()
}

// Persistent Swiss Ledger Chrome
func drawChrome(_ ctx: CGContext, t: Double, sceneIdx: Int) {
    // Background fill
    ctx.setFillColor(cBg)
    ctx.fill(CGRect(x: 0, y: 0, width: W, height: H))

    // Subtle moving dot grid (super delicate vertical parallax 4px/s)
    let spacing: CGFloat = 48
    let yShift = CGFloat((t * 6.0).truncatingRemainder(dividingBy: Double(spacing)))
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

    // Outer architectural ledger frame (animates in on first 0.55s)
    let frameP = CGFloat(easeOutCubic(prog(t, 0.0, 0.55)))
    let pad: CGFloat = 46
    let topY: CGFloat = 110
    let botY: CGFloat = CGFloat(H) - 110
    let rightX: CGFloat = CGFloat(W) - pad

    // Subtle frame box
    if frameP > 0.01 {
        let midX = CGFloat(W) / 2.0
        let hw = (rightX - pad) / 2.0 * frameP
        drawLine(ctx, CGPoint(x: midX - hw, y: topY), CGPoint(x: midX + hw, y: topY), color: cRule, width: 2)
        drawLine(ctx, CGPoint(x: midX - hw, y: botY), CGPoint(x: midX + hw, y: botY), color: cRule, width: 2)
        let midY = CGFloat(H) / 2.0
        let hh = (botY - topY) / 2.0 * frameP
        drawLine(ctx, CGPoint(x: pad, y: midY - hh), CGPoint(x: pad, y: midY + hh), color: cRule, width: 2)
        drawLine(ctx, CGPoint(x: rightX, y: midY - hh), CGPoint(x: rightX, y: midY + hh), color: cRule, width: 2)
    }

    // Top bar content (inside Instagram safe area y >= 130)
    let headerAlpha = CGFloat(easeOutCubic(prog(t, 0.1, 0.5)))
    let headY: CGFloat = 148
    if sceneIdx < 5 {
        // Mini R. badge
        fillRoundRect(ctx, CGRect(x: 82, y: headY, width: 48, height: 48), radius: 10, fill: cInk, alpha: headerAlpha)
        drawText(ctx, "R.", x: 106, y: headY + 10, font: fMono24, color: cBg, align: .center, alpha: headerAlpha)
        drawText(ctx, "RateForge", x: 146, y: headY + 9, font: fSans30, color: cInk, alpha: headerAlpha)
    }

    // Live ledger chapter indicator on right
    let idxStr = String(format: "0%d / 05", sceneIdx)
    drawText(ctx, idxStr, x: rightX - 36, y: headY + 13, font: fMono22, color: cDim, align: .right, alpha: headerAlpha, letterSpacing: 1.5)

    // Header divider
    drawLine(ctx, CGPoint(x: pad, y: 222), CGPoint(x: rightX, y: 222), color: cRule, width: 1.5, alpha: headerAlpha)

    // Bottom progress bar + URL (safe above IG caption overlay)
    drawLine(ctx, CGPoint(x: pad, y: botY - 82), CGPoint(x: rightX, y: botY - 82), color: cRule, width: 1.5, alpha: headerAlpha)
    let pFrac = CGFloat(clamp(t / DURATION))
    drawLine(ctx, CGPoint(x: pad, y: botY - 82), CGPoint(x: pad + (rightX - pad) * pFrac, y: botY - 82), color: cGreen, width: 3.0, alpha: headerAlpha)

    drawText(ctx, "rateforge-theta.vercel.app", x: 82, y: botY - 56, font: fMono22, color: cMuted, alpha: headerAlpha)
    let rt = sceneIdx == 5 ? "LINK IN BIO  →" : "FREE · NO SIGNUP"
    let rtCol = sceneIdx == 5 ? cGreen : cDim
    drawText(ctx, rt, x: rightX - 36, y: botY - 56, font: fMono22, color: rtCol, align: .right, alpha: headerAlpha)
}

// Scene transition alpha (fade/slide in & out cleanly)
func sceneWindow(_ t: Double, _ start: Double, _ end: Double, fadeIn: Double = 0.28, fadeOut: Double = 0.28) -> Double {
    let a = prog(t, start, start + fadeIn)
    let b = 1.0 - prog(t, end - fadeOut, end)
    return min(easeOutCubic(a), easeOutCubic(b))
}

// MARK: - Scene 1: Hook (0.0 – 3.5s)
func drawScene1(_ ctx: CGContext, t: Double) {
    let sAlpha = sceneWindow(t, 0.0, 3.55, fadeIn: 0.2, fadeOut: 0.28)
    if sAlpha <= 0.01 { return }

    // Eyebrow
    let eP = easeOutCubic(prog(t, 0.15, 0.55))
    drawText(ctx, "FREELANCE PRICING TRAP", x: 84, y: 390 + CGFloat((1 - eP) * 20), font: fMono24, color: cAmber, alpha: CGFloat(eP * sAlpha), letterSpacing: 2.5)

    // Editorial headline staggered lines
    let l1 = easeOutQuart(prog(t, 0.28, 0.78))
    let l2 = easeOutQuart(prog(t, 0.42, 0.92))
    let l3 = easeOutQuart(prog(t, 0.56, 1.08))
    drawText(ctx, "Stop dividing", x: 84, y: 465 + CGFloat((1 - l1) * 42), font: fSerifLg, color: cInk, alpha: CGFloat(l1 * sAlpha))
    drawText(ctx, "your target salary", x: 84, y: 580 + CGFloat((1 - l2) * 42), font: fSerifLg, color: cInk, alpha: CGFloat(l2 * sAlpha))
    drawText(ctx, "by 2,080 hours.", x: 84, y: 695 + CGFloat((1 - l3) * 42), font: fSerifLgIt, color: cGreen, alpha: CGFloat(l3 * sAlpha))

    // Hairline rule expanding
    let rP = easeOutCubic(prog(t, 0.85, 1.35))
    drawLine(ctx, CGPoint(x: 84, y: 860), CGPoint(x: 84 + CGFloat(912 * rP), y: 860), color: cRuleHi, width: 2, alpha: CGFloat(sAlpha))

    // Subtext
    let subP = easeOutCubic(prog(t, 0.95, 1.45))
    drawText(ctx, "It silently costs freelancers", x: 84, y: 920 + CGFloat((1 - subP) * 20), font: fSans34, color: cMuted, alpha: CGFloat(subP * sAlpha))
    drawText(ctx, "30% to 50% of their real income.", x: 84, y: 974 + CGFloat((1 - subP) * 20), font: fSans36B, color: cInk, alpha: CGFloat(subP * sAlpha))

    // Red naive math callout card sliding up with strike-through animation
    let cP = easeOutQuart(prog(t, 1.2, 1.75))
    let cy: CGFloat = 1130 + CGFloat((1 - cP) * 60)
    let cardRect = CGRect(x: 84, y: cy, width: 912, height: 245)
    fillRoundRect(ctx, cardRect, radius: 22, fill: cCard, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(cP * sAlpha))
    // Top red status bar
    fillRoundRect(ctx, CGRect(x: 84, y: cy, width: 912 * CGFloat(easeOutCubic(prog(t, 1.35, 2.0))), height: 7), radius: 3, fill: cRed, alpha: CGFloat(cP * sAlpha))

    drawText(ctx, "NAIVE MATH  ·  $85,000 ÷ 2,080 HRS", x: 128, y: cy + 48, font: fMono24, color: cDim, alpha: CGFloat(cP * sAlpha), letterSpacing: 1.5)

    // Animated naive number landing
    let numVal = Int(lerp(85, 41, easeOutCubic(prog(t, 1.35, 2.0))))
    drawText(ctx, "$\(numVal) / hr", x: 128, y: cy + 104, font: fMono52, color: cRed, alpha: CGFloat(cP * sAlpha))

    // Animated strike-through line cleanly bisecting "$41 / hr"
    let stP = easeOutCubic(prog(t, 2.15, 2.55))
    if stP > 0.01 {
        drawLine(ctx, CGPoint(x: 120, y: cy + 138), CGPoint(x: 120 + CGFloat(322 * stP), y: cy + 138), color: cRed, width: 6, alpha: CGFloat(sAlpha))
    }

    // Pill tag popping in
    let tagP = easeOutBack(prog(t, 2.25, 2.65))
    if tagP > 0.01 {
        let tw: CGFloat = 290
        let tx: CGFloat = 952 - tw
        fillRoundRect(ctx, CGRect(x: tx, y: cy + 108, width: tw, height: 62), radius: 12, fill: hex("#2b1514"), stroke: cRed, lineWidth: 1.5, alpha: CGFloat(clamp(tagP) * sAlpha))
        drawText(ctx, "WAY TOO LOW", x: tx + tw / 2, y: cy + 125, font: fMono22, color: cRed, align: .center, alpha: CGFloat(clamp(tagP) * sAlpha), letterSpacing: 1.5)
    }

    // Bottom micro-hint
    let hP = easeOutCubic(prog(t, 2.4, 2.85))
    drawText(ctx, "Here's what the real math looks like  ↓", x: 84, y: 1445 + CGFloat((1 - hP) * 14), font: fMono22, color: cGreen, alpha: CGFloat(hP * sAlpha))
}

// MARK: - Scene 2: Real Billable Hours Breakdown (3.4 – 7.5s)
func drawScene2(_ ctx: CGContext, t: Double) {
    let sAlpha = sceneWindow(t, 3.35, 7.55, fadeIn: 0.30, fadeOut: 0.30)
    if sAlpha <= 0.01 { return }

    let eP = easeOutCubic(prog(t, 3.45, 3.85))
    drawText(ctx, "REAL BILLABLE CAPACITY", x: 84, y: 315 + CGFloat((1 - eP) * 20), font: fMono24, color: cGreen, alpha: CGFloat(eP * sAlpha), letterSpacing: 2.5)

    let l1 = easeOutQuart(prog(t, 3.55, 4.05))
    let l2 = easeOutQuart(prog(t, 3.70, 4.20))
    drawText(ctx, "You don't bill", x: 84, y: 380 + CGFloat((1 - l1) * 35), font: fSerif, color: cInk, alpha: CGFloat(l1 * sAlpha))
    drawText(ctx, "2,080 hours a year.", x: 84, y: 482 + CGFloat((1 - l2) * 35), font: fSerifIt, color: cGreen, alpha: CGFloat(l2 * sAlpha))

    // Animated remaining hours counter card
    let cP = easeOutCubic(prog(t, 3.8, 4.25))
    let remainHrs: Double = {
        var h = 2080.0
        h -= 240.0 * easeOutCubic(prog(t, 4.35, 4.95))
        h -= 360.0 * easeOutCubic(prog(t, 5.05, 5.65))
        h -= 284.0 * easeOutCubic(prog(t, 5.75, 6.35))
        return h
    }()
    let pct = remainHrs / 2080.0 * 100.0

    fillRoundRect(ctx, CGRect(x: 84, y: 635, width: 912, height: 180), radius: 22, fill: cCard, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(cP * sAlpha))
    drawText(ctx, "BILLABLE HOURS REMAINING", x: 128, y: 672, font: fMono22, color: cDim, alpha: CGFloat(cP * sAlpha), letterSpacing: 1.5)
    let remCol = remainHrs < 1300 ? cGreen : cInk
    drawText(ctx, "\(fmtInt(Int(round(remainHrs)))) hrs", x: 128, y: 716, font: fMono52, color: remCol, alpha: CGFloat(cP * sAlpha))
    drawText(ctx, String(format: "%.1f%% UTILIZATION", pct), x: 952, y: 734, font: fMono24, color: cGreen, align: .right, alpha: CGFloat(cP * sAlpha))

    // Animated proportional bar
    let barBg = CGRect(x: 84, y: 850, width: 912, height: 22)
    fillRoundRect(ctx, barBg, radius: 11, fill: cCardAlt, stroke: cRule, lineWidth: 1, alpha: CGFloat(cP * sAlpha))
    let fillW = max(24.0, 912.0 * (remainHrs / 2080.0))
    fillRoundRect(ctx, CGRect(x: 84, y: 850, width: CGFloat(fillW), height: 22), radius: 11, fill: remainHrs < 1300 ? cGreen : cAmber, alpha: CGFloat(cP * sAlpha))

    // Deduction ledger rows
    let rows: [(String, String, Double, CGColor, Bool)] = [
        ("Full work year (52w × 40h)", "2,080 hrs", 4.00, cMuted, false),
        ("− Vacation, sick & holidays", "−240 hrs", 4.35, cAmber, false),
        ("− Sales, proposals & calls", "−360 hrs", 5.05, cAmber, false),
        ("− Admin, invoicing & learning", "−284 hrs", 5.75, cAmber, false),
        ("ACTUAL BILLABLE CAPACITY", "1,196 hrs", 6.38, cGreen, true),
    ]

    var ry: CGFloat = 925
    for (lbl, val, start, col, highlight) in rows {
        let rp = easeOutQuart(prog(t, start, start + 0.45))
        let offY = CGFloat((1 - rp) * 26)
        let rowBg = highlight ? cEmBg : cCard
        let rowBd = highlight ? cGreen : cRule
        fillRoundRect(ctx, CGRect(x: 84, y: ry + offY, width: 912, height: 108), radius: 16, fill: rowBg, stroke: rowBd, lineWidth: highlight ? 2.5 : 1.5, alpha: CGFloat(rp * sAlpha))
        drawText(ctx, lbl, x: 128, y: ry + offY + 38, font: highlight ? fSans32 : fSans30, color: highlight ? cInk : cMuted, alpha: CGFloat(rp * sAlpha))
        drawText(ctx, val, x: 952, y: ry + offY + 37, font: fMono32, color: col, align: .right, alpha: CGFloat(rp * sAlpha))
        ry += 128
    }
}

// MARK: - Scene 3: Live Calculator UI Simulation (7.4 – 11.9s)
func drawScene3(_ ctx: CGContext, t: Double) {
    let sAlpha = sceneWindow(t, 7.35, 11.95, fadeIn: 0.30, fadeOut: 0.30)
    if sAlpha <= 0.01 { return }

    let eP = easeOutCubic(prog(t, 7.45, 7.85))
    drawText(ctx, "LIVE CALCULATOR ENGINE", x: 84, y: 295 + CGFloat((1 - eP) * 20), font: fMono24, color: cGreen, alpha: CGFloat(eP * sAlpha), letterSpacing: 2.5)

    let l1 = easeOutQuart(prog(t, 7.55, 8.05))
    let l2 = easeOutQuart(prog(t, 7.70, 8.20))
    drawText(ctx, "Price for reality,", x: 84, y: 358 + CGFloat((1 - l1) * 30), font: fSerif, color: cInk, alpha: CGFloat(l1 * sAlpha))
    drawText(ctx, "not guesswork.", x: 84, y: 458 + CGFloat((1 - l2) * 30), font: fSerifIt, color: cGreen, alpha: CGFloat(l2 * sAlpha))

    // Animated UI sliders -> real rate math matching RateForge!
    let pIncome = easeInOutCubic(prog(t, 8.05, 9.65))
    let pTax    = easeInOutCubic(prog(t, 8.35, 9.95))
    let pOver   = easeInOutCubic(prog(t, 8.65, 10.15))
    let pBuf    = easeInOutCubic(prog(t, 9.10, 10.45))

    let targetNet = lerp(52000, 85000, pIncome)
    let taxPct    = lerp(15, 28, pTax)
    let overhead  = lerp(3200, 9600, pOver)
    let bufferPct = lerp(0, 15, pBuf)
    let gross     = targetNet / (1.0 - taxPct / 100.0) + overhead
    let baseHr    = gross / 1196.0
    let realHr    = baseHr * (1.0 + bufferPct / 100.0)
    // Authentic RateForge math: round up to nearest $5 (52k/15%/3.2k/0% ≈ $55 -> 85k/28%/9.6k/15% = $122.75 -> $125/hr!)
    let dispHr    = Int(ceil(realHr / 5.0) * 5.0)
    let dispDay   = dispHr * 8

    // Big Hero Rate Readout Card
    let cP = easeOutQuart(prog(t, 7.80, 8.30))
    let heroY: CGFloat = 605 + CGFloat((1 - cP) * 30)
    fillRoundRect(ctx, CGRect(x: 84, y: heroY, width: 912, height: 295), radius: 24, fill: cEmBg, stroke: cGreen, lineWidth: 2.5, alpha: CGFloat(cP * sAlpha))
    drawText(ctx, "MINIMUM SUSTAINABLE RATE", x: 132, y: heroY + 42, font: fMono22, color: cGreen, alpha: CGFloat(cP * sAlpha), letterSpacing: 1.8)

    // Subtle punch scale once it hits final $125
    let pop = 1.0 + 0.05 * sin(prog(t, 10.35, 10.85) * .pi)
    let rateStr = "$\(dispHr)"
    let rateW = measureText(rateStr, font: fMono96).width
    ctx.saveGState()
    ctx.translateBy(x: 132, y: heroY + 145)
    ctx.scaleBy(x: CGFloat(pop), y: CGFloat(pop))
    drawText(ctx, rateStr, x: 0, y: -56, font: fMono96, color: cInk, alpha: CGFloat(cP * sAlpha))
    ctx.restoreGState()
    drawText(ctx, "/ hour", x: 132 + rateW * CGFloat(pop) + 22, y: heroY + 135, font: fSans34, color: cMuted, alpha: CGFloat(cP * sAlpha))

    drawLine(ctx, CGPoint(x: 132, y: heroY + 216), CGPoint(x: 948, y: heroY + 216), color: hex("#1d4535"), width: 1.5, alpha: CGFloat(cP * sAlpha))
    drawText(ctx, "DAY RATE  $\(fmtInt(dispDay)) / day", x: 132, y: heroY + 239, font: fMono24, color: cInk, alpha: CGFloat(cP * sAlpha))
    drawText(ctx, "GROSS  $\(fmtInt(Int(round(gross)))) / yr", x: 948, y: heroY + 239, font: fMono24, color: cGreen, align: .right, alpha: CGFloat(cP * sAlpha))

    // Slider Panel
    let panelY: CGFloat = 940 + CGFloat((1 - cP) * 35)
    fillRoundRect(ctx, CGRect(x: 84, y: panelY, width: 912, height: 470), radius: 24, fill: cCard, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(cP * sAlpha))

    let sliders: [(String, String, Double, CGColor)] = [
        ("Target Net Income", "$\(fmtInt(Int(round(targetNet))))", lerp(0.32, 0.72, pIncome), cInk),
        ("Blended Tax Rate", String(format: "%.0f%%", taxPct), lerp(0.24, 0.62, pTax), cAmber),
        ("Software & Overhead", "$\(fmtInt(Int(round(overhead)))) / yr", lerp(0.18, 0.56, pOver), cRed),
        ("Profit & Risk Buffer", String(format: "+%.0f%%", bufferPct), lerp(0.05, 0.65, pBuf), cGreen),
    ]

    var sy = panelY + 46
    for (lbl, val, frac, col) in sliders {
        drawText(ctx, lbl, x: 132, y: sy, font: fSans28, color: cMuted, alpha: CGFloat(cP * sAlpha))
        drawText(ctx, val, x: 948, y: sy - 1, font: fMono28, color: col, align: .right, alpha: CGFloat(cP * sAlpha))
        let trY = sy + 56
        let trW: CGFloat = 816
        fillRoundRect(ctx, CGRect(x: 132, y: trY, width: trW, height: 8), radius: 4, fill: cRule, alpha: CGFloat(cP * sAlpha))
        let fW = max(12.0, trW * CGFloat(frac))
        fillRoundRect(ctx, CGRect(x: 132, y: trY, width: fW, height: 8), radius: 4, fill: col, alpha: CGFloat(cP * sAlpha))
        // Crisp circular drafting thumb
        fillCircle(ctx, cx: 132 + fW, cy: trY + 4, r: 15, color: cInk, alpha: CGFloat(cP * sAlpha))
        fillCircle(ctx, cx: 132 + fW, cy: trY + 4, r: 6, color: cBg, alpha: CGFloat(cP * sAlpha))
        sy += 104
    }

    // Caption badge under panel
    let capP = easeOutCubic(prog(t, 10.2, 10.7))
    drawText(ctx, "Includes 17 role benchmarks + real-time utilization curve", x: 540, y: 1455, font: fMono22, color: cDim, align: .center, alpha: CGFloat(capP * sAlpha))
}

// MARK: - Scene 4: Complete Suite (11.8 – 15.3s)
func drawScene4(_ ctx: CGContext, t: Double) {
    let sAlpha = sceneWindow(t, 11.75, 15.35, fadeIn: 0.30, fadeOut: 0.30)
    if sAlpha <= 0.01 { return }

    let eP = easeOutCubic(prog(t, 11.85, 12.25))
    drawText(ctx, "ALL-IN-ONE WORKSPACE", x: 84, y: 315 + CGFloat((1 - eP) * 20), font: fMono24, color: cAmber, alpha: CGFloat(eP * sAlpha), letterSpacing: 2.5)

    let l1 = easeOutQuart(prog(t, 11.95, 12.45))
    let l2 = easeOutQuart(prog(t, 12.10, 12.60))
    drawText(ctx, "Every tool you", x: 84, y: 380 + CGFloat((1 - l1) * 35), font: fSerif, color: cInk, alpha: CGFloat(l1 * sAlpha))
    drawText(ctx, "need to get paid.", x: 84, y: 482 + CGFloat((1 - l2) * 35), font: fSerifIt, color: cGreen, alpha: CGFloat(l2 * sAlpha))

    let items: [(String, String, String, Double)] = [
        ("01", "Hourly & Day Rate", "Taxes, unpaid admin, profit buffer & live curve.", 12.25),
        ("02", "3-Tier Project Quotes", "Essential / Recommended / Signature anchors.", 12.50),
        ("03", "PDF Invoice Generator", "Crisp, zero-watermark, instant local download.", 12.75),
        ("04", "Scope Creep & Late Fees", "Protect margins + Italian Forfettario (/it/).", 13.00),
    ]

    var iy: CGFloat = 655
    for (num, title, sub, start) in items {
        let p = easeOutQuart(prog(t, start, start + 0.50))
        let offX = CGFloat((1 - p) * 36)
        fillRoundRect(ctx, CGRect(x: 84 + offX, y: iy, width: 912, height: 178), radius: 20, fill: cCard, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(p * sAlpha))
        // Left emerald accent bar
        fillRoundRect(ctx, CGRect(x: 84 + offX, y: iy + 32, width: 6, height: 114), radius: 3, fill: cGreen, alpha: CGFloat(p * sAlpha))
        drawText(ctx, num, x: 132 + offX, y: iy + 40, font: fMono32, color: cGreen, alpha: CGFloat(p * sAlpha))
        drawText(ctx, title, x: 214 + offX, y: iy + 38, font: fSans36B, color: cInk, alpha: CGFloat(p * sAlpha))
        drawText(ctx, sub, x: 214 + offX, y: iy + 100, font: fSans28, color: cMuted, alpha: CGFloat(p * sAlpha))
        iy += 206
    }

    let noteP = easeOutCubic(prog(t, 13.6, 14.1))
    drawText(ctx, "100% client-side · Zero tracking · Works offline", x: 540, y: 1515, font: fMono22, color: cDim, align: .center, alpha: CGFloat(noteP * sAlpha))
}

// MARK: - Scene 5: Outro / CTA (15.2 – 18.5s)
func drawScene5(_ ctx: CGContext, t: Double) {
    let sAlpha = sceneWindow(t, 15.15, 18.55, fadeIn: 0.35, fadeOut: 0.1)
    if sAlpha <= 0.01 { return }

    // Centered circular drafting mark matching Instagram profile avatar!
    let ringP = easeOutCubic(prog(t, 15.25, 16.05))
    let rOuter: CGFloat = 172
    let rInner: CGFloat = 154
    let mcx: CGFloat = 540
    let mcy: CGFloat = 595

    let endA = -.pi / 2 + CGFloat(ringP * .pi * 2)
    strokeCircle(ctx, cx: mcx, cy: mcy, r: rOuter, color: cRuleHi, width: 2.5, startAngle: -.pi / 2, endAngle: endA, alpha: CGFloat(sAlpha))
    strokeCircle(ctx, cx: mcx, cy: mcy, r: rInner, color: cRule, width: 1.5, startAngle: -.pi / 2, endAngle: endA, alpha: CGFloat(sAlpha))

    // Four delicate cardinal ticks
    let tickA = CGFloat(easeOutCubic(prog(t, 15.7, 16.15)) * sAlpha)
    drawLine(ctx, CGPoint(x: mcx, y: mcy - rOuter - 10), CGPoint(x: mcx, y: mcy - rInner + 6), color: cDim, width: 2, alpha: tickA)
    drawLine(ctx, CGPoint(x: mcx, y: mcy + rInner - 6), CGPoint(x: mcx, y: mcy + rOuter + 10), color: cDim, width: 2, alpha: tickA)
    drawLine(ctx, CGPoint(x: mcx - rOuter - 10, y: mcy), CGPoint(x: mcx - rInner + 6, y: mcy), color: cDim, width: 2, alpha: tickA)
    drawLine(ctx, CGPoint(x: mcx + rInner - 6, y: mcy), CGPoint(x: mcx + rOuter + 10, y: mcy), color: cDim, width: 2, alpha: tickA)

    let logoP = easeOutBack(prog(t, 15.35, 15.95))
    let dotPulse = 1.0 + 0.10 * sin(max(0, t - 16.0) * 4.5)
    drawMonogramR(ctx, cx: mcx, cy: mcy, height: 158 * CGFloat(0.88 + 0.12 * logoP), ink: cInk, accent: cGreen, alpha: CGFloat(clamp(logoP) * sAlpha), dotScale: CGFloat(dotPulse))

    // Brand name + headline
    let h1 = easeOutQuart(prog(t, 15.7, 16.2))
    let h2 = easeOutQuart(prog(t, 15.85, 16.35))
    drawText(ctx, "RATEFORGE", x: 540, y: 825 + CGFloat((1 - h1) * 18), font: fMono28, color: cMuted, align: .center, alpha: CGFloat(h1 * sAlpha), letterSpacing: 6.0)
    drawText(ctx, "Calculate your real", x: 540, y: 905 + CGFloat((1 - h1) * 32), font: fSerifLg, color: cInk, align: .center, alpha: CGFloat(h1 * sAlpha))
    drawText(ctx, "rate in 60 seconds.", x: 540, y: 1018 + CGFloat((1 - h2) * 32), font: fSerifLgIt, color: cGreen, align: .center, alpha: CGFloat(h2 * sAlpha))

    // Trust micro-strip
    let trP = easeOutCubic(prog(t, 16.1, 16.6))
    drawText(ctx, "FREE  ·  ZERO SIGNUP  ·  100% PRIVATE", x: 540, y: 1185, font: fMono22, color: cDim, align: .center, alpha: CGFloat(trP * sAlpha), letterSpacing: 1.5)

    // Primary CTA Button with light sweep shimmer
    let btnP = easeOutBack(prog(t, 16.25, 16.80))
    let bw: CGFloat = 860
    let bh: CGFloat = 128
    let bx: CGFloat = 540 - bw / 2
    let by: CGFloat = 1285 + CGFloat((1 - clamp(btnP)) * 24)
    fillRoundRect(ctx, CGRect(x: bx, y: by, width: bw, height: bh), radius: 22, fill: cInk, alpha: CGFloat(clamp(btnP) * sAlpha))
    drawText(ctx, "rateforge-theta.vercel.app", x: 540, y: by + 40, font: fMono38, color: cBg, align: .center, alpha: CGFloat(clamp(btnP) * sAlpha))

    // Subtle shimmer line moving once across the button
    let shP = prog(t, 16.9, 17.65)
    if shP > 0 && shP < 1 {
        ctx.saveGState()
        let clipPath = CGPath(roundedRect: CGRect(x: bx, y: by, width: bw, height: bh), cornerWidth: 22, cornerHeight: 22, transform: nil)
        ctx.addPath(clipPath)
        ctx.clip()
        let sx = bx - 120 + CGFloat(shP) * (bw + 240)
        ctx.setFillColor(hex("#ffffff", alpha: 0.35))
        ctx.beginPath()
        ctx.move(to: CGPoint(x: sx, y: by))
        ctx.addLine(to: CGPoint(x: sx + 70, y: by))
        ctx.addLine(to: CGPoint(x: sx + 20, y: by + bh))
        ctx.addLine(to: CGPoint(x: sx - 50, y: by + bh))
        ctx.closePath()
        ctx.fillPath()
        ctx.restoreGState()
    }

    // Bottom pulse hint
    let fP = easeOutCubic(prog(t, 16.7, 17.2))
    drawText(ctx, "TAP LINK IN BIO TO TRY IT FREE  →", x: 540, y: 1470, font: fMono24, color: cGreen, align: .center, alpha: CGFloat(fP * sAlpha), letterSpacing: 1.5)
}

// MARK: - Subtle Synthesized Audio Bed (48 kHz Stereo WAV -> AAC)
func generateAmbientAudio(to url: URL) throws {
    let sampleRate = 48000.0
    let numFrames = Int(DURATION * sampleRate)
    let channels = 2
    var pcm = [Int16](repeating: 0, count: numFrames * channels)

    // Warm Swiss studio ambient chord progression (Dm9 -> Bbmaj7 -> Fmaj7 -> Cadd9)
    let chords: [(Double, Double, [Double])] = [
        (0.0, 4.6,  [146.83, 220.00, 261.63, 329.63]), // Dm7/9 vibe
        (4.6, 9.2,  [116.54, 174.61, 220.00, 293.66]), // Bbmaj7
        (9.2, 13.8, [174.61, 220.00, 261.63, 329.63]), // Fmaj7
        (13.8, DURATION, [130.81, 196.00, 261.63, 329.63]), // C / open resolve
    ]

    // Soft scene transition whoosh/pulse timestamps + subtle slider tick clicks
    let sceneHits = [0.08, 3.40, 7.40, 11.80, 15.20]
    let uiTicks   = [1.35, 2.25, 4.35, 5.05, 5.75, 6.38, 8.20, 8.60, 9.00, 9.40, 9.80, 10.20, 10.45, 12.25, 12.50, 12.75, 13.00, 16.30]

    for i in 0..<numFrames {
        let t = Double(i) / sampleRate
        // Global gentle fade in & out
        let masterEnv = clamp(t / 0.8) * clamp((DURATION - t) / 1.4)

        var padL = 0.0
        var padR = 0.0
        for (cs, ce, freqs) in chords {
            let envIn = clamp((t - (cs - 0.5)) / 1.1)
            let envOut = clamp(((ce + 0.5) - t) / 1.1)
            let w = envIn * envOut
            if w <= 0.0001 { continue }
            for (fi, f) in freqs.enumerated() {
                let detune = fi % 2 == 0 ? 1.0012 : 0.9988
                let breathe = 0.85 + 0.15 * sin(2.0 * .pi * 0.22 * t + Double(fi))
                let sL = sin(2.0 * .pi * f * t) * 0.55 + sin(2.0 * .pi * (f * 2.0) * t) * 0.08
                let sR = sin(2.0 * .pi * (f * detune) * t) * 0.55 + sin(2.0 * .pi * (f * 2.0 * detune) * t) * 0.08
                let amp = (fi == 0 ? 0.055 : 0.032) * w * breathe
                padL += sL * amp
                padR += sR * amp
            }
        }

        // Soft low felt-piano/sub thump on scene cuts
        var fx = 0.0
        for hit in sceneHits {
            let dt = t - hit
            if dt >= 0 && dt < 0.55 {
                let env = exp(-dt * 7.5) * clamp(dt / 0.008)
                let freq = 62.0 + 42.0 * exp(-dt * 18.0)
                fx += sin(2.0 * .pi * freq * dt) * env * 0.16
            }
        }

        // Subtle crisp drafting-pen ticks on animated counters/cards
        for tk in uiTicks {
            let dt = t - tk
            if dt >= 0 && dt < 0.06 {
                let env = exp(-dt * 95.0) * clamp(dt / 0.0015)
                fx += sin(2.0 * .pi * 1120.0 * dt) * env * 0.035
            }
        }

        let left  = max(-0.92, min(0.92, (padL + fx) * masterEnv))
        let right = max(-0.92, min(0.92, (padR + fx) * masterEnv))
        pcm[i * 2]     = Int16(left * 32767.0)
        pcm[i * 2 + 1] = Int16(right * 32767.0)
    }

    // Write standard 16-bit PCM WAV header
    var data = Data()
    let byteRate = UInt32(sampleRate) * UInt32(channels * 2)
    let dataSize = UInt32(pcm.count * 2)
    func appendASCII(_ s: String) { data.append(s.data(using: .ascii)!) }
    func appendU32(_ v: UInt32) { var le = v.littleEndian; data.append(Data(bytes: &le, count: 4)) }
    func appendU16(_ v: UInt16) { var le = v.littleEndian; data.append(Data(bytes: &le, count: 2)) }

    appendASCII("RIFF")
    appendU32(36 + dataSize)
    appendASCII("WAVE")
    appendASCII("fmt ")
    appendU32(16)
    appendU16(1) // PCM
    appendU16(UInt16(channels))
    appendU32(UInt32(sampleRate))
    appendU32(byteRate)
    appendU16(UInt16(channels * 2))
    appendU16(16)
    appendASCII("data")
    appendU32(dataSize)
    pcm.withUnsafeBufferPointer { ptr in
        data.append(UnsafeBufferPointer(start: UnsafeRawPointer(ptr.baseAddress!).assumingMemoryBound(to: UInt8.self), count: Int(dataSize)))
    }
    try data.write(to: url)
}

// MARK: - Render Video Frames via AVAssetWriter
func renderVideo() throws {
    try? FileManager.default.removeItem(at: tempSilentURL)
    let writer = try AVAssetWriter(outputURL: tempSilentURL, fileType: .mp4)
    let videoSettings: [String: Any] = [
        AVVideoCodecKey: AVVideoCodecType.h264,
        AVVideoWidthKey: W,
        AVVideoHeightKey: H,
        AVVideoCompressionPropertiesKey: [
            AVVideoAverageBitRateKey: 4_500_000,
            AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
            AVVideoMaxKeyFrameIntervalKey: 30,
        ]
    ]
    let input = AVAssetWriterInput(mediaType: .video, outputSettings: videoSettings)
    input.expectsMediaDataInRealTime = false

    let adaptor = AVAssetWriterInputPixelBufferAdaptor(
        assetWriterInput: input,
        sourcePixelBufferAttributes: [
            kCVPixelBufferPixelFormatTypeKey as String: Int(kCVPixelFormatType_32ARGB),
            kCVPixelBufferWidthKey as String: W,
            kCVPixelBufferHeightKey as String: H,
        ]
    )

    guard writer.canAdd(input) else { throw NSError(domain: "rf", code: 1) }
    writer.add(input)
    guard writer.startWriting() else { throw writer.error ?? NSError(domain: "rf", code: 2) }
    writer.startSession(atSourceTime: .zero)

    let rgbSpace = CGColorSpaceCreateDeviceRGB()

    for frameIdx in 0..<TOTAL_FRAMES {
        while !input.isReadyForMoreMediaData {
            Thread.sleep(forTimeInterval: 0.002)
        }
        var maybeBuf: CVPixelBuffer?
        let status = CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &maybeBuf)
        guard status == kCVReturnSuccess, let pb = maybeBuf else {
            throw NSError(domain: "rf", code: 3)
        }

        CVPixelBufferLockBaseAddress(pb, [])
        if let base = CVPixelBufferGetBaseAddress(pb) {
            let bpr = CVPixelBufferGetBytesPerRow(pb)
            if let ctx = CGContext(
                data: base,
                width: W,
                height: H,
                bitsPerComponent: 8,
                bytesPerRow: bpr,
                space: rgbSpace,
                bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue
            ) {
                // Flip coordinate space to top-left (0,0)
                ctx.translateBy(x: 0, y: CGFloat(H))
                ctx.scaleBy(x: 1, y: -1)

                let t = Double(frameIdx) / Double(FPS)
                let sceneIdx: Int = t < 3.4 ? 1 : t < 7.4 ? 2 : t < 11.8 ? 3 : t < 15.2 ? 4 : 5

                drawChrome(ctx, t: t, sceneIdx: sceneIdx)
                drawScene1(ctx, t: t)
                drawScene2(ctx, t: t)
                drawScene3(ctx, t: t)
                drawScene4(ctx, t: t)
                drawScene5(ctx, t: t)
            }
        }
        CVPixelBufferUnlockBaseAddress(pb, [])

        let pts = CMTime(value: Int64(frameIdx), timescale: FPS)
        if !adaptor.append(pb, withPresentationTime: pts) {
            throw writer.error ?? NSError(domain: "rf", code: 4)
        }
    }

    input.markAsFinished()
    let sem = DispatchSemaphore(value: 0)
    writer.finishWriting { sem.signal() }
    sem.wait()
    if writer.status != .completed {
        throw writer.error ?? NSError(domain: "rf", code: 5)
    }
}

// MARK: - Mux Video + Synthesized Audio into Final MP4
func muxFinal() throws {
    try? FileManager.default.removeItem(at: outVideoURL)
    let comp = AVMutableComposition()
    let vAsset = AVURLAsset(url: tempSilentURL)
    let aAsset = AVURLAsset(url: tempAudioURL)

    let vDur = vAsset.duration
    guard let vTrack = vAsset.tracks(withMediaType: .video).first,
          let cVTrack = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid) else {
        throw NSError(domain: "rf", code: 10)
    }
    try cVTrack.insertTimeRange(CMTimeRange(start: .zero, duration: vDur), of: vTrack, at: .zero)

    if let aTrack = aAsset.tracks(withMediaType: .audio).first,
       let cATrack = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid) {
        let dur = CMTimeMinimum(vDur, aAsset.duration)
        try cATrack.insertTimeRange(CMTimeRange(start: .zero, duration: dur), of: aTrack, at: .zero)
    }

    guard let exporter = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetHighestQuality) else {
        throw NSError(domain: "rf", code: 11)
    }
    exporter.outputURL = outVideoURL
    exporter.outputFileType = .mp4
    exporter.shouldOptimizeForNetworkUse = true

    let sem = DispatchSemaphore(value: 0)
    exporter.exportAsynchronously { sem.signal() }
    sem.wait()
    if exporter.status != .completed {
        throw exporter.error ?? NSError(domain: "rf", code: 12)
    }

    try? FileManager.default.removeItem(at: tempSilentURL)
    try? FileManager.default.removeItem(at: tempAudioURL)
}

print("1/3 Synthesizing subtle ambient audio bed (48 kHz stereo)...")
try generateAmbientAudio(to: tempAudioURL)
print("2/3 Rendering \(TOTAL_FRAMES) frames (\(W)x\(H) @ \(FPS)fps, \(DURATION)s)...")
let t0 = Date()
try renderVideo()
print(String(format: "    Frames rendered in %.1fs", Date().timeIntervalSince(t0)))
print("3/3 Muxing final H.264 + AAC MP4...")
try muxFinal()
let attrs = try FileManager.default.attributesOfItem(atPath: outVideoURL.path)
let sizeMB = Double((attrs[.size] as? Int64) ?? 0) / (1024.0 * 1024.0)
print(String(format: "DONE -> %@ (%.2f MB)", outVideoURL.path, sizeMB))
