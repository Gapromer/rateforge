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
let DURATION: Double = 22.01
let TOTAL_FRAMES = Int(DURATION * Double(FPS))

let projectRoot = CommandLine.arguments.count > 1
    ? URL(fileURLWithPath: CommandLine.arguments[1])
    : URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let masterAudioURL = CommandLine.arguments.count > 2
    ? URL(fileURLWithPath: CommandLine.arguments[2])
    : URL(fileURLWithPath: "/tmp/rf_vo5/master.wav")

let outDir = projectRoot.appendingPathComponent("marketing/instagram")
try? FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)
let outVideoURL = outDir.appendingPathComponent("rateforge-invoice-reel.mp4")
let tempSilentURL = FileManager.default.temporaryDirectory.appendingPathComponent("rf5_silent_\(UUID().uuidString).mp4")

// MARK: - Palette (Swiss Ledger Dark + Archival Paper PDF)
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

let cBg       = hex("#0e0e0c")
let cCard     = hex("#151512")
let cCardAlt  = hex("#1c1c18")
let cEmBg     = hex("#0f261d")
let cAmberBg  = hex("#21180b")
let cRedBg    = hex("#2a1413")
let cPaper    = hex("#f6f5f0")
let cPaperInk = hex("#121210")
let cPaperMut = hex("#57534a")
let cPaperRu  = hex("#d8d5cb")
let cPaperSig = hex("#0d6e4e")
let cRule     = hex("#282722")
let cRuleHi   = hex("#3c3a33")
let cDot      = hex("#1f1e1a")
let cInk      = hex("#f2f0e9")
let cMuted    = hex("#b5b1a5")
let cDim      = hex("#7c786d")
let cGreen    = hex("#38c993")
let cAmber    = hex("#e2a44a")
let cRed      = hex("#e46a64")

// MARK: - Easing
func clamp(_ x: Double, _ a: Double = 0, _ b: Double = 1) -> Double { min(max(x, a), b) }
func prog(_ t: Double, _ s: Double, _ e: Double) -> Double { e <= s ? (t >= e ? 1 : 0) : clamp((t - s) / (e - s)) }
func easeOutCubic(_ x: Double) -> Double { 1.0 - pow(1.0 - clamp(x), 3.0) }
func easeOutQuart(_ x: Double) -> Double { 1.0 - pow(1.0 - clamp(x), 4.0) }
func easeOutBack(_ x: Double) -> Double { let u = clamp(x); let c1 = 1.70158; return 1 + (c1 + 1) * pow(u - 1, 3) + c1 * pow(u - 1, 2) }
func sceneWindow(_ t: Double, _ s: Double, _ e: Double, fi: Double = 0.24, fo: Double = 0.24) -> Double {
    min(easeOutCubic(prog(t, s, s + fi)), easeOutCubic(1.0 - prog(t, e - fo, e)))
}

// MARK: - Fonts
func ctfont(_ name: String, size: CGFloat) -> CTFont { CTFontCreateWithName(name as CFString, size, nil) }

let fSerif     = ctfont("Georgia", size: 86)
let fSerifIt   = ctfont("Georgia-Italic", size: 86)
let fSerifLg   = ctfont("Georgia", size: 96)
let fSerifLgIt = ctfont("Georgia-Italic", size: 96)
let fMono18    = ctfont("Menlo-Bold", size: 18)
let fMono20    = ctfont("Menlo-Bold", size: 20)
let fMono22    = ctfont("Menlo-Bold", size: 22)
let fMono24    = ctfont("Menlo-Bold", size: 24)
let fMono28    = ctfont("Menlo-Bold", size: 28)
let fMono32    = ctfont("Menlo-Bold", size: 32)
let fMono38    = ctfont("Menlo-Bold", size: 38)
let fMono44    = ctfont("Menlo-Bold", size: 44)
let fMono56    = ctfont("Menlo-Bold", size: 56)
let fSans24    = ctfont("HelveticaNeue", size: 24)
let fSans26    = ctfont("HelveticaNeue-Medium", size: 26)
let fSans28    = ctfont("HelveticaNeue", size: 28)
let fSans28B   = ctfont("HelveticaNeue-Bold", size: 28)
let fSans30    = ctfont("HelveticaNeue-Medium", size: 30)
let fSans30B   = ctfont("HelveticaNeue-Bold", size: 30)
let fSans32B   = ctfont("HelveticaNeue-Bold", size: 32)
let fSans34    = ctfont("HelveticaNeue-Medium", size: 34)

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

// MARK: - Synced Short Captions
// PLACE vo1: 0.280s -> 2.938s
// PLACE vo2: 3.488s -> 8.710s
// PLACE vo3: 9.260s -> 15.959s
// PLACE vo4: 16.509s -> 20.356s
let captions: [(Double, Double, String)] = [
    (0.18, 3.05, "Tired of ugly invoice templates?"),
    (3.40, 5.95, "Type your items in RateForge."),
    (5.95, 8.85, "Total, tax & due date are automatic."),
    (9.18, 12.15, "Hit Save PDF or Export CSV."),
    (12.15, 16.10, "Zero watermarks. Zero forced logos."),
    (16.42, 18.70, "Free forever. No login needed."),
    (18.70, 21.05, "Right in your browser · Link in bio."),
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

    let pulse = 0.5 + 0.5 * sin(t * 8.5)
    for bi in 0..<3 {
        let bh: CGFloat = 8 + CGFloat(pulse * (bi == 1 ? 14 : 7) + (bi == 1 ? 4 : 2))
        fillRoundRect(ctx, CGRect(x: 820 + CGFloat(bi * 10), y: headY + 24 - bh / 2, width: 5, height: bh), radius: 2.5, fill: cGreen, alpha: ha * 0.85)
    }
    drawText(ctx, String(format: "0%d / 04", sceneIdx), x: rightX - 36, y: headY + 13, font: fMono22, color: cDim, align: .right, alpha: ha, letterSpacing: 1.5)
    drawLine(ctx, CGPoint(x: pad, y: 222), CGPoint(x: rightX, y: 222), color: cRule, width: 1.5, alpha: ha)

    drawLine(ctx, CGPoint(x: pad, y: botY - 82), CGPoint(x: rightX, y: botY - 82), color: cRule, width: 1.5, alpha: ha)
    drawLine(ctx, CGPoint(x: pad, y: botY - 82), CGPoint(x: pad + (rightX - pad) * CGFloat(clamp(t / DURATION)), y: botY - 82), color: cGreen, width: 3.0, alpha: ha)
    drawText(ctx, "rateforge-theta.vercel.app", x: 82, y: botY - 56, font: fMono22, color: cMuted, alpha: ha)
    drawText(ctx, sceneIdx == 4 ? "LINK IN BIO  →" : "FREE INVOICE PDF", x: rightX - 36, y: botY - 56, font: fMono22, color: sceneIdx == 4 ? cGreen : cDim, align: .right, alpha: ha)
}

// MARK: - Scene 1: Simple Hook (0.00 – 3.22s)
func drawScene1(_ ctx: CGContext, t: Double) {
    let sa = sceneWindow(t, 0.0, 3.24, fi: 0.16, fo: 0.24)
    if sa <= 0.01 { return }

    let eP = easeOutCubic(prog(t, 0.08, 0.42))
    fillRoundRect(ctx, CGRect(x: 84, y: 368, width: 34, height: 6), radius: 2, fill: cGreen, alpha: CGFloat(eP * sa))
    drawText(ctx, "FREE INVOICE PDF", x: 132, y: 358, font: fMono24, color: cGreen, alpha: CGFloat(eP * sa), letterSpacing: 2.2)

    let l1 = easeOutQuart(prog(t, 0.18, 0.68))
    let l2 = easeOutQuart(prog(t, 0.30, 0.80))
    drawText(ctx, "Still fighting", x: 84, y: 425 + CGFloat((1 - l1) * 32), font: fSerif, color: cInk, alpha: CGFloat(l1 * sa))
    drawText(ctx, "ugly templates?", x: 84, y: 530 + CGFloat((1 - l2) * 32), font: fSerifIt, color: cAmber, alpha: CGFloat(l2 * sa))

    // Mock annoying watermarked bill card getting struck through
    let cP = easeOutQuart(prog(t, 0.55, 1.15))
    let cy: CGFloat = 760 + CGFloat((1 - cP) * 44)
    fillRoundRect(ctx, CGRect(x: 84, y: cy, width: 912, height: 420), radius: 26, fill: cCard, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(cP * sa))
    fillRoundRect(ctx, CGRect(x: 84, y: cy, width: 912, height: 7), radius: 3, fill: cRed, alpha: CGFloat(cP * sa))

    drawText(ctx, "INVOICE  ·  OTHER APPS", x: 136, y: cy + 56, font: fMono22, color: cDim, alpha: CGFloat(cP * sa), letterSpacing: 1.5)
    drawText(ctx, "$3,240.00", x: 136, y: cy + 114, font: fMono56, color: cMuted, alpha: CGFloat(cP * sa))

    // Annoying forced watermark pill
    fillRoundRect(ctx, CGRect(x: 136, y: cy + 230, width: 808, height: 86), radius: 14, fill: cRedBg, stroke: cRed, lineWidth: 2, alpha: CGFloat(cP * sa))
    drawText(ctx, "\"POWERED BY FREE TRIAL · UPGRADE $19/MO\"", x: 540, y: cy + 258, font: fMono22, color: cRed, align: .center, alpha: CGFloat(cP * sa), letterSpacing: 1.2)

    // Strike-through line sweeps across annoying watermark
    let stP = easeOutCubic(prog(t, 1.55, 2.05))
    if stP > 0.01 {
        drawLine(ctx, CGPoint(x: 166, y: cy + 273), CGPoint(x: 166 + CGFloat(748 * stP), y: cy + 273), color: cInk, width: 5, alpha: CGFloat(sa))
    }

    drawText(ctx, "Stop paying just to remove a logo.", x: 136, y: cy + 348, font: fSans30, color: cInk, alpha: CGFloat(cP * sa))

    let hP = easeOutCubic(prog(t, 1.85, 2.35))
    drawText(ctx, "THERE'S A CLEANER WAY  →", x: 540, y: 1255, font: fMono22, color: cGreen, align: .center, alpha: CGFloat(hP * sa), letterSpacing: 1.8)
}

// MARK: - Scene 2: Auto Math Line Items (3.22 – 9.00s)
func drawScene2(_ ctx: CGContext, t: Double) {
    let sa = sceneWindow(t, 3.18, 9.04, fi: 0.24, fo: 0.24)
    if sa <= 0.01 { return }

    let eP = easeOutCubic(prog(t, 3.35, 3.72))
    fillRoundRect(ctx, CGRect(x: 84, y: 318, width: 34, height: 6), radius: 2, fill: cGreen, alpha: CGFloat(eP * sa))
    drawText(ctx, "30-SECOND INVOICE", x: 132, y: 308, font: fMono24, color: cGreen, alpha: CGFloat(eP * sa), letterSpacing: 2.2)

    let l1 = easeOutQuart(prog(t, 3.45, 3.92))
    let l2 = easeOutQuart(prog(t, 3.58, 4.05))
    drawText(ctx, "Type your items.", x: 84, y: 372 + CGFloat((1 - l1) * 28), font: fSerif, color: cInk, alpha: CGFloat(l1 * sa))
    drawText(ctx, "Math is automatic.", x: 84, y: 472 + CGFloat((1 - l2) * 28), font: fSerifIt, color: cGreen, alpha: CGFloat(l2 * sa))

    // Header badge: INV-2026-001 · DUE IN 14 DAYS
    let hP = easeOutCubic(prog(t, 3.85, 4.30))
    fillRoundRect(ctx, CGRect(x: 84, y: 618, width: 912, height: 68), radius: 14, fill: cCardAlt, stroke: cRuleHi, lineWidth: 1.5, alpha: CGFloat(hP * sa))
    drawText(ctx, "INV-2026-001", x: 124, y: 640, font: fMono22, color: cInk, alpha: CGFloat(hP * sa), letterSpacing: 1.2)
    drawText(ctx, "DUE IN 14 DAYS  ·  AUTO TAX", x: 956, y: 640, font: fMono20, color: cGreen, align: .right, alpha: CGFloat(hP * sa), letterSpacing: 1.2)

    // Line item 1 (exact InvoiceGeneratorPage.tsx default!)
    let r1 = easeOutQuart(prog(t, 4.25, 4.78))
    var ry: CGFloat = 724
    fillRoundRect(ctx, CGRect(x: 84, y: ry + CGFloat((1 - r1) * 26), width: 912, height: 174), radius: 22, fill: cCard, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(r1 * sa))
    drawText(ctx, "ITEM 01  ·  1 × $1,800", x: 132, y: ry + 38 + CGFloat((1 - r1) * 26), font: fMono20, color: cDim, alpha: CGFloat(r1 * sa), letterSpacing: 1.5)
    drawText(ctx, "UI/UX design sprint", x: 132, y: ry + 86 + CGFloat((1 - r1) * 26), font: fSans32B, color: cInk, alpha: CGFloat(r1 * sa))
    drawText(ctx, "$1,800", x: 948, y: ry + 78 + CGFloat((1 - r1) * 26), font: fMono44, color: cInk, align: .right, alpha: CGFloat(r1 * sa))

    // Line item 2 (exact InvoiceGeneratorPage.tsx default!)
    let r2 = easeOutQuart(prog(t, 5.15, 5.68))
    ry += 206
    fillRoundRect(ctx, CGRect(x: 84, y: ry + CGFloat((1 - r2) * 26), width: 912, height: 174), radius: 22, fill: cCard, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(r2 * sa))
    drawText(ctx, "ITEM 02  ·  12 × $120", x: 132, y: ry + 38 + CGFloat((1 - r2) * 26), font: fMono20, color: cDim, alpha: CGFloat(r2 * sa), letterSpacing: 1.5)
    drawText(ctx, "Frontend & QA launch", x: 132, y: ry + 86 + CGFloat((1 - r2) * 26), font: fSans32B, color: cInk, alpha: CGFloat(r2 * sa))
    drawText(ctx, "$1,440", x: 948, y: ry + 78 + CGFloat((1 - r2) * 26), font: fMono44, color: cInk, align: .right, alpha: CGFloat(r2 * sa))

    // Auto-sum total card
    let r3 = easeOutBack(prog(t, 6.20, 6.72))
    let r3p = CGFloat(clamp(r3))
    ry += 212
    fillRoundRect(ctx, CGRect(x: 84, y: ry + CGFloat((1 - r3p) * 26), width: 912, height: 220), radius: 24, fill: cEmBg, stroke: cGreen, lineWidth: 3, alpha: CGFloat(r3p * sa))
    fillRoundRect(ctx, CGRect(x: 84, y: ry + 34 + CGFloat((1 - r3p) * 26), width: 7, height: 152), radius: 3.5, fill: cGreen, alpha: CGFloat(r3p * sa))
    drawText(ctx, "AMOUNT DUE  ·  AUTO TOTAL", x: 132, y: ry + 44 + CGFloat((1 - r3p) * 26), font: fMono22, color: cGreen, alpha: CGFloat(r3p * sa), letterSpacing: 1.8)
    drawText(ctx, "$3,240.00", x: 132, y: ry + 96 + CGFloat((1 - r3p) * 26), font: fMono56, color: cInk, alpha: CGFloat(r3p * sa))
    drawText(ctx, "VAT & withholding ready", x: 948, y: ry + 114 + CGFloat((1 - r3p) * 26), font: fSans26, color: cGreen, align: .right, alpha: CGFloat(r3p * sa))

    let fP = easeOutCubic(prog(t, 7.0, 7.5))
    drawText(ctx, "$1,800 + $1,440 = $3,240  ·  Done in seconds", x: 540, y: 1418, font: fMono22, color: cMuted, align: .center, alpha: CGFloat(fP * sa))
}

// MARK: - Scene 3: Warm Archival Paper PDF Preview (9.00 – 16.25s)
func drawScene3(_ ctx: CGContext, t: Double) {
    let sa = sceneWindow(t, 8.96, 16.30, fi: 0.24, fo: 0.24)
    if sa <= 0.01 { return }

    let eP = easeOutCubic(prog(t, 9.12, 9.48))
    fillRoundRect(ctx, CGRect(x: 84, y: 300, width: 34, height: 6), radius: 2, fill: cGreen, alpha: CGFloat(eP * sa))
    drawText(ctx, "CLEAN EXPORT", x: 132, y: 290, font: fMono24, color: cGreen, alpha: CGFloat(eP * sa), letterSpacing: 2.2)

    let l1 = easeOutQuart(prog(t, 9.22, 9.72))
    let l2 = easeOutQuart(prog(t, 9.35, 9.85))
    drawText(ctx, "Save clean PDF.", x: 84, y: 350 + CGFloat((1 - l1) * 28), font: fSerif, color: cInk, alpha: CGFloat(l1 * sa))
    drawText(ctx, "Zero watermarks.", x: 84, y: 448 + CGFloat((1 - l2) * 28), font: fSerifIt, color: cGreen, alpha: CGFloat(l2 * sa))

    // Gorgeous Swiss Ledger Light Archival Paper PDF card!
    let pEnter = easeOutBack(prog(t, 9.55, 10.12))
    let py: CGFloat = 588 + CGFloat((1 - clamp(pEnter)) * 38)
    let pw: CGFloat = 912
    let ph: CGFloat = 560
    fillRoundRect(ctx, CGRect(x: 84, y: py, width: pw, height: ph), radius: 24, fill: cPaper, stroke: cRuleHi, lineWidth: 2, alpha: CGFloat(clamp(pEnter) * sa))
    fillRoundRect(ctx, CGRect(x: 84, y: py, width: pw, height: 10), radius: 4, fill: cPaperSig, alpha: CGFloat(clamp(pEnter) * sa))

    drawText(ctx, "INVOICE", x: 136, y: py + 52, font: fMono32, color: cPaperInk, alpha: CGFloat(clamp(pEnter) * sa), letterSpacing: 2.0)
    drawText(ctx, "INV-2026-001", x: 944, y: py + 56, font: fMono22, color: cPaperSig, align: .right, alpha: CGFloat(clamp(pEnter) * sa))
    drawText(ctx, "Your Name / Studio  →  Client LLC", x: 136, y: py + 108, font: fSans28, color: cPaperMut, alpha: CGFloat(clamp(pEnter) * sa))
    drawLine(ctx, CGPoint(x: 136, y: py + 162), CGPoint(x: 944, y: py + 162), color: cPaperRu, width: 2, alpha: CGFloat(clamp(pEnter) * sa))

    drawText(ctx, "UI/UX design sprint", x: 136, y: py + 200, font: fSans28B, color: cPaperInk, alpha: CGFloat(clamp(pEnter) * sa))
    drawText(ctx, "$1,800.00", x: 944, y: py + 200, font: fMono24, color: cPaperInk, align: .right, alpha: CGFloat(clamp(pEnter) * sa))
    drawLine(ctx, CGPoint(x: 136, y: py + 258), CGPoint(x: 944, y: py + 258), color: cPaperRu, width: 1.5, alpha: CGFloat(clamp(pEnter) * sa))

    drawText(ctx, "Frontend & QA launch (12 × $120)", x: 136, y: py + 294, font: fSans28B, color: cPaperInk, alpha: CGFloat(clamp(pEnter) * sa))
    drawText(ctx, "$1,440.00", x: 944, y: py + 294, font: fMono24, color: cPaperInk, align: .right, alpha: CGFloat(clamp(pEnter) * sa))
    drawLine(ctx, CGPoint(x: 136, y: py + 356), CGPoint(x: 944, y: py + 356), color: cPaperInk, width: 2.5, alpha: CGFloat(clamp(pEnter) * sa))

    drawText(ctx, "AMOUNT DUE", x: 136, y: py + 402, font: fMono22, color: cPaperMut, alpha: CGFloat(clamp(pEnter) * sa), letterSpacing: 1.6)
    drawText(ctx, "$3,240.00", x: 944, y: py + 388, font: fMono44, color: cPaperSig, align: .right, alpha: CGFloat(clamp(pEnter) * sa))

    drawText(ctx, "Due in 14 days  ·  Clean PDF  ·  Your brand only", x: 136, y: py + 486, font: fSans24, color: cPaperMut, alpha: CGFloat(clamp(pEnter) * sa))

    // Two crisp action buttons underneath lighting up on cue ("Save PDF or Export CSV")
    let pdfOn = t >= 10.15
    let csvOn = t >= 11.15
    let by: CGFloat = 1196
    fillRoundRect(ctx, CGRect(x: 84, y: by, width: 444, height: 96), radius: 18, fill: pdfOn ? cEmBg : cCard, stroke: pdfOn ? cGreen : cRuleHi, lineWidth: pdfOn ? 3 : 1.5, alpha: CGFloat(sa))
    drawText(ctx, pdfOn ? "SAVE PDF  ✓" : "SAVE PDF", x: 306, y: by + 32, font: fMono24, color: pdfOn ? cGreen : cInk, align: .center, alpha: CGFloat(sa), letterSpacing: 1.6)

    fillRoundRect(ctx, CGRect(x: 552, y: by, width: 444, height: 96), radius: 18, fill: csvOn ? cEmBg : cCard, stroke: csvOn ? cGreen : cRuleHi, lineWidth: csvOn ? 3 : 1.5, alpha: CGFloat(sa))
    drawText(ctx, csvOn ? "EXPORT CSV  ✓" : "EXPORT CSV", x: 774, y: by + 32, font: fMono24, color: csvOn ? cGreen : cInk, align: .center, alpha: CGFloat(sa), letterSpacing: 1.6)

    // 3 short trust chips synced to "zero watermarks, zero logos"
    let chips: [(String, Double)] = [
        ("ZERO WATERMARK", 12.25),
        ("ZERO FORCED LOGO", 13.35),
        ("100% PRIVATE", 14.30),
    ]
    var cx: CGFloat = 84
    let cw: CGFloat = (912 - 36) / 3
    for (lbl, st) in chips {
        let cp = easeOutBack(prog(t, st, st + 0.42))
        if cp > 0.01 {
            fillRoundRect(ctx, CGRect(x: cx, y: 1340, width: cw, height: 68), radius: 14, fill: cCard, stroke: cGreen, lineWidth: 1.5, alpha: CGFloat(clamp(cp) * sa))
            drawText(ctx, lbl, x: cx + cw / 2, y: 1362, font: fMono18, color: cGreen, align: .center, alpha: CGFloat(clamp(cp) * sa), letterSpacing: 1.0)
        }
        cx += cw + 18
    }
}

// MARK: - Scene 4: Simple Outro (16.25 – 22.01s)
func drawScene4(_ ctx: CGContext, t: Double) {
    let sa = sceneWindow(t, 16.20, 22.08, fi: 0.28, fo: 0.08)
    if sa <= 0.01 { return }

    let mcx: CGFloat = 540, mcy: CGFloat = 570
    let rOuter: CGFloat = 162, rInner: CGFloat = 144
    let ringP = easeOutCubic(prog(t, 16.30, 17.00))
    let endA = -.pi / 2 + CGFloat(ringP * .pi * 2)
    strokeCircle(ctx, cx: mcx, cy: mcy, r: rOuter, color: cRuleHi, width: 2.5, startAngle: -.pi / 2, endAngle: endA, alpha: CGFloat(sa))
    strokeCircle(ctx, cx: mcx, cy: mcy, r: rInner, color: cRule, width: 1.5, startAngle: -.pi / 2, endAngle: endA, alpha: CGFloat(sa))

    let lp = easeOutBack(prog(t, 16.40, 16.95))
    let pulse = 1.0 + 0.10 * sin(max(0, t - 17.2) * 4.5)
    drawMonogramR(ctx, cx: mcx, cy: mcy, height: 148 * CGFloat(0.88 + 0.12 * lp), ink: cInk, accent: cGreen, alpha: CGFloat(clamp(lp) * sa), dotScale: CGFloat(pulse))

    let h1 = easeOutQuart(prog(t, 16.65, 17.15))
    let h2 = easeOutQuart(prog(t, 16.80, 17.30))
    drawText(ctx, "RATEFORGE", x: 540, y: 785 + CGFloat((1 - h1) * 16), font: fMono28, color: cMuted, align: .center, alpha: CGFloat(h1 * sa), letterSpacing: 6.0)
    drawText(ctx, "Send clean bills.", x: 540, y: 870 + CGFloat((1 - h1) * 28), font: fSerifLg, color: cInk, align: .center, alpha: CGFloat(h1 * sa))
    drawText(ctx, "Free forever.", x: 540, y: 985 + CGFloat((1 - h2) * 28), font: fSerifLgIt, color: cGreen, align: .center, alpha: CGFloat(h2 * sa))

    let bp = easeOutBack(prog(t, 17.25, 17.80))
    let bw: CGFloat = 860, bh: CGFloat = 128, bx: CGFloat = 540 - bw / 2, by: CGFloat = 1190
    fillRoundRect(ctx, CGRect(x: bx, y: by, width: bw, height: bh), radius: 22, fill: cInk, alpha: CGFloat(clamp(bp) * sa))
    drawText(ctx, "rateforge-theta.vercel.app", x: 540, y: by + 40, font: fMono38, color: cBg, align: .center, alpha: CGFloat(clamp(bp) * sa))

    for shS in [18.1, 20.1] {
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

    let fp = easeOutCubic(prog(t, 17.70, 18.20))
    drawText(ctx, "INVOICE GENERATOR  ·  LINK IN BIO  →", x: 540, y: 1380, font: fMono24, color: cGreen, align: .center, alpha: CGFloat(fp * sa), letterSpacing: 1.5)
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
    guard writer.canAdd(input) else { throw NSError(domain: "rf5", code: 1) }
    writer.add(input)
    guard writer.startWriting() else { throw writer.error ?? NSError(domain: "rf5", code: 2) }
    writer.startSession(atSourceTime: .zero)

    let cs = CGColorSpaceCreateDeviceRGB()
    for i in 0..<TOTAL_FRAMES {
        while !input.isReadyForMoreMediaData { Thread.sleep(forTimeInterval: 0.002) }
        var buf: CVPixelBuffer?
        guard CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buf) == kCVReturnSuccess, let pb = buf else {
            throw NSError(domain: "rf5", code: 3)
        }
        CVPixelBufferLockBaseAddress(pb, [])
        if let base = CVPixelBufferGetBaseAddress(pb),
           let ctx = CGContext(data: base, width: W, height: H, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(pb), space: cs, bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue) {
            ctx.translateBy(x: 0, y: CGFloat(H))
            ctx.scaleBy(x: 1, y: -1)
            let t = Double(i) / Double(FPS)
            let idx = t < 3.22 ? 1 : t < 9.00 ? 2 : t < 16.25 ? 3 : 4
            drawChrome(ctx, t: t, sceneIdx: idx)
            drawScene1(ctx, t: t)
            drawScene2(ctx, t: t)
            drawScene3(ctx, t: t)
            drawScene4(ctx, t: t)
            drawCaption(ctx, t: t)
        }
        CVPixelBufferUnlockBaseAddress(pb, [])
        if !adaptor.append(pb, withPresentationTime: CMTime(value: Int64(i), timescale: FPS)) {
            throw writer.error ?? NSError(domain: "rf5", code: 4)
        }
    }
    input.markAsFinished()
    let sem = DispatchSemaphore(value: 0)
    writer.finishWriting { sem.signal() }
    sem.wait()
    if writer.status != .completed { throw writer.error ?? NSError(domain: "rf5", code: 5) }
}

func muxFinal() throws {
    try? FileManager.default.removeItem(at: outVideoURL)
    let comp = AVMutableComposition()
    let vAsset = AVURLAsset(url: tempSilentURL)
    let aAsset = AVURLAsset(url: masterAudioURL)
    let vDur = vAsset.duration
    guard let vt = vAsset.tracks(withMediaType: .video).first,
          let cvt = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid) else {
        throw NSError(domain: "rf5", code: 10)
    }
    try cvt.insertTimeRange(CMTimeRange(start: .zero, duration: vDur), of: vt, at: .zero)
    if let at = aAsset.tracks(withMediaType: .audio).first,
       let cat = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid) {
        try cat.insertTimeRange(CMTimeRange(start: .zero, duration: CMTimeMinimum(vDur, aAsset.duration)), of: at, at: .zero)
    }
    guard let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetHighestQuality) else {
        throw NSError(domain: "rf5", code: 11)
    }
    ex.outputURL = outVideoURL
    ex.outputFileType = .mp4
    ex.shouldOptimizeForNetworkUse = true
    let sem = DispatchSemaphore(value: 0)
    ex.exportAsynchronously { sem.signal() }
    sem.wait()
    if ex.status != .completed { throw ex.error ?? NSError(domain: "rf5", code: 12) }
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
