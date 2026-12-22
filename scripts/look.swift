// 找出每张图里的脸和字在哪里（macOS 自带的 Vision，不用装东西）。给 look.py 和 build.py 用。
//   look <all|face> <语言，逗号隔开> 图1.jpg [图2.jpg ...]
// 每行：图名 FACE 左 右 眉毛 嘴下沿 下巴        （只报最大的那张脸，占画面的比例，从左上角算）
//       图名 TEXT 左 上 右 下 脸前面这几个字的上沿 文字      （face 模式不找字；斜着、弯着的字，外框比字高，所以单独量脸前面那几个）
import AppKit
import Vision
let a = CommandLine.arguments
guard a.count >= 4 else { print("usage: look <all|face> <zh-Hans,en-US> in.jpg [...]"); exit(1) }
for p in a[3...] {
  autoreleasepool {
    guard let im = NSImage(contentsOfFile: p), let cg = im.cgImage(forProposedRect: nil, context: nil, hints: nil) else { return }
    let name = (p as NSString).lastPathComponent, face = VNDetectFaceLandmarksRequest(), text = VNRecognizeTextRequest()
    text.recognitionLevel = .accurate; text.recognitionLanguages = a[2].split(separator: ",").map(String.init); text.usesLanguageCorrection = false
    try? VNImageRequestHandler(cgImage: cg).perform(a[1] == "face" ? [face] : [face, text]); var mid = (0.0, 0.0)
    if let f = face.results?.max(by: { $0.boundingBox.width < $1.boundingBox.width }), let l = f.landmarks {
      let b = f.boundingBox; mid = (Double(b.minX + b.width * 0.2), Double(b.maxX - b.width * 0.2)); let y = { (r: VNFaceLandmarkRegion2D?, top: Bool) -> Double? in guard let q = r?.normalizedPoints.map({ Double($0.y) }), let v = top ? q.max() : q.min() else { return nil }; return 1 - Double(b.minY) - v * Double(b.height) }
      if let brow = [y(l.leftEyebrow, true), y(l.rightEyebrow, true)].compactMap({ $0 }).min(), let lip = y(l.outerLips, false), let chin = y(l.faceContour, false) {
        print(name, "FACE", String(format: "%.4f %.4f %.4f %.4f %.4f", b.minX, b.maxX, brow, lip, max(chin, 1 - Double(b.minY))))
      }
    }
    for o in text.results ?? [] { guard let c = o.topCandidates(1).first, c.confidence > 0.4 else { continue }; let b = o.boundingBox, s = c.string; var top = 9.0
      for i in s.indices { if let q = try? c.boundingBox(for: i..<s.index(after: i))?.boundingBox, Double(q.maxX) > mid.0, Double(q.minX) < mid.1 { top = min(top, 1 - Double(q.maxY)) } }
      print(name, "TEXT", String(format: "%.4f %.4f %.4f %.4f %.4f", b.minX, 1 - b.maxY, b.maxX, 1 - b.minY, top > 8 ? 1 - Double(b.maxY) : top), s) }
  }
}
