// node cues.mjs <words.json> <clips.json> <输出 cues.ts>
// 把一个词一个词的时间并成一小块一小块的字幕：2–5 个字，关键词单独一块。说的话一个字不改。
// words.json  按句子分组，每个词写 [开始的秒数, 词]，关键词再加一个 "key"：
//   [[[0.42, "我们"], [0.71, "最近"], [1.10, "开源了", "key"]], [[2.05, "它"], [2.20, "会"]]]
// clips.json  每条片子用录像的哪几段，见 assets/sample/tools/clips.json
import fs from "node:fs";
const [, , wordsFile, clipsFile, outFile] = process.argv;
if (!outFile) { console.error("用法：node cues.mjs <words.json> <clips.json> <输出 cues.ts>"); process.exit(1); }
const phrases = JSON.parse(fs.readFileSync(wordsFile, "utf8")), clips = JSON.parse(fs.readFileSync(clipsFile, "utf8")).clips, out = {};
const bare = (s) => s.replace(/[，。、]/g, ""), len = (s) => [...bare(s).replace(/[A-Za-z0-9-]+/g, "ab")].length, latEnd = (s) => /[A-Za-z0-9]$/.test(s), latStart = (s) => /^[A-Za-z0-9]/.test(s);
const space = (s) => s.replace(/([A-Za-z0-9])([\u4e00-\u9fff])/g, "$1 $2").replace(/([\u4e00-\u9fff])([A-Za-z0-9])/g, "$1 $2");
for (const [id, c] of Object.entries(clips)) {
  const R = [];
  for (const W of phrases) {
    if (!W.length || !c.frames.some(([a, b]) => W[0][0] * 30 >= a - 4 && W[0][0] * 30 < b - 3)) continue;
    let cur = null;
    for (const [at, w, k] of W) {
      const t = bare(w), key = !!k; if (!t) continue;
      const gap = cur && (latEnd(cur[1]) || latStart(t)) ? " " : "";
      if (cur && cur[2] === key && len(cur[1]) + len(t) <= (key ? 7 : 5) && at - cur[0] < 0.75) cur[1] += gap + t; else R.push((cur = [at, t, key]));
    }
  }
  out[id] = R.map(([t, s, key]) => (key ? [t, space(s), "key"] : [t, space(s)]));
}
fs.writeFileSync(outFile, 'import type { Cue } from "../kit/kit";\n// 由 scripts/cues.mjs 生成：说的话一个字不改，只把太碎的词并成一小块\nexport const CUES: Record<string, Cue[]> = {\n' + Object.entries(out).map(([k, v]) => `  ${k}: [\n` + v.map((c) => "    " + JSON.stringify(c) + ",").join("\n") + "\n  ],").join("\n") + "\n};\n");
for (const [k, v] of Object.entries(out)) console.log(k, v.map((c) => (c[2] ? "[" + c[1] + "]" : c[1]) + "@" + c[0].toFixed(1)).join(" "));
