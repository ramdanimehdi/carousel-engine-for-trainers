// كشف الوجوه والنصوص بإطار Vision في ماك.
//   swift tools/faces.swift <صور…>          → لكل صورة: المسار، العرض، الارتفاع، ثم أكبر وجه (يسار، أعلى، عرض، ارتفاع) بنِسب من أعلى اليسار، أو -
//   swift tools/faces.swift --slide <صور…>  → لكل شريحة سطر F لكل وجه وسطر T لكل كتلة نص (بالبكسل من أعلى اليسار)
import Foundation
import Vision
import AppKit
var args = Array(CommandLine.arguments.dropFirst()); let slide = args.first == "--slide"; if slide { args.removeFirst() }
for path in args {
  guard let img = NSImage(contentsOfFile: path), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { print("\(path)\t-"); continue }
  let W = Double(cg.width), H = Double(cg.height)
  let fr = VNDetectFaceRectanglesRequest(); let tr = VNDetectTextRectanglesRequest()
  try? VNImageRequestHandler(cgImage: cg, options: [:]).perform(slide ? [fr, tr] : [fr])
  let fs = (fr.results ?? []).sorted { $0.boundingBox.width * $0.boundingBox.height > $1.boundingBox.width * $1.boundingBox.height }
  if !slide {
    if let f = fs.first { let b = f.boundingBox; print("\(path)\t\(cg.width)\t\(cg.height)\t\(b.minX)\t\(1 - b.maxY)\t\(b.width)\t\(b.height)") } else { print("\(path)\t\(cg.width)\t\(cg.height)\t-") }
    continue
  }
  print("S\t\(path)\t\(cg.width)\t\(cg.height)")
  for f in fs { let b = f.boundingBox; print("F\t\(Int(b.minX * W))\t\(Int((1 - b.maxY) * H))\t\(Int(b.width * W))\t\(Int(b.height * H))\t\(f.confidence)") }
  for t in (tr.results ?? []) { let b = t.boundingBox; print("T\t\(Int(b.minX * W))\t\(Int((1 - b.maxY) * H))\t\(Int(b.width * W))\t\(Int(b.height * H))") }
}
