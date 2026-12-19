// 代码画的背景。每个背景都是一个纯函数 draw(ctx, W, H, t, p)：
//   ctx  Canvas 2D；W/H 画布尺寸；t 秒；p 配色 { bg, ink, accent }
// 同一个 t 永远画出同一张图，所以 Remotion 逐帧渲染、网页预览、导出图片用的是同一份代码。
// 尺寸都按 1080 宽来写，用 u = W / 1080 换算。

// ---------- 纯色底（seen = 在谁的片子里见过，链接见 references/sources.md） ----------
export const SOLIDS = [
  // 深色
  { id: "black", name: "纯黑", hex: "#000000", dark: true, seen: "@acknowledge.ai；@benkimball.ai", use: "截图、梗图、终端感" },
  { id: "ink", name: "蓝黑", hex: "#06080C", dark: true, seen: "@silvan.json；@andiexplains", use: "深夜工位，配深色界面" },
  { id: "warmblack", name: "暖黑", hex: "#0A090B", dark: true, seen: "@pedrambuilds", use: "发光卡片、碎片特效" },
  { id: "editor", name: "编辑器黑", hex: "#181D20", dark: true, seen: "@chrisoh.zip；@agent_guy_himanshu", use: "下半屏放代码、流程图" },
  { id: "navy", name: "深蓝", hex: "#13233F", dark: true, seen: "@aadit.yaai", use: "比黑更清爽，白色窗口很跳" },
  { id: "graphite", name: "石墨灰", hex: "#26282C", dark: true, seen: "@hakase5974", use: "顶部常驻标题栏" },
  // 浅色
  { id: "white", name: "界面白", hex: "#FCFCFC", dark: false, seen: "@bradfordmarais；@mavgpt", use: "界面直接铺满，没有边框" },
  { id: "warmwhite", name: "暖白", hex: "#FAF8F6", dark: false, seen: "@bradfordmarais；@mavgpt", use: "中间只放一个图标或手机" },
  { id: "cream", name: "奶油色", hex: "#FBF5E9", dark: false, seen: "@itsmariahbrunner", use: "从真人切出来看界面的那几秒" },
  { id: "stone", name: "灰褐", hex: "#BFBCB4", dark: false, seen: "@aiconstantly", use: "小图画演步骤，白卡片放上去很干净" },
  { id: "mist", name: "浅蓝灰", hex: "#E7EDF3", dark: false, seen: "@etra.management", use: "扁平小人、流程图解" },
  // 有颜色的
  { id: "brick", name: "砖红", hex: "#AC3D37", dark: true, seen: "@itsmariahbrunner", use: "截图、图表垫在上面，和肤色搭" },
  { id: "terracotta", name: "陶土", hex: "#9E5A4B", dark: true, seen: "@giulia.seabraa", use: "白色剪影小图、衬线斜体字" },
  { id: "lemon", name: "柠檬黄", hex: "#F7FF99", dark: false, seen: "@awakpenn", use: "合集、清单，想抢眼时用" },
];

// ---------- 小工具 ----------
const rgb = (h) => { h = h.replace("#", ""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
export const alpha = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };
export const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
export const isDark = (h) => { const [r, g, b] = rgb(h); return 0.299 * r + 0.587 * g + 0.114 * b < 128; };
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const fill = (c, W, H, col) => { c.fillStyle = col; c.fillRect(0, 0, W, H); };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const radial = (c, W, H, x, y, r, col, a) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(col, a)); g.addColorStop(0.5, alpha(col, a * 0.35)); g.addColorStop(1, alpha(col, 0));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
};
// 平滑噪声，给等高线、流线用
const vnoise = (x, y) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const s = (v) => v * v * (3 - 2 * v), h = (a, b) => rnd(a * 57 + b * 131);
  const u = s(xf), v = s(yf);
  return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v;
};

// ---------- 背景 ----------
const D = {};

D.solid = (c, W, H, t, p) => fill(c, W, H, p.bg);

// 细网格：@aadit.yaai 实测格子 54 px，线只比底色亮一点点
D.grid = (c, W, H, t, p) => {
  const u = W / 1080, s = 54 * u, o = (t * 6 * u) % s;
  fill(c, W, H, p.bg);
  c.lineWidth = Math.max(1, 1.5 * u); c.strokeStyle = alpha(p.ink, isDark(p.bg) ? 0.07 : 0.08);
  c.beginPath();
  for (let x = o; x < W; x += s) { c.moveTo(x, 0); c.lineTo(x, H); }
  for (let y = o; y < H; y += s) { c.moveTo(0, y); c.lineTo(W, y); }
  c.stroke();
};

// 两段渐变：@awakpenn 上 35% 是白，到 65% 变成满色，下面一直是满色
D.twotone = (c, W, H, t, p) => {
  const base = isDark(p.bg) ? mix(p.bg, "#000000", 0.55) : "#FEFEFE";
  const tint = isDark(p.bg) ? mix(p.bg, p.accent, 0.55) : p.bg;
  const k = 0.02 * Math.sin(t * 0.8), g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, base); g.addColorStop(0.35 + k, base); g.addColorStop(0.66 + k, tint); g.addColorStop(1, tint);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
};

// 点阵：一圈亮波从中间往外走
D.dots = (c, W, H, t, p) => {
  const u = W / 1080, s = 36 * u, dk = isDark(p.bg);
  fill(c, W, H, p.bg);
  for (let y = s / 2; y < H; y += s) for (let x = s / 2; x < W; x += s) {
    const d = Math.hypot(x - W / 2, y - H * 0.45) / u, w = Math.max(0, 1 - Math.abs(((t * 420) % 1700) - d) / 190);
    c.fillStyle = w > 0.02 ? mix(mix(p.bg, p.ink, dk ? 0.2 : 0.18), p.accent, w) : mix(p.bg, p.ink, dk ? 0.2 : 0.18);
    c.beginPath(); c.arc(x, y, (2.6 + 3.4 * w) * u, 0, 7); c.fill();
  }
};

// 卡片底光：@aadit.yaai 结尾、@pedrambuilds 全片，光只在主体后面，颜色跟着内容换
D.glow = (c, W, H, t, p) => {
  const b = 1 + 0.08 * Math.sin(t * 1.6);
  fill(c, W, H, p.bg);
  radial(c, W, H, W / 2, H * 0.44, W * 0.95 * b, p.accent, isDark(p.bg) ? 0.5 : 0.34);
  radial(c, W, H, W / 2, H * 0.72, W * 0.6 * b, p.accent, isDark(p.bg) ? 0.22 : 0.14);
};

// 界面残影 + 碎片：@pedrambuilds，近黑底上有一层很淡的界面轮廓，小碎片往下飘
D.ghostui = (c, W, H, t, p) => {
  const u = W / 1080, dk = isDark(p.bg);
  fill(c, W, H, p.bg);
  radial(c, W, H, W / 2, H * 0.42, W * 0.8, p.accent, dk ? 0.2 : 0.12);
  c.save(); c.translate(W / 2, H * 0.4); c.rotate(-0.05); c.translate(-W / 2, -H * 0.4 + ((t * 14) % 170) * u);
  for (let i = -2; i < 12; i++) {
    const y = i * 170 * u;
    c.fillStyle = alpha(p.ink, dk ? 0.05 : 0.06);
    c.beginPath(); c.arc(90 * u, y + 40 * u, 26 * u, 0, 7); c.fill();
    rr(c, 140 * u, y + 18 * u, (260 + 220 * rnd(i + 30)) * u, 18 * u, 9 * u); c.fill();
    rr(c, 140 * u, y + 52 * u, (420 + 380 * rnd(i + 70)) * u, 18 * u, 9 * u); c.fill();
  }
  c.restore();
  for (let i = 0; i < 34; i++) {
    const sp = 60 + 110 * rnd(i + 5), x = rnd(i + 1) * W, y = ((rnd(i + 9) * H + t * sp * u) % (H + 60 * u)) - 30 * u;
    c.save(); c.translate(x, y); c.rotate(rnd(i + 3) * 6 + t * (rnd(i + 4) - 0.5) * 3);
    c.fillStyle = alpha(p.accent, 0.18 + 0.5 * rnd(i + 8)); const s = (6 + 14 * rnd(i + 2)) * u; c.fillRect(-s / 2, -s / 4, s, s / 2); c.restore();
  }
};

// 终端：扫描线 + 四角取景框，@benkimball.ai 的黑底绿框
D.terminal = (c, W, H, t, p) => {
  const u = W / 1080;
  fill(c, W, H, p.bg);
  c.fillStyle = alpha(p.accent, isDark(p.bg) ? 0.045 : 0.06);
  for (let y = 0; y < H; y += 8 * u) c.fillRect(0, y, W, 2 * u);
  const y = ((t * 520 * u) % (H * 1.3)) - H * 0.15, g = c.createLinearGradient(0, y - 220 * u, 0, y);
  g.addColorStop(0, alpha(p.accent, 0)); g.addColorStop(1, alpha(p.accent, 0.2)); c.fillStyle = g; c.fillRect(0, y - 220 * u, W, 220 * u);
  c.strokeStyle = p.accent; c.lineWidth = 5 * u; const m = 64 * u, L = 74 * u, top = 190 * u, bot = H - 250 * u;
  c.beginPath();
  [[m, top, 1, 1], [W - m, top, -1, 1], [m, bot, 1, -1], [W - m, bot, -1, -1]].forEach(([x, y, a, b]) => { c.moveTo(x + a * L, y); c.lineTo(x, y); c.lineTo(x, y + b * L); });
  c.stroke();
};

// 代码滚动：编辑器里的代码慢慢往上走，压得很暗，只当纹理
const CODE = [
  [0, "const agent = new Agent({"], [1, "name: 'crm-researcher',"], [1, "tools: [search, crm, gmail],"], [0, "});"], [0, ""],
  [0, "agent.on('lead.created', async (lead) => {"], [1, "const profile = await research(lead);"], [1, "const draft = await writeEmail(profile);"], [0, ""],
  [1, "if (draft.needsApproval) {"], [2, "return ask(owner, draft);"], [1, "}"], [1, "await crm.update(lead.id, { profile });"], [0, "});"], [0, ""],
  [0, "schedule('every 2 days', async () => {"], [1, "const deals = await crm.open();"], [1, "for (const deal of deals) {"], [2, "await remind(deal.owner, next(deal));"], [1, "}"], [0, "});"], [0, ""],
];
D.code = (c, W, H, t, p) => {
  const u = W / 1080, lh = 62 * u, dk = isDark(p.bg), off = t * 42 * u;
  fill(c, W, H, p.bg);
  c.font = `500 ${33 * u}px "Geist Mono Variable","Geist Mono",Menlo,monospace`; c.textBaseline = "middle";
  const first = Math.floor(off / lh);
  for (let i = 0; i < H / lh + 2; i++) {
    const n = first + i, [ind, s] = CODE[n % CODE.length], y = i * lh - (off % lh) + lh / 2;
    c.fillStyle = alpha(p.ink, dk ? 0.13 : 0.16); c.textAlign = "right"; c.fillText(String(n + 1), 92 * u, y); c.textAlign = "left";
    let x = 128 * u + ind * 52 * u;
    for (const tok of s.split(/('[^']*'|\b(?:const|await|async|return|if|for|of|new)\b)/)) {
      if (!tok) continue;
      c.fillStyle = /^'/.test(tok) ? alpha(p.accent, dk ? 0.5 : 0.65) : /^(const|await|async|return|if|for|of|new)$/.test(tok) ? alpha(p.ink, dk ? 0.5 : 0.55) : alpha(p.ink, dk ? 0.24 : 0.3);
      c.fillText(tok, x, y); x += c.measureText(tok).width;
    }
  }
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, p.bg); g.addColorStop(0.2, alpha(p.bg, 0)); g.addColorStop(0.78, alpha(p.bg, 0)); g.addColorStop(1, p.bg);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
};

// 虚线网格：@felixbravoai，浅灰白底，格线是一排小点。格子 96 px，点距 19 px
D.dotgrid = (c, W, H, t, p) => {
  const u = W / 1080, s = 96 * u, q = 19 * u, dk = isDark(p.bg), o = (t * 5 * u) % s;
  fill(c, W, H, p.bg); c.fillStyle = alpha(p.ink, dk ? 0.3 : 0.34);
  const r = 2.1 * u;
  for (let x = o - s / 2; x < W + s; x += s) for (let y = (o % q) - q; y < H; y += q) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  for (let y = o - s / 2; y < H + s; y += s) for (let x = (o % q) - q; x < W; x += q) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
};

// 彩色舞台：@thealexyorgov，上面 54% 是一面有颜色的墙，中间亮四周暗，下面是深色地面，交界处一条光。
// 换段时换墙的颜色（p.accent），旧颜色 → 新颜色 6 帧，同时交界处的光闪一下（p.flash 0–1）
D.stage = (c, W, H, t, p) => {
  const u = W / 1080, hz = H * 0.54, wall = p.accent, floor = "#0C0806";
  fill(c, W, H, mix(wall, "#000000", 0.62));
  const g = c.createRadialGradient(W / 2, H * 0.3, 0, W / 2, H * 0.3, W * 0.95);
  g.addColorStop(0, mix(wall, "#FFFFFF", 0.06)); g.addColorStop(0.45, mix(wall, "#000000", 0.2)); g.addColorStop(1, alpha(mix(wall, "#000000", 0.62), 0));
  c.fillStyle = g; c.fillRect(0, 0, W, hz);
  for (let i = 0; i < 26; i++) { c.fillStyle = alpha("#FFFFFF", 0.1 + 0.2 * rnd(i + 2)); c.fillRect(rnd(i) * W, ((rnd(i + 40) * hz + t * 9 * u * (1 + rnd(i + 7))) % hz), 3 * u, 3 * u); }
  const f = c.createLinearGradient(0, hz, 0, H); f.addColorStop(0, mix(floor, wall, 0.2)); f.addColorStop(0.35, floor); f.addColorStop(1, "#000000");
  c.fillStyle = f; c.fillRect(0, hz, W, H - hz);
  c.strokeStyle = alpha("#FFFFFF", 0.045); c.lineWidth = 2 * u; c.beginPath();
  for (let i = -9; i <= 9; i++) { c.moveTo(W / 2 + i * 70 * u, hz); c.lineTo(W / 2 + i * 330 * u, H); }
  for (let k = 1; k < 8; k++) { const y = hz + (H - hz) * Math.pow(k / 8, 1.9); c.moveTo(0, y); c.lineTo(W, y); }
  c.stroke();
  const L = c.createLinearGradient(0, 0, W, 0), a = 0.16 + 0.75 * (p.flash || 0);
  L.addColorStop(0, alpha("#FFFFFF", 0)); L.addColorStop(0.5, alpha("#FFFFFF", a)); L.addColorStop(1, alpha("#FFFFFF", 0)); c.fillStyle = L; c.fillRect(0, hz - 2 * u, W, 4 * u);
};

// 图标暗纹：@andiexplains，很暗的小图标歪着铺一层，中间一团光，光的颜色跟着说的内容换
const GLYPH = [
  (c, s) => { rr(c, -s * 0.42, -s * 0.26, s * 0.84, s * 0.52, s * 0.08); c.fill(); },
  (c, s) => { c.beginPath(); c.moveTo(-s * 0.2, -s * 0.28); c.lineTo(s * 0.28, 0); c.lineTo(-s * 0.2, s * 0.28); c.fill(); },
  (c, s) => { c.beginPath(); c.arc(0, 0, s * 0.28, 0, 7); c.fill(); },
  (c, s) => { c.beginPath(); c.moveTo(-s * 0.28, -s * 0.2); c.lineTo(-s * 0.02, 0); c.lineTo(-s * 0.28, s * 0.2); c.lineWidth = s * 0.1; c.stroke(); c.fillRect(s * 0.04, s * 0.16, s * 0.28, s * 0.09); },
];
D.icons = (c, W, H, t, p) => {
  const u = W / 1080, dk = isDark(p.bg), s = 190 * u, off = (t * 10 * u) % s;
  fill(c, W, H, p.bg); radial(c, W, H, W / 2, H * 0.34, W * 0.85, p.accent, dk ? 0.26 : 0.2);
  for (let j = -1; j * s < H + s; j++) for (let i = -1; i * s < W + s; i++) {
    const n = i * 13 + j * 7 + 90; if (rnd(n) < 0.3) continue;
    c.save(); c.translate((i + (j % 2 ? 0.85 : 0.35)) * s, j * s + off); c.rotate((rnd(n + 5) - 0.5) * 0.9);
    c.fillStyle = alpha(p.ink, dk ? 0.055 : 0.06); rr(c, -s * 0.21, -s * 0.21, s * 0.42, s * 0.42, s * 0.11); c.fill();
    c.fillStyle = c.strokeStyle = alpha(p.ink, dk ? 0.08 : 0.09); GLYPH[Math.floor(rnd(n + 9) * 4)](c, s * 0.42); c.restore();
  }
};

// 流程连线：@agent_guy_himanshu，深灰画布、淡网格、节点之间的曲线，一小段绿光沿着线跑
D.nodes = (c, W, H, t, p) => {
  const u = W / 1080, dk = isDark(p.bg), s = 72 * u;
  fill(c, W, H, p.bg); c.strokeStyle = alpha(p.ink, dk ? 0.055 : 0.07); c.lineWidth = 1.5 * u; c.beginPath();
  for (let x = s / 2; x < W; x += s) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = s / 2; y < H; y += s) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
  if (p.empty) return; // 只要画布和网格，节点自己画
  const N = [[-60, 640], [330, 360], [330, 930], [700, 640], [1140, 330], [1140, 950], [330, 1480], [700, 1480], [1140, 1480]], E = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [2, 6], [6, 7], [7, 8], [7, 5]];
  const P = (a, b, k) => { const [x0, y0] = N[a], [x1, y1] = N[b], m = (x1 - x0) * 0.55, q = 1 - k; return [q * q * q * x0 + 3 * q * q * k * (x0 + m) + 3 * q * k * k * (x1 - m) + k * k * k * x1, q * q * q * y0 + 3 * q * q * k * y0 + 3 * q * k * k * y1 + k * k * k * y1].map((v) => v * u); };
  E.forEach(([a, b], i) => {
    c.strokeStyle = alpha(p.ink, dk ? 0.34 : 0.3); c.lineWidth = 4 * u; c.beginPath(); for (let k = 0; k <= 30; k++) { const [x, y] = P(a, b, k / 30); k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    const h = (t * 0.7 + i * 0.37) % 1.25; if (h > 1.12) return;
    c.strokeStyle = p.accent; c.lineWidth = 11 * u; c.lineCap = "round"; c.shadowColor = p.accent; c.shadowBlur = 26 * u; c.beginPath();
    for (let k = 0; k <= 8; k++) { const [x, y] = P(a, b, Math.max(0, Math.min(1, h - 0.12 + k * 0.015))); k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.shadowBlur = 0;
  });
  N.forEach(([x, y]) => { c.fillStyle = mix(p.bg, p.ink, dk ? 0.1 : 0.02); rr(c, (x - 105) * u, (y - 82) * u, 210 * u, 164 * u, 20 * u); c.fill(); c.strokeStyle = alpha(p.ink, 0.22); c.lineWidth = 3 * u; c.stroke(); c.fillStyle = alpha(p.ink, 0.22); rr(c, (x - 78) * u, (y - 54) * u, 40 * u, 40 * u, 10 * u); c.fill(); rr(c, (x - 24) * u, (y - 42) * u, 98 * u, 14 * u, 7 * u); c.fill(); rr(c, (x - 78) * u, (y + 12) * u, 152 * u, 12 * u, 6 * u); c.fill(); rr(c, (x - 78) * u, (y + 40) * u, 104 * u, 12 * u, 6 * u); c.fill(); });
};

// 影棚渐变：@giulia.seabraa 的陶土和暖灰两张底，斜上方一团柔光，往下暗，带一点灰尘
D.studio = (c, W, H, t, p) => {
  const u = W / 1080, dk = isDark(p.bg); fill(c, W, H, mix(p.bg, "#000000", dk ? 0.12 : 0.05));
  const x = W * (0.5 + 0.04 * Math.sin(t * 0.5)), g = c.createRadialGradient(x, H * 0.36, 0, x, H * 0.36, H * 0.72);
  g.addColorStop(0, mix(p.bg, "#FFFFFF", dk ? 0.14 : 0.5)); g.addColorStop(0.5, p.bg); g.addColorStop(1, mix(p.bg, "#000000", dk ? 0.22 : 0.08)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { c.fillStyle = alpha("#FFFFFF", 0.07 + 0.22 * rnd(i + 3)); c.beginPath(); c.arc((rnd(i) * W + Math.sin(t * 0.5 + i) * 14 * u), ((rnd(i + 20) * H - t * 12 * u * (0.5 + rnd(i + 5))) % H + H) % H, (1.2 + 2 * rnd(i + 11)) * u, 0, 7); c.fill(); }
};

// 虚化的界面：@lazyscaler，把产品画面自己放大、糊掉当底，清楚的图标或卡片放在上面。
// 真做片子时用真界面截图 + blur(28px)；这里用色块代替，给没有截图的时候用
// 糊的办法：先画在 1/15 大小的小画布上再放大，哪个浏览器都一样，也不慢
D.blurui = (c, W, H, t, p) => {
  const w = 72, h = Math.round((72 * H) / W), o = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h }), q = o.getContext("2d"), u = w / 1080;
  const cols = [p.accent, "#4C8DFF", "#34C759", "#FFB340", "#B45CF0", "#E9EAF0"], g = q.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, mix(p.bg, "#4C6BD8", 0.62)); g.addColorStop(1, mix(p.bg, "#4C6BD8", 0.12)); q.fillStyle = g; q.fillRect(0, 0, w, h);
  const z = 1.02 + 0.015 * Math.sin(t * 0.6); q.translate(w / 2, h / 2); q.scale(z, z); q.translate(-w / 2, -h / 2);
  q.fillStyle = alpha("#FFFFFF", 0.78); rr(q, 80 * u, 190 * u, 920 * u, 470 * u, 60 * u); q.fill(); q.fillStyle = alpha(p.accent, 0.8); rr(q, 130 * u, 250 * u, 330 * u, 60 * u, 30 * u); q.fill();
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { q.fillStyle = cols[Math.floor(rnd(i * 5 + j * 11 + 2) * 6)]; rr(q, (88 + i * 244) * u, (760 + j * 262) * u, 172 * u, 172 * u, 40 * u); q.fill(); }
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(o, 0, 0, W, H); fill(c, W, H, alpha(p.bg, 0.18));
};

// 粒子球：一层小点铺在球面上慢慢转，AI 助手开口说话时球会鼓起来（p.level 0–1）
D.sphere = (c, W, H, t, p) => {
  const u = W / 1080, n = 1500, R = 300 * u * (1 + 0.1 * (p.level ?? 0.5 + 0.5 * Math.sin(t * 2.2))), cx = W / 2, cy = H * 0.42, dk = isDark(p.bg);
  fill(c, W, H, p.bg); radial(c, W, H, cx, cy, W * 0.6, p.accent, dk ? 0.16 : 0.12);
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996 + t * 0.5, z = r * Math.sin(a), k = 1 + 0.07 * Math.sin(y * 9 + t * 3 + a);
    c.fillStyle = alpha(p.accent, 0.12 + 0.75 * ((z + 1) / 2)); c.beginPath(); c.arc(cx + R * k * r * Math.cos(a), cy + R * k * y, (1.6 + 2 * ((z + 1) / 2)) * u, 0, 7); c.fill();
  }
};

// 放射线：@hakase5974 公布名次那张卡，线从主体后面慢慢转
D.rays = (c, W, H, t, p) => {
  const n = 18, cx = W / 2, cy = H * 0.44, R = Math.hypot(W, H);
  fill(c, W, H, p.bg); c.fillStyle = alpha(p.accent, isDark(p.bg) ? 0.2 : 0.3);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + t * 0.12, w = Math.PI / n; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a)); c.lineTo(cx + R * Math.cos(a + w), cy + R * Math.sin(a + w)); c.fill(); }
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, W * 0.95); g.addColorStop(0, p.bg); g.addColorStop(0.28, alpha(p.bg, 0.65)); g.addColorStop(1, alpha(p.bg, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H);
};

// 竖条幕：@kyoheiai 3.8 秒换画面时用的竖向光条，也能一直当底
D.slats = (c, W, H, t, p) => {
  const n = 15, w = W / n, dk = isDark(p.bg);
  fill(c, W, H, p.bg);
  for (let i = 0; i < n; i++) {
    const k = 0.5 + 0.5 * Math.sin(i * 0.75 - t * 1.5), g = c.createLinearGradient(i * w, 0, (i + 1) * w, 0);
    const a = dk ? 0.08 + 0.3 * k : 0.06 + 0.24 * k;
    g.addColorStop(0, alpha(p.accent, a)); g.addColorStop(0.75, alpha(p.accent, a * 0.18)); g.addColorStop(1, alpha(p.accent, 0)); c.fillStyle = g; c.fillRect(i * w, 0, w + 1, H);
  }
};

// 聚光：@kyoheiai 的 spotlight 段，四周压暗，光圈落在主体上
D.spotlight = (c, W, H, t, p) => {
  const dk = isDark(p.bg), hi = dk ? mix(p.bg, p.ink, 0.2) : "#FFFFFF", lo = dk ? mix(p.bg, "#000000", 0.5) : mix(p.bg, p.ink, 0.2);
  const x = W * (0.5 + 0.05 * Math.sin(t * 0.7)), y = H * 0.4, g = c.createRadialGradient(x, y, W * 0.08, x, y, W * 1.05);
  g.addColorStop(0, hi); g.addColorStop(0.42, mix(hi, lo, 0.45)); g.addColorStop(1, lo); c.fillStyle = g; c.fillRect(0, 0, W, H);
};

// 扁平场景：@etra.management，一面墙、一条地平线、一扇窗
D.flat = (c, W, H, t, p) => {
  const u = W / 1080, dk = isDark(p.bg), wall = p.bg, floor = mix(p.bg, p.ink, dk ? 0.1 : 0.06);
  fill(c, W, H, wall); c.fillStyle = floor; c.fillRect(0, H * 0.79, W, H * 0.21);
  c.fillStyle = mix(p.bg, p.ink, dk ? 0.24 : 0.2); c.fillRect(0, H * 0.79, W, 10 * u);
  const x = 90 * u, y = H * 0.27, w = 250 * u, h = 330 * u;
  c.fillStyle = mix(p.bg, p.accent, 0.4); c.fillRect(x, y, w, h);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = alpha("#FFFFFF", dk ? 0.22 : 0.7);
  for (let i = 0; i < 2; i++) { const cx = x + (((t * 26 + i * 190) % 420) - 80) * u, cy = y + (90 + i * 120) * u; [[0, 0, 34], [36, -12, 42], [78, 0, 32]].forEach(([a, b, r]) => { c.beginPath(); c.arc(cx + a * u, cy + b * u, r * u, 0, 7); c.fill(); }); }
  c.restore(); c.strokeStyle = mix(p.bg, p.ink, dk ? 0.5 : 0.1); c.lineWidth = 14 * u; c.strokeRect(x, y, w, h); c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke();
};

// ---- 下面几种在这批原片里没有见到，是补充的 ----

// 柔光流动：几团大光慢慢漂
D.aurora = (c, W, H, t, p) => {
  const dk = isDark(p.bg); fill(c, W, H, p.bg);
  [[0.2, 0.18, 0.9, p.accent, 0], [0.85, 0.42, 0.85, mix(p.accent, p.ink, 0.45), 2], [0.3, 0.86, 1, mix(p.accent, p.bg, 0.35), 4]].forEach(([x, y, r, col, s]) =>
    radial(c, W, H, W * (x + 0.12 * Math.sin(t * 0.5 + s)), H * (y + 0.06 * Math.cos(t * 0.42 + s)), W * r, col, dk ? 0.5 : 0.36));
};

// 等高线：一圈圈细线慢慢变形
D.contour = (c, W, H, t, p) => {
  const u = W / 1080, dk = isDark(p.bg); fill(c, W, H, p.bg); c.lineWidth = 2 * u;
  for (let k = 3; k <= 26; k++) {
    c.strokeStyle = k % 5 === 0 ? alpha(p.accent, 0.75) : alpha(p.ink, dk ? 0.16 : 0.15); c.beginPath();
    for (let a = 0; a <= 120; a++) { const th = (a / 120) * Math.PI * 2, n = vnoise(3 + 1.5 * Math.cos(th) + k * 0.07, 3 + 1.5 * Math.sin(th) + t * 0.12), r = (k * 54 + (n - 0.5) * 330 * Math.min(1, k / 9)) * u; const x = W * 0.62 + r * Math.cos(th), y = H * 0.4 + r * 1.12 * Math.sin(th); a ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
  }
};

// 纸纹：细颗粒 + 几根纤维，不动的底也不死板
D.paper = (c, W, H, t, p) => {
  const u = W / 1080, dk = isDark(p.bg), seed = Math.floor(t * 8) % 4; fill(c, W, H, p.bg);
  for (let i = 0; i < 9000; i++) { const a = rnd(i + seed * 911); c.fillStyle = alpha(a > 0.5 ? p.ink : "#FFFFFF", (dk ? 0.13 : 0.2) * a); c.fillRect(rnd(i * 1.7 + seed) * W, rnd(i * 2.3 + seed) * H, 4 * u, 4 * u); }
  c.lineWidth = 1.6 * u;
  for (let i = 0; i < 70; i++) { const x = rnd(i + 400) * W, y = rnd(i + 500) * H, a = rnd(i + 600) * 6.3, l = (20 + 44 * rnd(i + 700)) * u; c.strokeStyle = alpha(p.ink, dk ? 0.2 : 0.2); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l * 0.5 * Math.cos(a + 0.6), y + l * 0.5 * Math.sin(a + 0.6), x + l * Math.cos(a), y + l * Math.sin(a)); c.stroke(); }
};

// 大字底：关键词放到出血大，比底色深一点，慢慢横移
D.bigword = (c, W, H, t, p) => {
  const u = W / 1080, w = p.word || "DEMO"; fill(c, W, H, p.bg);
  c.font = `900 ${470 * u}px "Inter Variable",Inter,"PingFang SC",sans-serif`; c.textBaseline = "middle"; c.textAlign = "left";
  const tw = c.measureText(w + " ").width;
  for (let r = 0; r < 5; r++) { c.fillStyle = r === 2 ? alpha(p.accent, 0.85) : alpha(p.ink, isDark(p.bg) ? 0.07 : 0.06); const dir = r % 2 ? 1 : -1; let x = ((dir * t * 46 * u - r * 210 * u) % tw + tw) % tw - tw; for (; x < W; x += tw) c.fillText(w, x, (190 + r * 390) * u); }
};

// 半调：网点从一角由大变小
D.halftone = (c, W, H, t, p) => {
  const u = W / 1080, s = 34 * u; fill(c, W, H, p.bg); c.fillStyle = p.accent;
  for (let j = 0; j * s * 0.87 < H + s; j++) for (let i = 0; i * s < W + s; i++) {
    const x = i * s + (j % 2 ? s / 2 : 0), y = j * s * 0.87, k = (x / W) * 0.35 + (y / H) * 0.85 + 0.07 * Math.sin(t * 1.1 + x / (190 * u)) - 0.42, r = Math.max(0, Math.min(1, k * 1.25)) * s * 0.56;
    if (r > 0.6 * u) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  }
};

// id、名字、在哪见过、什么时候用。seen 为空 = 量过的原片里没有，是补充的；jp = 日语视频里的，排在后面。
export const BACKGROUNDS = [
  { id: "stage", name: "彩色舞台", seen: "@thealexyorgov", use: "一段一个颜色，没有真人也不单调", pal: "stageblue" },
  { id: "dotgrid", name: "虚线网格", seen: "@felixbravoai", use: "上半屏放产品截图，下半屏放人", pal: "paperwhite" },
  { id: "icons", name: "图标暗纹 + 光", seen: "@andiexplains", use: "讲工具、插件；光的颜色跟着内容换", pal: "nightlime" },
  { id: "nodes", name: "流程连线", seen: "@agent_guy_himanshu", use: "讲自动化：绿光沿着线跑到下一步", pal: "editor" },
  { id: "blurui", name: "虚化的界面", seen: "@lazyscaler", use: "报产品名的那一秒，前面放清楚的图标", pal: "ink" },
  { id: "ghostui", name: "界面残影 + 碎片", seen: "@pedrambuilds", use: "讲产品更新、冲突感强的开头", pal: "warmblack" },
  { id: "glow", name: "卡片底光", seen: "@pedrambuilds、@aadit.yaai", use: "只有一张卡时，让它跳出来", pal: "slateblack" },
  { id: "twotone", name: "两段渐变", seen: "@awakpenn", use: "合集、清单。上半留白放标题", pal: "lemon" },
  { id: "studio", name: "影棚渐变", seen: "@giulia.seabraa", use: "白色剪影小图、衬线斜体大字", pal: "terracotta" },
  { id: "terminal", name: "终端取景框", seen: "@benkimball.ai", use: "开源项目、命令行、排行榜", pal: "black" },
  { id: "dots", name: "点阵 + 亮波", seen: "", use: "讲架构、多个节点", pal: "ink" },
  { id: "grid", name: "细网格", seen: "@aadit.yaai", use: "录屏、步骤讲解。线要很淡", pal: "navy" },
  { id: "rays", name: "放射线", seen: "@hakase5974", use: "公布第一名、亮结果的那一两秒", pal: "cream", jp: true },
  { id: "slats", name: "竖条幕", seen: "@kyoheiai", use: "换段时过一下，也能当底", pal: "graphite", jp: true },
  { id: "spotlight", name: "聚光", seen: "@kyoheiai", use: "人抠出来站在中间", pal: "graphite", jp: true },
  { id: "flat", name: "扁平场景", seen: "@etra.management", use: "图解小故事、办公室场景", pal: "mist", jp: true },
  { id: "sphere", name: "粒子球", seen: "", use: "AI 助手、语音。说话时球会鼓起来", pal: "gold" },
  { id: "code", name: "代码滚动", seen: "", use: "讲开发、开源。压暗当纹理", pal: "slateblack" },
  { id: "aurora", name: "柔光流动", seen: "", use: "产品介绍，画面要高级一点", pal: "navy" },
  { id: "contour", name: "等高线", seen: "", use: "讲数据、地域、流程", pal: "warmwhite" },
  { id: "bigword", name: "大字底", seen: "", use: "海报感，人压在字前面", pal: "warmwhite" },
  { id: "halftone", name: "半调网点", seen: "", use: "海报感，两种纯色", pal: "lemon" },
  { id: "paper", name: "纸纹", seen: "", use: "纯色太平时垫一层", pal: "cream" },
];

// 每种底色配好的字色和点缀色。点缀色一条片子只用一种。
export const PALETTES = {
  black: { bg: "#000000", ink: "#FFFFFF", accent: "#1CE474" },
  ink: { bg: "#06080C", ink: "#F4F5F7", accent: "#E8623D" },
  warmblack: { bg: "#0A090B", ink: "#F6F1EA", accent: "#F25563" },
  slateblack: { bg: "#0C0F18", ink: "#F3F5FA", accent: "#EF4444" },
  editor: { bg: "#181D20", ink: "#EEF1F3", accent: "#6BE36B" },
  navy: { bg: "#13233F", ink: "#FFFFFF", accent: "#4C8DFF" },
  graphite: { bg: "#26282C", ink: "#FAF6EE", accent: "#F2A23A" },
  white: { bg: "#FCFCFC", ink: "#111111", accent: "#FDDC52" },
  warmwhite: { bg: "#FAF8F6", ink: "#1C1A17", accent: "#D9683F" },
  paperwhite: { bg: "#F5F2F4", ink: "#1B1A1D", accent: "#D57B54" },
  cream: { bg: "#FBF5E9", ink: "#2A2320", accent: "#E5883A" },
  stone: { bg: "#BFBCB4", ink: "#1D1B19", accent: "#3B55A5" },
  mist: { bg: "#E7EDF3", ink: "#20303C", accent: "#2E8B57" },
  brick: { bg: "#AC3D37", ink: "#FFF6EC", accent: "#FBF5E9" },
  terracotta: { bg: "#9E5A4B", ink: "#FFF8F2", accent: "#F3E3D6" },
  lemon: { bg: "#F7FF99", ink: "#0B0B0B", accent: "#4C0CD4" },
  // 背景专用
  nightlime: { bg: "#080C19", ink: "#FFFFFF", accent: "#B9F23A" },
  gold: { bg: "#08070C", ink: "#FFFFFF", accent: "#F0B24A" },
  // 彩色舞台的六面墙，从 @thealexyorgov 那条取的
  stageblue: { bg: "#0C0806", ink: "#FFFFFF", accent: "#1E3A9E" },
  stagegreen: { bg: "#0C0806", ink: "#FFFFFF", accent: "#14572E" },
  stagebrick: { bg: "#0C0806", ink: "#FFFFFF", accent: "#7A341F" },
  stagemagenta: { bg: "#0C0806", ink: "#FFFFFF", accent: "#6E1A4F" },
  stagered: { bg: "#0C0806", ink: "#FFFFFF", accent: "#7A1718" },
};

export const drawBg = (ctx, id, W, H, t, p) => { ctx.save(); (D[id] || D.solid)(ctx, W, H, t, p); ctx.restore(); };
