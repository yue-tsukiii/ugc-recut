// 把 kit 里的纯色底、代码背景、版式画成四张图：solids.png、backgrounds.png、layouts.png、moves.png
// usage: node boards.mjs <outDir> [solids|backgrounds|layouts|moves]
// 用本机的 Chrome 截图，另外要有 ffmpeg。Chrome 不在默认位置时用环境变量 CHROME 指过去。
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { LAYOUTS, layoutSvg } from "../assets/kit/layouts.js";
import { SOLIDS, BACKGROUNDS, PALETTES, isDark } from "../assets/kit/bg.js";
import { MOVES } from "../assets/kit/moves.js";

const kit = path.join(path.dirname(fileURLToPath(import.meta.url)), "../assets/kit");
const out = path.resolve(process.argv[2] || "."), only = process.argv[3];
fs.mkdirSync(out, { recursive: true });
const bgSrc = fs.readFileSync(path.join(kit, "bg.js"), "utf8").replace(/^export /gm, "");
const CHROME = process.env.CHROME || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "google-chrome");

const css = `*{box-sizing:border-box;margin:0}body{background:#fff;color:#111;font:26px/1.5 Inter,"PingFang SC",sans-serif;padding:72px}
h1{font-size:64px;line-height:1.1;letter-spacing:-.01em;margin-bottom:14px}.sub{color:#555;margin-bottom:52px;font-size:28px}
.g{display:grid;gap:52px 36px;align-items:start}h2{font-size:32px;line-height:1.25;margin:18px 0 4px}p{color:#555;font-size:23px}p b{color:#111;font-weight:600}
h3{font-size:38px;margin:60px 0 26px}svg,canvas{display:block;width:100%;height:auto;border-radius:18px;box-shadow:0 0 0 2px #0000001a}`;
const page = (body, script = "") => `<!doctype html><meta charset="utf-8"><style>${css}</style>${body}<script type="module">${script}</script>`;

const shot = (name, html, w, h) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "board-")), f = path.join(dir, "p.html");
  fs.writeFileSync(f, html);
  const r = spawnSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", `--user-data-dir=${dir}/u`, `--window-size=${w},${h}`, "--virtual-time-budget=2500", `--screenshot=${path.join(out, name)}`, "file://" + f], { encoding: "utf8", timeout: 90000 });
  const f2 = path.join(out, name); if (!fs.existsSync(f2)) throw new Error(r.stderr);
  // 窗口开得比内容高，截完把底下的空白裁掉
  const col = spawnSync("ffmpeg", ["-v", "error", "-i", f2, "-vf", "negate,format=gray,scale=64:ih:flags=area", "-f", "rawvideo", "-"], { maxBuffer: 1 << 26 }).stdout;
  let last = col.length / 64 - 1; while (last > 0 && Math.max(...col.subarray(last * 64, last * 64 + 64)) < 3) last--;
  spawnSync("ffmpeg", ["-v", "error", "-y", "-i", f2, "-vf", `crop=${w}:${Math.min(h, last + 72)}:0:0`, f2 + ".tmp.png"]); fs.renameSync(f2 + ".tmp.png", f2);
  console.log(path.join(out, name));
};

if (!only || only === "solids") {
  const cols = 7, w = 2100;
  shot("solids.png", page(`<h1>常用的纯色背景</h1><div class="sub">色值从参考片子的画面里取的，标了是谁的片子</div><div class="g" style="grid-template-columns:repeat(${cols},1fr)">${SOLIDS.map((s) => {
    const P = PALETTES[s.id]; return `<div><svg viewBox="0 0 300 400"><rect width="300" height="400" fill="${s.hex}"/><text x="26" y="64" font-size="36" font-weight="800" fill="${P.ink}">${s.name}</text><text x="26" y="100" font-size="24" fill="${P.ink}" opacity=".75">${s.hex}</text><rect x="26" y="306" width="110" height="64" rx="12" fill="${P.accent}"/><rect x="150" y="306" width="64" height="64" rx="12" fill="${P.ink}"/></svg><h2>${s.use}</h2><p>${s.seen}</p></div>`;
  }).join("")}</div>`), w, 2300);
}
if (!only || only === "backgrounds") {
  const card = (b) => `<div><canvas width="540" height="960" data-id="${b.id}" data-pal="${b.pal}"></canvas><h2>${b.name}</h2><p>${b.use}</p>${b.seen ? `<p><b>${b.seen}</b></p>` : ""}</div>`;
  const groups = [["热门视频里见过的（以英文为主）", BACKGROUNDS.filter((b) => b.seen && !b.jp)], ["日语视频里的", BACKGROUNDS.filter((b) => b.jp)], ["没在参考片子里见到，补充的", BACKGROUNDS.filter((b) => !b.seen)]].filter((g) => g[1].length);
  const rows = (n) => Math.ceil(n / 6);
  shot("backgrounds.png", page(`<h1>代码画的背景，网格以外还有这些</h1><div class="sub">全部是代码逐帧画的，会动，颜色可以换成任意一种底色</div>${groups.map(([h, l]) => `<h3>${h}</h3><div class="g" style="grid-template-columns:repeat(6,1fr)">${l.map(card).join("")}</div>`).join("")}`,
    `${bgSrc}\ndocument.querySelectorAll("canvas").forEach(c=>drawBg(c.getContext("2d"),c.dataset.id,c.width,c.height,2.1,{...PALETTES[c.dataset.pal],word:"DEMO"}))`), 2100, 320 + groups.reduce((a, g) => a + 130 + rows(g[1].length) * 790, 0));
}
if (!only || only === "layouts") {
  // 大的先放，小的补空位，免得一行里留白
  const cols = 6, w = 2500;
  const cell = (l) => { const P = { ...PALETTES[l.bg], dark: isDark(PALETTES[l.bg].bg) }; return `<div style="grid-column:span ${l.frames.length}"><div class="g" style="gap:18px;grid-template-columns:repeat(${l.frames.length},1fr)">${l.frames.map((f) => layoutSvg(f, P)).join("")}</div><h2>${l.name}</h2><p><b>${l.when}</b></p><p>${l.beat}</p><p>${l.seen}</p></div>`; };
  const groups = [["热门视频里的（以英文为主）", LAYOUTS.filter((l) => !l.jp)], ["日语视频里的", LAYOUTS.filter((l) => l.jp)]];
  const rows = (ls) => Math.ceil(ls.reduce((a, l) => a + l.frames.length, 0) / cols);
  shot("layouts.png", page(`<h1>真人 + demo 的版式</h1><div class="sub">位置和大小按原片截图量的比例画，人物是画的示意</div>${groups.map(([h, ls]) => `<h3>${h}</h3><div class="g" style="grid-auto-flow:dense;grid-template-columns:repeat(${cols},1fr)">${ls.map(cell).join("")}</div>`).join("")}`), w, 320 + groups.reduce((a, g) => a + 130 + rows(g[1]) * 950, 0));
}
if (!only || only === "moves") {
  const img = (id) => `data:image/webp;base64,${fs.readFileSync(path.join(kit, "../../docs/moves", id + ".webp")).toString("base64")}`;
  const cell = (m) => `<div><img src="${img(m.id)}" style="display:block;width:100%;border-radius:14px"><h2>${m.name}</h2><p><b>${m.use}</b></p><p>${m.part} · ${m.who}</p></div>`;
  shot("moves.png", page(`<h1>动效</h1><div class="sub">每个五格，从左到右是先后。都有现成的 Remotion 零件</div><div class="g" style="grid-template-columns:repeat(3,1fr);gap:60px 44px">${MOVES.map(cell).join("")}</div>`), 2500, 320 + Math.ceil(MOVES.length / 3) * 640);
}
