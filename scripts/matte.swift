// 把人从画面里抠出来（macOS 自带的 Vision，不用装东西）。
// 单张：matte <person|subject|probe> 输入图 输出png [输入图 输出png ...]
// 成批：matte batch <输入目录> <输出目录> <第一帧> <最后一帧>      （文件名 00000.jpg → 00000.png，用 subject）
//   person  = 只用人像分割（VNGeneratePersonSegmentationRequest，accurate）
//   subject = 主体抠图（VNGenerateForegroundInstanceMaskRequest，照片 app 里「拷贝主体」那一套，头发边缘更干净），
//             再用人像分割来对：主体抠图有两种会出错的情况——
//               ① 把紧挨着人的背景物件（纸袋、瓶子）也带进来；② 人抬手时把手漏掉。
//             所以最后的遮罩 = （主体 ∩ 人像往外放宽 4 像素）∪（人像里很确定的部分），再羽化 1.3 像素去锯齿。
//   object  = 只做主体抠图，不拿人像来对（抠楼、抠物件用）
//   probe   = 和 subject 一样，另外打印「主体」和「人像」各占画面多大，查问题用
// 输出：和输入一样大的透明 PNG。
import Foundation
import Vision
import CoreImage
import CoreImage.CIFilterBuiltins

let ctx = CIContext()
let cs = CGColorSpace(name: CGColorSpace.sRGB)!
var probe = false

func avg(_ img: CIImage, _ extent: CGRect) -> Double {       // 一张遮罩的平均亮度 ≈ 它占画面的比例
    let f = CIFilter.areaAverage()
    f.inputImage = img
    f.extent = extent
    var px = [UInt8](repeating: 0, count: 4)
    ctx.render(f.outputImage!, toBitmap: &px, rowBytes: 4, bounds: CGRect(x: 0, y: 0, width: 1, height: 1), format: .RGBA8, colorSpace: nil)
    return Double(px[0]) / 255
}
func gain(_ img: CIImage, _ k: CGFloat, _ b: CGFloat) -> CIImage {    // clamp(k·x + b, 0, 1)
    let m = CIFilter.colorMatrix()
    m.inputImage = img
    m.rVector = CIVector(x: k, y: 0, z: 0, w: 0); m.gVector = CIVector(x: 0, y: k, z: 0, w: 0); m.bVector = CIVector(x: 0, y: 0, z: k, w: 0)
    m.aVector = CIVector(x: 0, y: 0, z: 0, w: 1); m.biasVector = CIVector(x: b, y: b, z: b, w: 0)
    let c = CIFilter.colorClamp()
    c.inputImage = m.outputImage!
    c.minComponents = CIVector(x: 0, y: 0, z: 0, w: 0); c.maxComponents = CIVector(x: 1, y: 1, z: 1, w: 1)
    return c.outputImage!
}
func fit(_ m: CIImage, _ to: CGRect) -> CIImage { m.transformed(by: CGAffineTransform(scaleX: to.width / m.extent.width, y: to.height / m.extent.height)) }

func cutout(_ inURL: URL, _ outURL: URL, mode: String) throws -> String? {
    guard let ci = CIImage(contentsOf: inURL) else { return "cannot read" }
    let handler = VNImageRequestHandler(ciImage: ci, options: [:])
    var note: String? = nil
    let reqP = VNGeneratePersonSegmentationRequest()
    reqP.qualityLevel = .accurate
    reqP.outputPixelFormat = kCVPixelFormatType_OneComponent8
    try handler.perform([reqP])
    let person: CIImage? = reqP.results?.first.map { fit(CIImage(cvPixelBuffer: $0.pixelBuffer), ci.extent) }
    var mask: CIImage
    if mode == "person" {
        guard let p = person else { return "no person" }
        mask = p
    } else {
        let req = VNGenerateForegroundInstanceMaskRequest()
        try handler.perform([req])
        guard let obs = req.results?.first else { return "no subject" }
        var inst = obs.allInstances
        if mode != "object", inst.count > 1 {            // 认出不止一个主体：只留画面下方正中那一个（人的胸口一直在那儿）
            let im = obs.instanceMask
            CVPixelBufferLockBaseAddress(im, .readOnly)
            let w = CVPixelBufferGetWidth(im), h = CVPixelBufferGetHeight(im), bpr = CVPixelBufferGetBytesPerRow(im)
            let base = CVPixelBufferGetBaseAddress(im)!.assumingMemoryBound(to: UInt8.self)
            var counts = [Int](repeating: 0, count: 256)
            for y in stride(from: Int(Double(h) * 0.55), to: Int(Double(h) * 0.9), by: 4) {
                for x in stride(from: Int(Double(w) * 0.4), to: Int(Double(w) * 0.6), by: 4) { counts[Int(base[y * bpr + x])] += 1 }
            }
            CVPixelBufferUnlockBaseAddress(im, .readOnly)
            counts[0] = 0
            if let best = counts.enumerated().max(by: { $0.element < $1.element }), best.element > 0 {
                inst = IndexSet(integer: best.offset)
                note = "\(obs.allInstances.count) subjects, kept #\(best.offset)"
            }
        }
        mask = fit(CIImage(cvPixelBuffer: try obs.generateScaledMaskForImage(forInstances: inst, from: handler)), ci.extent)
        if mode != "object", let p = person {
            if probe { let a = avg(mask, ci.extent), b = avg(p, ci.extent); note = String(format: "subject %.4f person %.4f ratio %.3f", a, b, a / max(b, 0.0001)) }
            let dil = CIFilter.morphologyMaximum()
            dil.inputImage = p.clampedToExtent()
            dil.radius = 4
            let mul = CIFilter.multiplyCompositing()            // ① 主体 ∩ 人像放宽一圈
            mul.inputImage = mask
            mul.backgroundImage = gain(dil.outputImage!.cropped(to: ci.extent), 3, 0)
            let mx = CIFilter.maximumCompositing()              // ② ∪ 人像里很确定的部分（补上漏掉的手）
            mx.inputImage = mul.outputImage!.cropped(to: ci.extent)
            mx.backgroundImage = gain(p, 2.5, -1.25)
            mask = mx.outputImage!.cropped(to: ci.extent)
        }
    }
    let blur = CIFilter.gaussianBlur()                          // 羽化一点，去掉放大后看得见的锯齿
    blur.inputImage = mask.clampedToExtent()
    blur.radius = 1.3
    let f = CIFilter.blendWithMask()
    f.inputImage = ci
    f.backgroundImage = CIImage.empty()
    f.maskImage = blur.outputImage!.cropped(to: ci.extent)
    try ctx.writePNGRepresentation(of: f.outputImage!.cropped(to: ci.extent), to: outURL, format: .RGBA8, colorSpace: cs)
    return note
}

let args = CommandLine.arguments
guard args.count >= 4 else { print("usage: matte <person|subject|probe> in out [in out ...]  |  matte batch inDir outDir first last"); exit(1) }
if args[1] == "batch" {
    let inDir = URL(fileURLWithPath: args[2]), outDir = URL(fileURLWithPath: args[3])
    let first = Int(args[4])!, last = Int(args[5])!
    try? FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)
    let t0 = Date()
    var prev: URL? = nil
    for n in first...last {
        autoreleasepool {
            let name = String(format: "%05d", n)
            let inURL = inDir.appendingPathComponent(name + ".jpg"), outURL = outDir.appendingPathComponent(name + ".png")
            do {
                if let note = try cutout(inURL, outURL, mode: "subject") {
                    print("\(name): \(note)")
                    if note.hasPrefix("no ") || note.hasPrefix("cannot"), let p = prev { try? FileManager.default.removeItem(at: outURL); try? FileManager.default.copyItem(at: p, to: outURL) }
                }
                prev = outURL
            } catch { print("\(name): error \(error)") }
            if (n - first + 1) % 200 == 0 { print("\(n - first + 1) frames, \(String(format: "%.1f", Date().timeIntervalSince(t0))) s"); fflush(stdout) }
        }
    }
    print("done \(last - first + 1) frames in \(String(format: "%.1f", Date().timeIntervalSince(t0))) s")
} else {
    if args[1] == "probe" { probe = true }
    var i = 2
    while i + 1 < args.count {
        let inURL = URL(fileURLWithPath: args[i]), outURL = URL(fileURLWithPath: args[i + 1]); i += 2
        if let note = try cutout(inURL, outURL, mode: probe ? "subject" : args[1]) { print("\(inURL.lastPathComponent): \(note)") }
    }
}
