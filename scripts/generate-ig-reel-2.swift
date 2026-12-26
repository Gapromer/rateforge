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
let DURATION: Double = 34.4
let TOTAL_FRAMES = Int(DURATION * Double(FPS))

let projectRoot = CommandLine.arguments.count > 1
    ? URL(fileURLWithPath: CommandLine.arguments[1])
    : URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let masterAudioURL = CommandLine.arguments.count > 2
    ? URL(fileURLWithPath: CommandLine.arguments[2])
    : URL(fileURLWithPath: "/tmp/rf_vo2/master.wav")

let outDir = projectRoot.appendingPathComponent("marketing/instagram")
try? FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)
let outVideoURL = outDir.appendingPathComponent("rateforge-3tier-reel.mp4")
let tempSilentURL = FileManager.default.temporaryDirectory.appendingPathComponent("rf2_silent_\(UUID().uuidString).mp4")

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
let cAmberBg = hex("#241b0c")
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

// MARK: - Fonts
func ctfont(_ name: String, size: CGFloat) -> CTFont {
    return CTFontCreateWithName(name as CFString, size, nil)
}

let fSerif     = ctfont("Georgia", size: 84)
let fSerifIt   = ctfont("Georgia-Italic", size: 84)
let fSerifLg   = ctfont("Georgia", size: 94)
let fSerifLgIt = ctfont("Georgia-Italic", size: 94)
let fMono20    = ctfont("Menlo-Bold", size: 20)
let fMono22    = ctfont("Menlo-Bold", size: 22)
let fMono24    = ctfont("Menlo-Bold", size: 24)
let fMono28    = ctfont("Menlo-Bold", size: 28)
let fMono32    = ctfont("Menlo-Bold", size: 32)
let fMono38    = ctfont("Menlo-Bold", size: 38)
let fMono44    = ctfont("Menlo-Bold", size: 44)
let fMono52    = ctfont("Menlo-Bold", size: 52)
let fMono86    = ctfont("Menlo-Bold", size: 86)
let fSans26    = ctfont("HelveticaNeue", size: 26)
let fSans28    = ctfont("HelveticaNeue", size: 28)
let fSans30    = ctfont("HelveticaNeue-Medium", size: 30)
let fSans30B   = ctfont("HelveticaNeue-Bold", size: 30)
let fSans32B   = ctfont("HelveticaNeue-Bold", size: 32)
let fSans34    = ctfont("HelveticaNeue", size: 34)
let fSans36B   = ctfont("HelveticaNeue-Bold", size: 36)

func measureWidth(_ text: String, font: CTFont) -> CGFloat {
    let attrs: [NSAttributedString.Key: Any] = [NSAttributedString.Key(kCTFontAttributeName as String): font]
    let line = CTLineCreateWithAttributedString(NSAttributedString(string: text, attributes: attrs))
    var a: CGFloat = 0, d: CGFloat = 0, l: CGFloat = 0
    return CGFloat(CTLineGetTypographicBounds(line, &a, &d, &l))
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
    let line = CTLineCreateWithAttributedString(NSAttributedString(string: text, attributes: attrs))
    var ascent: CGFloat = 0, descent: CGFloat = 0, leading: CGFloat = 0
    let w = CGFloat(CTLineGetTypographicBounds(line, &ascent, &descent, &leading))
    var drawX = x
    if align == .center { drawX = x - w / 2.0 }
    else if align == .right { drawX = x - w }
    ctx.saveGState()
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

// Monogram "R." matching Instagram avatar
func drawMonogramR(_ ctx: CGContext, cx: CGFloat, cy: CGFloat, height: CGFloat, ink: CGColor, accent: CGColor, alpha: CGFloat = 1.0, dotScale: CGFloat = 1.0) {
    if alpha <= 0.005 { return }
    ctx.saveGState()
    ctx.setAlpha(alpha)
    let unit = height / 26.0
    let ox = cx - 16.0 * unit
    let oy = cy - 13.0 * unit
    func pt(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: ox + x * unit, y: oy + y * unit) }
    func rc(_ x1: CGFloat, _ y1: CGFloat, _ x2: CGFloat, _ y2: CGFloat) -> CGRect {
        CGRect(x: ox + x1 * unit, y: oy + y1 * unit, width: (x2 - x1) * unit, height: (y2 - y1) * unit)
    }
    ctx.setFillColor(ink)
    ctx.fill(rc(0, 0, 6.2, 26))
    ctx.fill(rc(5.8, 0, 15.2, 5.2))
    ctx.fill(rc(5.8, 10.6, 15.2, 15.8))
    let bc = pt(15.2, 7.9)
    ctx.beginPath()
    ctx.move(to: bc)
    ctx.addArc(center: bc, radius: 7.9 * unit, startAngle: -.pi / 2, endAngle: .pi / 2, clockwise: false)
    ctx.closePath()
    ctx.fillPath()
    ctx.beginPath()
    ctx.move(to: pt(10.8, 15.0))
    ctx.addLine(to: pt(17.4, 13.4))
    ctx.addLine(to: pt(25.4, 26.0))
    ctx.addLine(to: pt(18.2, 26.0))
    ctx.closePath()
    ctx.fillPath()

    ctx.setFillColor(cBg)
    ctx.fill(rc(6.2, 5.2, 15.4, 10.6))
    ctx.beginPath()
    ctx.move(to: bc)
    ctx.addArc(center: bc, radius: 2.7 * unit, startAngle: -.pi / 2, endAngle: .pi / 2, clockwise: false)
    ctx.closePath()
    ctx.fillPath()

    let dc = pt(29.2, 22.8)
    let dr = 3.25 * unit * dotScale
    ctx.setFillColor(accent)
    ctx.fillEllipse(in: CGRect(x: dc.x - dr, y: dc.y - dr, width: dr * 2, height: dr * 2))
    ctx.restoreGState()
}

// Live synced subtitle pill inside IG safe zone
let captions: [(Double, Double, String)] = [
    (0.18, 2.05, "Sending one flat quote?"),
    (2.05, 5.82, "It becomes a yes-or-no negotiation."),
    (6.18, 8.65, "Give clients three clear choices:"),
    (8.65, 10.86, "Essential · Recommended · Signature"),
    (11.22, 14.95, "On a $6,000 project: Essential = $5,100."),
    (14.95, 18.25, "Signature anchors high at $8,100."),
    (18.25, 20.66, "Most clients pick the middle option."),
    (21.02, 23.85, "Lock in 50% upfront + a risk buffer."),
    (23.85, 26.28, "Copy your proposal email in one click."),
    (26.68, 30.25, "Build your 3-tier quote free at RateForge."),
    (30.25, 33.70, "No signup · Zero watermarks · Link in bio."),
]

func drawCaption(_ ctx: CGContext, t: Double) {
    for (s, e, txt) in captions {
        if t >= s && t <= e {
            let a = min(easeOutCubic(prog(t, s, s + 0.16)), easeOutCubic(1.0 - prog(t, e - 0.16, e)))
            let w = measureWidth(txt, font: fSans30B) + 56
            let bx = 540 - w / 2
            let by: CGFloat = 1580
            fillRoundRect(ctx, CGRect(x: bx, y: by, width: w, height: 64), radius: 14, fill: hex("#151512", alpha: 0.94), stroke: cRuleHi, lineWidth: 1.5, alpha: CGFloat(a))
            drawText(ctx, txt, x: 540, y: by + 16, font: fSans30B, color: cInk, align: .center, alpha: CGFloat(a))
            break
        }
    }
}

func sceneWindow(_ t: Double, _ start: Double, _ end: Double, fadeIn: Double = 0.28, fadeOut: Double = 0.28) -> Double {
    let a = prog(t, start, start + fadeIn)
    let b = 1.0 - prog(t, end - fadeOut, end)
    return min(easeOutCubic(a), easeOutCubic(b))
}

func drawChrome(_ ctx: CGContext, t: Double, sceneIdx: Int) {
    ctx.setFillColor(cBg)
    ctx.fill(CGRect(x: 0, y: 0, width: W, height: H))

    // Subtle moving dot grid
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

    let pad: CGFloat = 46
    let topY: CGFloat = 110
    let botY: CGFloat = CGFloat(H) - 110
    let rightX: CGFloat = CGFloat(W) - pad
    let frameP = CGFloat(easeOutCubic(prog(t, 0.0, 0.45)))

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

    let headerAlpha = CGFloat(easeOutCubic(prog(t, 0.08, 0.42)))
    let headY: CGFloat = 148
    if sceneIdx < 5 {
        fillRoundRect(ctx, CGRect(x: 82, y: headY, width: 48, height: 48), radius: 10, fill: cInk, alpha: headerAlpha)
        drawText(ctx, "R.", x: 106, y: headY + 10, font: fMono24, color: cBg, align: .center, alpha: headerAlpha)
        drawText(ctx, "RateForge", x: 146, y: headY + 9, font: fSans30, color: cInk, alpha: headerAlpha)
    }

    // Subtle animated audio indicator dots next to chapter
    let pulse = 0.5 + 0.5 * sin(t * 9.0)
    for bi in 0..<3 {
        let bh: CGFloat = 8 + CGFloat(pulse * (bi == 1 ? 14 : 7) + (bi == 1 ? 4 : 2))
        fillRoundRect(ctx, CGRect(x: 820 + CGFloat(bi * 10), y: headY + 24 - bh / 2, width: 5, height: bh), radius: 2.5, fill: cGreen, alpha: headerAlpha * 0.85)
    }

    let idxStr = String(format: "0%d / 05", sceneIdx)
    drawText(ctx, idxStr, x: rightX - 36, y: headY + 13, font: fMono22, color: cDim, align: .right, alpha: headerAlpha, letterSpacing: 1.5)
    drawLine(ctx, CGPoint(x: pad, y: 222), CGPoint(x: rightX, y: 222), color: cRule, width: 1.5, alpha: headerAlpha)

    // Bottom progress bar + URL
    drawLine(ctx, CGPoint(x: pad, y: botY - 82), CGPoint(x: rightX, y: botY - 82), color: cRule, width: 1.5, alpha: headerAlpha)
    let pFrac = CGFloat(clamp(t / DURATION))
    drawLine(ctx, CGPoint(x: pad, y: botY - 82), CGPoint(x: pad + (rightX - pad) * pFrac, y: botY - 82), color: cGreen, width: 3.0, alpha: headerAlpha)

    drawText(ctx, "rateforge-theta.vercel.app", x: 82, y: botY - 56, font: fMono22, color: cMuted, alpha: headerAlpha)
    let rt = sceneIdx == 5 ? "LINK IN BIO  →" : "QUOTE STRATEGY"
    drawText(ctx, rt, x: rightX - 36, y: botY - 56, font: fMono22, color: sceneIdx == 5 ? cGreen : cDim, align: .right, alpha: headerAlpha)
}

// MARK: - Scene 1: The Flat Quote Trap (0.0 – 6.0s)
func drawScene1(_ ctx: CGContext, t: Double) {
    let sAlpha = sceneWindow(t, 0.0, 6.05, fadeIn: 0.18, fadeOut: 0.28)
    if sAlpha <= 0.01 { return }

    let eP = easeOutCubic(prog(t, 0.12, 0.50))
    drawText(ctx, "FREELANCE PRICING MISTAKE #2", x: 84, y: 345 + CGFloat((1 - eP) * 18), font: fMono24, color: cAmber, alpha: CGFloat(eP * sAlpha), letterSpacing: 2.2)

    let l1 = easeOutQuart(prog(t, 0.22, 0.72))
    let l2 = easeOutQuart(prog(t, 0.38, 0.88))
    let l3 = easeOutQuart(prog(t, 0.54, 1.04))
    drawText(ctx, "Stop sending", x: 84, y: 418 + CGFloat((1 - l1) * 38), font: fSerifLg, color: cInk, alpha: CGFloat(l1 * sAlpha))
    drawText(ctx, "one flat quote", x: 84, y: 530 + CGFloat((1 - l2) * 38), font: fSerifLg, color: cInk, alpha: CGFloat(l2 * sAlpha))
    drawText(ctx, "to every client.", x: 84, y: 642 + CGFloat((1 - l3) * 38), font: fSerifLgIt, color: cRed, alpha: CGFloat(l3 * sAlpha))

    // Lonely single quote card
    let cP = easeOutQuart(prog(t, 0.95, 1.55))
    let cy: CGFloat = 860 + CGFloat((1 - cP) * 50)
    fillRoundRect(ctx, CGRect(x: 84, y: cy, width: 912, height: 320), radius: 24, fill: cCard, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(cP * sAlpha))
    fillRoundRect(ctx, CGRect(x: 84, y: cy, width: 912, height: 7), radius: 3, fill: cRed, alpha: CGFloat(cP * sAlpha))

    drawText(ctx, "PROPOSAL  ·  SINGLE OPTION", x: 132, y: cy + 48, font: fMono22, color: cDim, alpha: CGFloat(cP * sAlpha), letterSpacing: 1.5)
    drawText(ctx, "$6,000", x: 132, y: cy + 105, font: fMono86, color: cInk, alpha: CGFloat(cP * sAlpha))
    drawText(ctx, "One scope. One price. Zero alternatives.", x: 132, y: cy + 225, font: fSans30, color: cMuted, alpha: CGFloat(cP * sAlpha))

    // Binary Yes / No tension bar pops in synced to vo1 line 2 (~2.05s)
    let splitP = easeOutBack(prog(t, 2.15, 2.65))
    if splitP > 0.01 {
        let by: CGFloat = 1245
        fillRoundRect(ctx, CGRect(x: 84, y: by, width: 440, height: 145), radius: 20, fill: cEmBg, stroke: cGreen, lineWidth: 2, alpha: CGFloat(clamp(splitP) * sAlpha))
        drawText(ctx, "YES", x: 304, y: by + 36, font: fMono44, color: cGreen, align: .center, alpha: CGFloat(clamp(splitP) * sAlpha))
        drawText(ctx, "Rarely happens on 1st try", x: 304, y: by + 95, font: fSans26, color: cMuted, align: .center, alpha: CGFloat(clamp(splitP) * sAlpha))

        fillRoundRect(ctx, CGRect(x: 556, y: by, width: 440, height: 145), radius: 20, fill: cRedBg, stroke: cRed, lineWidth: 2, alpha: CGFloat(clamp(splitP) * sAlpha))
        drawText(ctx, "NO", x: 776, y: by + 36, font: fMono44, color: cRed, align: .center, alpha: CGFloat(clamp(splitP) * sAlpha))
        drawText(ctx, "\"Too expensive, sorry.\"", x: 776, y: by + 95, font: fSans26, color: cMuted, align: .center, alpha: CGFloat(clamp(splitP) * sAlpha))

        // Strike through single price feeling
        let stP = easeOutCubic(prog(t, 3.2, 3.7))
        if stP > 0.01 {
            drawLine(ctx, CGPoint(x: 126, y: cy + 148), CGPoint(x: 126 + CGFloat(395 * stP), y: cy + 148), color: cRed, width: 7, alpha: CGFloat(sAlpha))
        }
    }
}

// MARK: - Scene 2: The 3-Tier Flip (6.0 – 11.05s)
func drawScene2(_ ctx: CGContext, t: Double) {
    let sAlpha = sceneWindow(t, 5.95, 11.10, fadeIn: 0.28, fadeOut: 0.28)
    if sAlpha <= 0.01 { return }

    let eP = easeOutCubic(prog(t, 6.08, 6.45))
    drawText(ctx, "THE ANCHOR FRAMEWORK", x: 84, y: 315 + CGFloat((1 - eP) * 18), font: fMono24, color: cGreen, alpha: CGFloat(eP * sAlpha), letterSpacing: 2.2)

    let l1 = easeOutQuart(prog(t, 6.18, 6.68))
    let l2 = easeOutQuart(prog(t, 6.32, 6.82))
    drawText(ctx, "Give every client", x: 84, y: 382 + CGFloat((1 - l1) * 32), font: fSerif, color: cInk, alpha: CGFloat(l1 * sAlpha))
    drawText(ctx, "three clear choices.", x: 84, y: 484 + CGFloat((1 - l2) * 32), font: fSerifIt, color: cGreen, alpha: CGFloat(l2 * sAlpha))

    // Exact cues matching vo2: "Essential" (~8.45), "Recommended" (~9.15), "Signature" (~9.85)
    let tiers: [(String, String, String, String, Double, CGColor, CGColor)] = [
        ("01", "Essential", "Lean Scope · 0.85×", "Core deliverables, standard timeline, 1 revision.", 7.95, cMuted, cRuleHi),
        ("02", "Recommended", "Most Popular · 1.00×", "Full scope, QA testing, docs & 2 revision rounds.", 8.70, cGreen, cGreen),
        ("03", "Signature", "Anchor High · 1.35×", "Priority SLA, workshop & 30-day support.", 9.45, cAmber, cAmber),
    ]

    var ty: CGFloat = 670
    for (num, name, tag, desc, start, col, bd) in tiers {
        let p = easeOutBack(prog(t, start, start + 0.50))
        let offY = CGFloat((1 - clamp(p)) * 42)
        let bg = num == "02" ? cEmBg : (num == "03" ? cAmberBg : cCard)
        fillRoundRect(ctx, CGRect(x: 84, y: ty + offY, width: 912, height: 225), radius: 22, fill: bg, stroke: bd, lineWidth: num == "02" ? 3 : 2, alpha: CGFloat(clamp(p) * sAlpha))
        fillRoundRect(ctx, CGRect(x: 84, y: ty + offY + 34, width: 7, height: 157), radius: 3.5, fill: col, alpha: CGFloat(clamp(p) * sAlpha))

        drawText(ctx, num, x: 132, y: ty + offY + 42, font: fMono32, color: col, alpha: CGFloat(clamp(p) * sAlpha))
        drawText(ctx, name, x: 212, y: ty + offY + 36, font: fSans36B, color: cInk, alpha: CGFloat(clamp(p) * sAlpha))
        drawText(ctx, tag.uppercased(), x: 952, y: ty + offY + 46, font: fMono20, color: col, align: .right, alpha: CGFloat(clamp(p) * sAlpha), letterSpacing: 1.0)
        drawLine(ctx, CGPoint(x: 132, y: ty + offY + 114), CGPoint(x: 952, y: ty + offY + 114), color: cRule, width: 1.5, alpha: CGFloat(clamp(p) * sAlpha))
        drawText(ctx, desc, x: 132, y: ty + offY + 142, font: fSans28, color: cMuted, alpha: CGFloat(clamp(p) * sAlpha))
        ty += 265
    }
}

// MARK: - Scene 3: Exact $6,000 Anchor Math (11.05 – 20.85s)
func drawScene3(_ ctx: CGContext, t: Double) {
    let sAlpha = sceneWindow(t, 11.00, 20.90, fadeIn: 0.28, fadeOut: 0.28)
    if sAlpha <= 0.01 { return }

    let eP = easeOutCubic(prog(t, 11.15, 11.55))
    drawText(ctx, "BASE PROJECT  ·  $6,000", x: 84, y: 295 + CGFloat((1 - eP) * 18), font: fMono24, color: cGreen, alpha: CGFloat(eP * sAlpha), letterSpacing: 2.2)

    let l1 = easeOutQuart(prog(t, 11.25, 11.75))
    let l2 = easeOutQuart(prog(t, 11.40, 11.90))
    drawText(ctx, "Watch how the", x: 84, y: 358 + CGFloat((1 - l1) * 30), font: fSerif, color: cInk, alpha: CGFloat(l1 * sAlpha))
    drawText(ctx, "anchor shifts value.", x: 84, y: 458 + CGFloat((1 - l2) * 30), font: fSerifIt, color: cGreen, alpha: CGFloat(l2 * sAlpha))

    // Voice highlights:
    // Essential ($5,100) highlighted 12.9 -> 15.1
    // Signature ($8,100) highlighted 15.3 -> 18.2
    // Recommended ($6,000) spotlight 18.2 -> 20.8
    let hiEss = prog(t, 12.9, 13.3) * (1.0 - prog(t, 15.0, 15.5))
    let hiSig = prog(t, 15.2, 15.6) * (1.0 - prog(t, 18.0, 18.4))
    let hiRec = easeOutCubic(prog(t, 18.1, 18.6))

    struct Row {
        let name: String
        let mult: String
        let price: String
        let dep: String
        let sub: String
        let barFrac: CGFloat
        let accent: CGColor
        let hi: Double
        let badge: String?
    }

    let rows: [Row] = [
        Row(name: "Essential", mult: "0.85×", price: "$5,100", dep: "$2,550 deposit", sub: "Lean scope · 1 revision round", barFrac: 0.63, accent: cMuted, hi: hiEss, badge: nil),
        Row(name: "Recommended", mult: "1.00×", price: "$6,000", dep: "$3,000 deposit", sub: "Full scope + QA + 2 revisions", barFrac: 0.74, accent: cGreen, hi: hiRec, badge: "MOST PICKED"),
        Row(name: "Signature", mult: "1.35×", price: "$8,100", dep: "$4,050 deposit", sub: "Priority SLA + 30-day support", barFrac: 1.00, accent: cAmber, hi: hiSig, badge: "ANCHOR HIGH"),
    ]

    var ry: CGFloat = 620
    for (idx, r) in rows.enumerated() {
        let enter = easeOutQuart(prog(t, 11.6 + Double(idx) * 0.22, 12.1 + Double(idx) * 0.22))
        let offY = CGFloat((1 - enter) * 32)
        let isRecPop = (idx == 1 && hiRec > 0.1)
        let isSigPop = (idx == 2 && hiSig > 0.1)
        let isEssPop = (idx == 0 && hiEss > 0.1)
        let active = r.hi > 0.08
        let border = isRecPop ? cGreen : (isSigPop ? cAmber : (isEssPop ? cInk : cRuleHi))
        let bg = isRecPop ? cEmBg : (isSigPop ? cAmberBg : cCard)
        let lw: CGFloat = active ? 3.5 : 1.5
        let dimOthers: CGFloat = (hiRec > 0.4 && idx != 1) ? CGFloat(1.0 - 0.38 * hiRec) : 1.0

        fillRoundRect(ctx, CGRect(x: 84, y: ry + offY, width: 912, height: 245), radius: 22, fill: bg, stroke: border, lineWidth: lw, alpha: CGFloat(enter * sAlpha) * dimOthers)

        drawText(ctx, r.name.uppercased(), x: 132, y: ry + offY + 38, font: fMono24, color: active ? r.accent : cMuted, alpha: CGFloat(enter * sAlpha) * dimOthers, letterSpacing: 1.5)

        if let b = r.badge {
            let bw: CGFloat = 186
            let bx: CGFloat = 952 - bw
            let bCol = idx == 1 ? cGreen : cAmber
            fillRoundRect(ctx, CGRect(x: bx, y: ry + offY + 30, width: bw, height: 42), radius: 8, fill: idx == 1 ? hex("#164030") : hex("#33240d"), stroke: bCol, lineWidth: 1.5, alpha: CGFloat(enter * sAlpha) * dimOthers)
            drawText(ctx, b, x: bx + bw / 2, y: ry + offY + 41, font: fMono20, color: bCol, align: .center, alpha: CGFloat(enter * sAlpha) * dimOthers)
        } else {
            drawText(ctx, r.mult, x: 952, y: ry + offY + 38, font: fMono24, color: cDim, align: .right, alpha: CGFloat(enter * sAlpha) * dimOthers)
        }

        drawText(ctx, r.price, x: 132, y: ry + offY + 86, font: fMono52, color: cInk, alpha: CGFloat(enter * sAlpha) * dimOthers)
        drawText(ctx, r.dep, x: 952, y: ry + offY + 104, font: fMono22, color: active ? r.accent : cDim, align: .right, alpha: CGFloat(enter * sAlpha) * dimOthers)

        // Proportional visual anchor bar
        let barW: CGFloat = 820
        fillRoundRect(ctx, CGRect(x: 132, y: ry + offY + 162, width: barW, height: 10), radius: 5, fill: cCardAlt, alpha: CGFloat(enter * sAlpha) * dimOthers)
        let fillAnim = easeOutCubic(prog(t, 12.0 + Double(idx) * 0.25, 13.0 + Double(idx) * 0.25))
        fillRoundRect(ctx, CGRect(x: 132, y: ry + offY + 162, width: barW * r.barFrac * CGFloat(fillAnim), height: 10), radius: 5, fill: r.accent, alpha: CGFloat(enter * sAlpha) * dimOthers)

        drawText(ctx, r.sub, x: 132, y: ry + offY + 190, font: fSans26, color: cMuted, alpha: CGFloat(enter * sAlpha) * dimOthers)
        ry += 280
    }

    // Bottom insight badge pops in as vo3 finishes
    let iP = easeOutBack(prog(t, 18.4, 18.95))
    if iP > 0.01 {
        drawText(ctx, "Clients compare options — not your rate vs. $0.", x: 540, y: 1478, font: fMono22, color: cGreen, align: .center, alpha: CGFloat(clamp(iP) * sAlpha))
    }
}

// MARK: - Scene 4: Safeguards & Export (20.85 – 26.50s)
func drawScene4(_ ctx: CGContext, t: Double) {
    let sAlpha = sceneWindow(t, 20.80, 26.55, fadeIn: 0.28, fadeOut: 0.28)
    if sAlpha <= 0.01 { return }

    let eP = easeOutCubic(prog(t, 20.92, 21.30))
    drawText(ctx, "BUILT-IN PROTECTION", x: 84, y: 315 + CGFloat((1 - eP) * 18), font: fMono24, color: cAmber, alpha: CGFloat(eP * sAlpha), letterSpacing: 2.2)

    let l1 = easeOutQuart(prog(t, 21.02, 21.52))
    let l2 = easeOutQuart(prog(t, 21.16, 21.66))
    drawText(ctx, "Send it with", x: 84, y: 382 + CGFloat((1 - l1) * 32), font: fSerif, color: cInk, alpha: CGFloat(l1 * sAlpha))
    drawText(ctx, "zero guesswork.", x: 84, y: 484 + CGFloat((1 - l2) * 32), font: fSerifIt, color: cGreen, alpha: CGFloat(l2 * sAlpha))

    let cards: [(String, String, String, Double, CGColor)] = [
        ("50%", "Upfront Deposit", "Collect $3,000 before opening a single file.", 21.45, cGreen),
        ("+15%", "Complexity Buffer", "Protects margin when revisions expand.", 22.75, cAmber),
        ("1-CLK", "Proposal Email", "Copy formatted 3-tier pitch or print PDF.", 24.00, cInk),
    ]

    var cy: CGFloat = 670
    for (badge, title, sub, start, col) in cards {
        let p = easeOutQuart(prog(t, start, start + 0.50))
        let offX = CGFloat((1 - p) * 42)
        fillRoundRect(ctx, CGRect(x: 84 + offX, y: cy, width: 912, height: 225), radius: 22, fill: cCard, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(p * sAlpha))
        fillRoundRect(ctx, CGRect(x: 126 + offX, y: cy + 50, width: 170, height: 125), radius: 16, fill: cCardAlt, stroke: col, lineWidth: 2, alpha: CGFloat(p * sAlpha))
        drawText(ctx, badge, x: 211 + offX, y: cy + 92, font: fMono38, color: col, align: .center, alpha: CGFloat(p * sAlpha))

        drawText(ctx, title, x: 334 + offX, y: cy + 62, font: fSans36B, color: cInk, alpha: CGFloat(p * sAlpha))
        drawText(ctx, sub, x: 334 + offX, y: cy + 124, font: fSans28, color: cMuted, alpha: CGFloat(p * sAlpha))
        cy += 268
    }
}

// MARK: - Scene 5: Outro / CTA (26.50 – 34.40s)
func drawScene5(_ ctx: CGContext, t: Double) {
    let sAlpha = sceneWindow(t, 26.45, 34.45, fadeIn: 0.32, fadeOut: 0.1)
    if sAlpha <= 0.01 { return }

    let ringP = easeOutCubic(prog(t, 26.55, 27.35))
    let rOuter: CGFloat = 172
    let rInner: CGFloat = 154
    let mcx: CGFloat = 540
    let mcy: CGFloat = 580

    let endA = -.pi / 2 + CGFloat(ringP * .pi * 2)
    strokeCircle(ctx, cx: mcx, cy: mcy, r: rOuter, color: cRuleHi, width: 2.5, startAngle: -.pi / 2, endAngle: endA, alpha: CGFloat(sAlpha))
    strokeCircle(ctx, cx: mcx, cy: mcy, r: rInner, color: cRule, width: 1.5, startAngle: -.pi / 2, endAngle: endA, alpha: CGFloat(sAlpha))

    let tickA = CGFloat(easeOutCubic(prog(t, 27.0, 27.45)) * sAlpha)
    drawLine(ctx, CGPoint(x: mcx, y: mcy - rOuter - 10), CGPoint(x: mcx, y: mcy - rInner + 6), color: cDim, width: 2, alpha: tickA)
    drawLine(ctx, CGPoint(x: mcx, y: mcy + rInner - 6), CGPoint(x: mcx, y: mcy + rOuter + 10), color: cDim, width: 2, alpha: tickA)
    drawLine(ctx, CGPoint(x: mcx - rOuter - 10, y: mcy), CGPoint(x: mcx - rInner + 6, y: mcy), color: cDim, width: 2, alpha: tickA)
    drawLine(ctx, CGPoint(x: mcx + rInner - 6, y: mcy), CGPoint(x: mcx + rOuter + 10, y: mcy), color: cDim, width: 2, alpha: tickA)

    let logoP = easeOutBack(prog(t, 26.65, 27.25))
    let dotPulse = 1.0 + 0.10 * sin(max(0, t - 27.3) * 4.5)
    drawMonogramR(ctx, cx: mcx, cy: mcy, height: 158 * CGFloat(0.88 + 0.12 * logoP), ink: cInk, accent: cGreen, alpha: CGFloat(clamp(logoP) * sAlpha), dotScale: CGFloat(dotPulse))

    let h1 = easeOutQuart(prog(t, 27.0, 27.5))
    let h2 = easeOutQuart(prog(t, 27.15, 27.65))
    drawText(ctx, "RATEFORGE", x: 540, y: 810 + CGFloat((1 - h1) * 18), font: fMono28, color: cMuted, align: .center, alpha: CGFloat(h1 * sAlpha), letterSpacing: 6.0)
    drawText(ctx, "Build your 3-tier", x: 540, y: 890 + CGFloat((1 - h1) * 30), font: fSerifLg, color: cInk, align: .center, alpha: CGFloat(h1 * sAlpha))
    drawText(ctx, "quote free today.", x: 540, y: 1002 + CGFloat((1 - h2) * 30), font: fSerifLgIt, color: cGreen, align: .center, alpha: CGFloat(h2 * sAlpha))

    let trP = easeOutCubic(prog(t, 27.5, 28.0))
    drawText(ctx, "FREE  ·  ZERO SIGNUP  ·  ZERO WATERMARKS", x: 540, y: 1170, font: fMono22, color: cDim, align: .center, alpha: CGFloat(trP * sAlpha), letterSpacing: 1.5)

    let btnP = easeOutBack(prog(t, 27.7, 28.25))
    let bw: CGFloat = 860
    let bh: CGFloat = 128
    let bx: CGFloat = 540 - bw / 2
    let by: CGFloat = 1265 + CGFloat((1 - clamp(btnP)) * 22)
    fillRoundRect(ctx, CGRect(x: bx, y: by, width: bw, height: bh), radius: 22, fill: cInk, alpha: CGFloat(clamp(btnP) * sAlpha))
    drawText(ctx, "rateforge-theta.vercel.app", x: 540, y: by + 40, font: fMono38, color: cBg, align: .center, alpha: CGFloat(clamp(btnP) * sAlpha))

    // Sweep shimmer twice gently
    for startSh in [28.6, 31.4] {
        let shP = prog(t, startSh, startSh + 0.72)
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
    }

    let fP = easeOutCubic(prog(t, 28.2, 28.7))
    drawText(ctx, "TAP LINK IN BIO TO TRY IT FREE  →", x: 540, y: 1455, font: fMono24, color: cGreen, align: .center, alpha: CGFloat(fP * sAlpha), letterSpacing: 1.5)
}

// MARK: - Render Video Frames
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

    guard writer.canAdd(input) else { throw NSError(domain: "rf2", code: 1) }
    writer.add(input)
    guard writer.startWriting() else { throw writer.error ?? NSError(domain: "rf2", code: 2) }
    writer.startSession(atSourceTime: .zero)

    let rgbSpace = CGColorSpaceCreateDeviceRGB()

    for frameIdx in 0..<TOTAL_FRAMES {
        while !input.isReadyForMoreMediaData {
            Thread.sleep(forTimeInterval: 0.002)
        }
        var maybeBuf: CVPixelBuffer?
        let status = CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &maybeBuf)
        guard status == kCVReturnSuccess, let pb = maybeBuf else {
            throw NSError(domain: "rf2", code: 3)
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
                ctx.translateBy(x: 0, y: CGFloat(H))
                ctx.scaleBy(x: 1, y: -1)

                let t = Double(frameIdx) / Double(FPS)
                let sceneIdx: Int = t < 6.0 ? 1 : t < 11.05 ? 2 : t < 20.85 ? 3 : t < 26.50 ? 4 : 5

                drawChrome(ctx, t: t, sceneIdx: sceneIdx)
                drawScene1(ctx, t: t)
                drawScene2(ctx, t: t)
                drawScene3(ctx, t: t)
                drawScene4(ctx, t: t)
                drawScene5(ctx, t: t)
                drawCaption(ctx, t: t)
            }
        }
        CVPixelBufferUnlockBaseAddress(pb, [])

        let pts = CMTime(value: Int64(frameIdx), timescale: FPS)
        if !adaptor.append(pb, withPresentationTime: pts) {
            throw writer.error ?? NSError(domain: "rf2", code: 4)
        }
    }

    input.markAsFinished()
    let sem = DispatchSemaphore(value: 0)
    writer.finishWriting { sem.signal() }
    sem.wait()
    if writer.status != .completed {
        throw writer.error ?? NSError(domain: "rf2", code: 5)
    }
}

// MARK: - Mux Video + Mixed Master Audio
func muxFinal() throws {
    try? FileManager.default.removeItem(at: outVideoURL)
    let comp = AVMutableComposition()
    let vAsset = AVURLAsset(url: tempSilentURL)
    let aAsset = AVURLAsset(url: masterAudioURL)

    let vDur = vAsset.duration
    guard let vTrack = vAsset.tracks(withMediaType: .video).first,
          let cVTrack = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid) else {
        throw NSError(domain: "rf2", code: 10)
    }
    try cVTrack.insertTimeRange(CMTimeRange(start: .zero, duration: vDur), of: vTrack, at: .zero)

    if let aTrack = aAsset.tracks(withMediaType: .audio).first,
       let cATrack = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid) {
        let dur = CMTimeMinimum(vDur, aAsset.duration)
        try cATrack.insertTimeRange(CMTimeRange(start: .zero, duration: dur), of: aTrack, at: .zero)
    }

    guard let exporter = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetHighestQuality) else {
        throw NSError(domain: "rf2", code: 11)
    }
    exporter.outputURL = outVideoURL
    exporter.outputFileType = .mp4
    exporter.shouldOptimizeForNetworkUse = true

    let sem = DispatchSemaphore(value: 0)
    exporter.exportAsynchronously { sem.signal() }
    sem.wait()
    if exporter.status != .completed {
        throw exporter.error ?? NSError(domain: "rf2", code: 12)
    }
    try? FileManager.default.removeItem(at: tempSilentURL)
}

print("1/2 Rendering \(TOTAL_FRAMES) frames (\(W)x\(H) @ \(FPS)fps, \(DURATION)s)...")
let t0 = Date()
try renderVideo()
print(String(format: "    Frames rendered in %.1fs", Date().timeIntervalSince(t0)))
print("2/2 Muxing H.264 + Voiceover/Ambient AAC...")
try muxFinal()
let attrs = try FileManager.default.attributesOfItem(atPath: outVideoURL.path)
let sizeMB = Double((attrs[.size] as? Int64) ?? 0) / (1024.0 * 1024.0)
print(String(format: "DONE -> %@ (%.2f MB)", outVideoURL.path, sizeMB))
