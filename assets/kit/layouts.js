// 真人 + demo 的版式。数字都是占整个画面的比例（0–1），从原片截图里量的，误差大约 ±1%。
//   person  真人画面 [x, y, w, h]；cutout = 抠像，没有背景；blur = 人虚化
//   demo    产品画面 [x, y, w, h]；behind = 夹在背景墙和人之间，被头挡住一块
//   hook    压在头后面的大标题的中线；title 常驻标题的中线；cap 字幕的中线；capStyle 见 references/motion.md
// frames 有两格的，是前后两个镜头。jp = 日语视频里的，排在后面。
export const LAYOUTS = [
  {
    id: "hook-split", name: "标题压头后 → 上屏下人", seen: "@bradfordmarais", bg: "white", tag: "开头 + 讲解",
    when: "口播介绍一个工具，最通用", beat: "开头 4–8 秒全屏人，大标题被头挡住一点；讲步骤时上 43% 换成界面，人在下面不切",
    frames: [
      { label: "开头", hook: 0.25, person: [0, 0, 1, 1], low: true, cap: 0.57 },
      { label: "讲解", demo: [0, 0, 1, 0.43], person: [0, 0.43, 1, 0.57], cap: 0.43, capStyle: "pill" },
    ],
  },
  {
    id: "result-code", name: "上结果下代码", seen: "@chrisoh.zip", bg: "editor", tag: "写代码、做效果",
    when: "一边写一边看效果", beat: "开头人举着道具；中间上半放效果、下半代码一行行打出来；结尾回到人",
    frames: [
      { label: "开头", hook: 0.25, person: [0, 0, 1, 1], low: true, hands: true },
      { label: "过程", result2: [0, 0, 1, 0.5], codepane: [0, 0.5, 1, 0.5], cap: 0.475 },
    ],
  },
  {
    id: "cut", name: "全屏来回切", seen: "@mavgpt", bg: "white", tag: "口播",
    when: "界面要看得清楚", beat: "真人 3–7 秒 → demo 8–20 秒 → 真人 2 秒，全部硬切",
    frames: [
      { label: "真人", person: [0, 0, 1, 1], pill: 0.16, cap: 0.8 },
      { label: "demo", demo: [0.04, 0.08, 0.92, 0.66], bare: true, cap: 0.8 },
    ],
  },
  {
    id: "head-card", name: "卡片夹在人和墙之间", seen: "@itsmariahbrunner", bg: "brick", tag: "观点、新闻",
    when: "人一直讲，证据一张张换", beat: "卡片占上面 30%，头盖住卡片下沿；3–4 秒换一张，没证据时就只有人",
    frames: [
      { label: "横幅", banner: 0.3, demo: [0.06, 0.05, 0.88, 0.21], behind: true, person: [0, 0, 1, 1], low: true, cap: 0.77 },
      { label: "单张卡", demo: [0.07, 0.1, 0.86, 0.22], behind: true, person: [0, 0, 1, 1], low: true, cap: 0.77 },
    ],
  },
  {
    id: "blur-card", name: "人虚掉，卡片清楚", seen: "@chrisoh.zip", bg: "warmwhite", tag: "分几步讲",
    when: "步骤清单 + 细节截图", beat: "看细节时人虚化、卡片到中间；讲概念时人清楚、卡片退到胸口以下；上面的清单一条条加",
    frames: [
      { label: "看细节", person: [0, 0, 1, 1], blur: true, steps: 0.13, demo: [0.06, 0.31, 0.88, 0.38], cap: 0.735 },
      { label: "讲概念", person: [0, 0, 1, 1], steps: 0.13, demo: [0.06, 0.63, 0.88, 0.29], cap: 0.585 },
    ],
  },
  {
    id: "chest-card", name: "胸口弹卡", seen: "@dini_inabottle", bg: "cream", tag: "短片",
    when: "6–10 秒，亮一次结果", beat: "前 3 秒只有人；第 3 秒字幕和卡片同一帧一起出现",
    frames: [
      { label: "0–3 秒", person: [0, 0, 1, 1], cap: 0.5 },
      { label: "3–6 秒", person: [0, 0, 1, 1], cap: 0.5, demo: [0.19, 0.54, 0.62, 0.215], result: true },
    ],
  },
  {
    id: "corner-cutout", name: "界面铺满，人站右下角", seen: "@lazyscaler", bg: "warmwhite", tag: "新功能",
    when: "手机界面、竖屏录屏", beat: "人抠出来，占右下 52% × 45%；换界面的同一帧，人也挪一下位置",
    frames: [{ demo: [0.04, 0.05, 0.92, 0.7], bare: true, person: [0.44, 0.55, 0.62, 0.45], cutout: true, cap: 0.82, capStyle: "serif", capX: 0.75 }],
  },
  {
    id: "person-top-split", name: "上人下屏", seen: "@lazyscaler", bg: "white", tag: "跟着做",
    when: "一步步点哪里", beat: "人占上 50%，中间一条黑字幕带，录屏占下 46%，镜头跟着鼠标放大",
    frames: [{ person: [0, 0, 1, 0.5], seam: [0.5, 0.045], demo: [0, 0.545, 1, 0.455], cap: 0.5225, capStyle: "plain" }],
  },
  {
    id: "desk-type", name: "工位 + 输入框", seen: "@silvan.json", bg: "ink", tag: "不说话",
    when: "边敲键盘边打字", beat: "一个镜头到底，只有输入框里的字在动",
    frames: [{ title: 0.14, person: [0, 0.176, 1, 0.354], side: true, demo: [0.048, 0.53, 0.952, 0.42], input: true }],
  },
  {
    id: "greenscreen", name: "抠像站在帖子前", seen: "@digitalsamaritan", bg: "black", tag: "新闻",
    when: "借热帖开场", beat: "开头 4 秒左右，然后切到实拍屏幕验证",
    frames: [{ post: true, pill: 0.35, person: [0.1, 0.43, 0.8, 0.44], cutout: true, cap: 0.76 }],
  },
  {
    id: "title-card-person", name: "标题 + 卡片 + 小人窗", seen: "@benkimball.ai", bg: "black", tag: "排行榜",
    when: "一条条过工具", beat: "换一条就换标题和卡片，人窗不动；每隔几条切一次全屏真人",
    frames: [{ title: 0.19, accentTitle: true, demo: [0.13, 0.25, 0.74, 0.23], cap: 0.525, person: [0.21, 0.59, 0.54, 0.41], round: true }],
  },
  {
    id: "list-preview", name: "左清单右预览", seen: "@awakpenn", bg: "lemon", tag: "合集",
    when: "一条片讲 5–12 个功能", beat: "讲到哪一条，左边那条变色，右边换视频；最后 6 秒切真人",
    frames: [{ bigTitle: true, list: [0.04, 0.27, 0.34, 0.54], demo: [0.415, 0.288, 0.505, 0.502], video: true, cta: [0.1, 0.866, 0.8, 0.084] }],
  },
  {
    id: "stage", name: "彩色舞台", seen: "@thealexyorgov", bg: "stageblue", tag: "没有真人",
    when: "有一个小角色来演", beat: "角色站左边不动，右边的卡片从右进、往左出；换段时墙换颜色",
    frames: [{ stage: "#1E3A9E", mascot: true, demo: [0.36, 0.17, 0.58, 0.22], cap: 0.62, capStyle: "block", dot: true }],
  },
  {
    id: "code-only", name: "全用代码画", seen: "@aadit.yaai", bg: "navy", tag: "没有真人",
    when: "讲一个操作技巧", beat: "字幕在上，窗口在下；说到哪里就把哪里放大 3 倍",
    frames: [{ cap: 0.2, boxcap: true, demo: [0.02, 0.28, 0.96, 0.46], zoom: true }],
  },
  {
    id: "plain-object", name: "纯色底演步骤", seen: "@aiconstantly", bg: "stone", tag: "没有真人",
    when: "教程，一步一张图", beat: "标题只换后半句，中间一个物件，字幕在下面很小；4 秒左右换一张",
    frames: [{ stepTitle: 0.1, demo: [0.14, 0.2, 0.72, 0.4], flatcard: true, cap: 0.735, capStyle: "small" }],
  },
  {
    id: "demo-top", name: "上屏下人，字幕描边", seen: "@kyoheiai", bg: "warmwhite", jp: true,
    when: "口播讲步骤，人一直在", beat: "上面每 2–4 秒换一张；字幕压在分界线上",
    frames: [{ demo: [0, 0, 1, 0.5], person: [0, 0.5, 1, 0.5], cap: 0.48, stroke: true }],
  },
  {
    id: "header-card", name: "顶栏 + 中间卡", seen: "@hakase5974", bg: "graphite", jp: true,
    when: "观众随时划进来都看得懂", beat: "标题一直在；卡片每 3 秒换一张，字幕在卡片正下方",
    frames: [{ header: 0.26, title: 0.18, person: [0, 0.26, 1, 0.74], noface: true, demo: [0.04, 0.33, 0.92, 0.29], cap: 0.67, stroke: true }],
  },
  {
    id: "big-card", name: "大卡挡住上半身", seen: "@kei.sns521", bg: "cream", jp: true,
    when: "把一段提示词完整打出来", beat: "先露脸 10 秒，再盖卡片；手在下面继续比划",
    frames: [{ person: [0, 0, 1, 1], demo: [0.05, 0.165, 0.9, 0.54], input: true }],
  },
  {
    id: "desk-card", name: "桌面 + 浮卡", seen: "@fumi_ai_life", bg: "mist", jp: true,
    when: "不露脸", beat: "桌面视频循环；一步一张卡，卡片下面一条字幕",
    frames: [{ desk: true, demo: [0.12, 0.15, 0.76, 0.29], cap: 0.498, strip: true }],
  },
];

// ---------- 画版式图（SVG 字符串，1080×1920 的画布） ----------
const W = 1080, H = 1920;
const X = (v) => Math.round(v * W), Y = (v) => Math.round(v * H);
let uid = 0;

const bar = (x, y, w, h, f, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${f}" opacity="${o}"/>`;

// 人：房间 + 头 + 头发 + 肩，正面；side = 侧坐敲电脑；noface = 只到下巴
const person = (b, o = {}) => {
  const [x, y, w, h] = [X(b[0]), Y(b[1]), X(b[2]), Y(b[3])], id = "p" + uid++, cx = x + w / 2;
  const s = Math.min(w / 1080, h / 900) * (h > 1500 ? 1.15 : 1), r = o.round ? 44 : 0;
  const room = o.cutout ? "" : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#C9B8A6"/><rect x="${x}" y="${y + h * 0.82}" width="${w}" height="${h * 0.18}" fill="#A98F78"/><rect x="${x + w * 0.07}" y="${y + h * 0.08}" width="${w * 0.17}" height="${h * 0.2}" fill="#E9DED0"/><rect x="${x + w * 0.78}" y="${y + h * 0.05}" width="${w * 0.15}" height="${h * 0.3}" fill="#8FA58C"/>`;
  let body;
  if (o.side) {
    const k = h / 680, bx = x + w * 0.3, by = y + h;
    body = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#3B2530"/><rect x="${x + w * 0.72}" y="${y}" width="${w * 0.28}" height="${h}" fill="#D81E5B"/><rect x="${x}" y="${by - 150 * k}" width="${w}" height="${150 * k}" fill="#6E4B3C"/>
    <path d="M${bx - 190 * k} ${by} V${by - 330 * k} Q${bx - 170 * k} ${by - 430 * k} ${bx - 40 * k} ${by - 430 * k} Q${bx + 60 * k} ${by - 420 * k} ${bx + 80 * k} ${by - 300 * k} L${bx + 300 * k} ${by - 190 * k} L${bx + 280 * k} ${by - 130 * k} L${bx + 30 * k} ${by - 170 * k} V${by} Z" fill="#17181C"/>
    <circle cx="${bx + 10 * k}" cy="${by - 520 * k}" r="${88 * k}" fill="#E8B796"/><path d="M${bx - 10 * k} ${by - 438 * k} Q${bx - 118 * k} ${by - 450 * k} ${bx - 96 * k} ${by - 560 * k} Q${bx - 60 * k} ${by - 650 * k} ${bx + 40 * k} ${by - 622 * k} Q${bx + 92 * k} ${by - 600 * k} ${bx + 78 * k} ${by - 566 * k} Q${bx + 10 * k} ${by - 580 * k} ${bx - 10 * k} ${by - 530 * k} Z" fill="#3C2A21"/>
    <path d="M${bx + 250 * k} ${by - 130 * k} H${bx + 480 * k} L${bx + 540 * k} ${by - 310 * k}" fill="none" stroke="#B9BDC6" stroke-width="${16 * k}" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else {
    const hy = o.noface ? y - 190 * s : o.low ? y + h * 0.43 : h > 1500 ? y + h * 0.39 : y + h * 0.4, R = 190 * s;
    const sh = hy + R * 1.5;
    body = `<path d="M${cx - 480 * s} ${y + h} V${sh + 260 * s} Q${cx - 460 * s} ${sh + 60 * s} ${cx - 150 * s} ${sh} H${cx + 150 * s} Q${cx + 460 * s} ${sh + 60 * s} ${cx + 480 * s} ${sh + 260 * s} V${y + h} Z" fill="#2B3A55"/>
    <rect x="${cx - 84 * s}" y="${hy + R * 0.6}" width="${168 * s}" height="${R * 1.15}" rx="${80 * s}" fill="#D9A584"/>
    <path d="M${cx - R * 1.22} ${hy + R * 0.95} Q${cx - R * 1.35} ${hy - R * 1.35} ${cx} ${hy - R * 1.32} Q${cx + R * 1.35} ${hy - R * 1.35} ${cx + R * 1.22} ${hy + R * 0.95} Z" fill="#3C2A21"/>
    <ellipse cx="${cx}" cy="${hy + R * 0.05}" rx="${R * 0.92}" ry="${R * 1.1}" fill="#E8B796"/>
    <path d="M${cx - R * 0.95} ${hy - R * 0.2} Q${cx - R * 0.7} ${hy - R * 1.1} ${cx} ${hy - R * 1.08} Q${cx + R * 0.7} ${hy - R * 1.1} ${cx + R * 0.95} ${hy - R * 0.2} Q${cx} ${hy - R * 0.62} ${cx - R * 0.95} ${hy - R * 0.2} Z" fill="#3C2A21"/>
    <circle cx="${cx - R * 0.36}" cy="${hy + R * 0.1}" r="${R * 0.075}" fill="#2A1C16"/><circle cx="${cx + R * 0.36}" cy="${hy + R * 0.1}" r="${R * 0.075}" fill="#2A1C16"/>
    <path d="M${cx - R * 0.28} ${hy + R * 0.58} Q${cx} ${hy + R * 0.8} ${cx + R * 0.28} ${hy + R * 0.58}" stroke="#8E3F38" stroke-width="${R * 0.085}" fill="none" stroke-linecap="round"/>`;
    if (o.noface || o.hands) body += `<ellipse cx="${cx - 210 * s}" cy="${y + h * 0.8}" rx="${130 * s}" ry="${82 * s}" fill="#E8B796" transform="rotate(-18 ${cx - 210 * s} ${y + h * 0.8})"/><ellipse cx="${cx + 220 * s}" cy="${y + h * 0.76}" rx="${130 * s}" ry="${82 * s}" fill="#E8B796" transform="rotate(20 ${cx + 220 * s} ${y + h * 0.76})"/>`;
  }
  return `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath></defs><g clip-path="url(#${id})"${o.blur ? ' filter="url(#soft)"' : ""}>${o.part === "body" ? "" : room}${o.part === "room" ? "" : body}</g>`;
};

const demo = (b, f, A) => {
  const [x, y, w, h] = [X(b[0]), Y(b[1]), X(b[2]), Y(b[3])], dk = f.input && f.side, bg = f.input && f.side ? "#1B1919" : "#FFFFFF", ink = dk ? "#EDE9E4" : "#1B1D22", id = "d" + uid++;
  const full = b[2] >= 0.99, r = full ? 0 : 34, pad = Math.min(60, w * 0.07);
  let s = f.flatcard ? `<rect x="${x + 16}" y="${y + 16}" width="${w}" height="${h}" fill="#1D1B19"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="#1D1B19" stroke-width="6"/>` : f.bare ? "" : `<rect x="${x}" y="${y + 12}" width="${w}" height="${h}" rx="${r}" fill="#000" opacity="${full ? 0 : 0.16}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${bg}"/>`;
  if (f.video) s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#23262E"/><rect x="${x}" y="${y + h * 0.62}" width="${w}" height="${h * 0.38}" rx="${r}" fill="#3A4150"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="78" fill="#fff"/><path d="M${x + w / 2 - 22} ${y + h / 2 - 36} L${x + w / 2 + 40} ${y + h / 2} L${x + w / 2 - 22} ${y + h / 2 + 36} Z" fill="#23262E"/>`;
  else if (f.zoom) s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#10141D"/><rect x="${x}" y="${y + h * 0.3}" width="${w}" height="${h * 0.36}" fill="#1D2431"/><text x="${x + w * 0.05}" y="${y + h * 0.53}" font-size="108" font-weight="600" fill="#F4F6FA">git<tspan fill="#F5B640">hub</tspan>.com/demo</text><rect x="${x + w * 0.185}" y="${y + h * 0.56}" width="184" height="12" rx="6" fill="#F5B640"/><path d="M${x + w * 0.38} ${y + h * 0.62} l0 150 l40 -36 l30 62 l36 -18 l-30 -60 l54 -6 Z" fill="#EF4444" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>`;
  else if (f.input) {
    const bw = w - pad * 2, bh = Math.min(h * 0.5, 420), by = y + h - bh - pad * (dk ? 2.6 : 1);
    s += `<circle cx="${x + pad}" cy="${y + 38}" r="11" fill="#FF5F57"/><circle cx="${x + pad + 34}" cy="${y + 38}" r="11" fill="#FEBC2E"/><circle cx="${x + pad + 68}" cy="${y + 38}" r="11" fill="#28C840"/><rect x="${x + pad}" y="${by}" width="${bw}" height="${bh}" rx="34" fill="${dk ? "#2A2726" : "#F3F4F6"}"/><text x="${x + pad + 44}" y="${by + 92}" font-size="52" fill="${ink}">把明早要交的方案</text><text x="${x + pad + 44}" y="${by + 168}" font-size="52" fill="${ink}">写完，先给我看<tspan fill="${A}">|</tspan></text><circle cx="${x + pad + bw - 66}" cy="${by + bh - 62}" r="38" fill="${A}"/><path d="M${x + pad + bw - 66} ${by + bh - 44} v-34 m-15 14 l15 -15 l15 15" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (f.result) {
    s += `<rect x="${x + 36}" y="${y + 36}" width="${w * 0.4}" height="${h - 72}" rx="18" fill="${A}"/><path d="M${x + 60} ${y + h - 80} l${w * 0.1} -110 l${w * 0.08} 60 l${w * 0.11} -150" stroke="#fff" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + [0, 1, 2, 3].map((i) => bar(x + w * 0.54, y + 62 + i * (h - 110) / 4, w * (i ? 0.36 : 0.26), i ? 22 : 36, i ? "#C9CDD4" : "#1B1D22")).join("");
  } else {
    const n = f.bare ? 4 : h > 700 ? 4 : 3, top = y + (f.bare ? 150 : h * 0.1), rh = (h - (f.bare ? 150 : h * 0.16)) / n;
    if (f.bare) s += `<text x="${x + 20}" y="${y + 84}" font-size="70" font-weight="700" fill="#1B1D22">4 个 agent 在干活</text>`;
    s += `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath></defs><g clip-path="url(#${id})">` + ["查客户", "写邮件", "记会议", "提醒跟进"].slice(0, n).map((tx, i) => {
      const ry = top + i * rh, q = Math.min(rh * 0.6, 130), hi = i === 1, fs = Math.min(58, rh * 0.36);
      return `<rect x="${x + pad}" y="${ry + (rh - q) / 2}" width="${q}" height="${q}" rx="${q * 0.26}" fill="${hi ? A : "#ECEEF1"}"/>${hi ? `<rect x="${x + pad + q + 28}" y="${ry + rh / 2 - fs * 0.92}" width="${fs * 3.4}" height="${fs * 1.2}" rx="8" fill="#FDDC52"/>` : ""}<text x="${x + pad + q + 38}" y="${ry + rh / 2 + fs * 0.06}" font-size="${fs}" font-weight="600" fill="#1B1D22">${tx}</text>${bar(x + pad + q + 38, ry + rh / 2 + fs * 0.5, (w - pad * 2 - q - 60) * [0.94, 0.6, 0.4, 0.2][i], 12, hi ? A : "#C9CDD4")}`;
    }).join("") + "</g>";
  }
  return s;
};

const cap = (f, y, P) => {
  const cy = Y(y), onDark = f.person || f.desk || f.post || P.dark;
  if (f.boxcap) return `<text x="540" y="${cy + 24}" font-size="74" text-anchor="middle" fill="#8E9DB8">它有个 <tspan font-weight="800" fill="#fff">秘密</tspan></text><rect x="562" y="${cy - 56}" width="176" height="106" fill="#EF4444" fill-opacity=".22" stroke="#EF4444" stroke-width="5"/><circle cx="562" cy="${cy - 56}" r="13" fill="#EF4444" stroke="#fff" stroke-width="5"/><circle cx="738" cy="${cy + 50}" r="13" fill="#EF4444" stroke="#fff" stroke-width="5"/>`;
  const cx = X(f.capX || 0.5);
  if (f.capStyle === "pill") return `<rect x="${cx - 130}" y="${cy - 50}" width="260" height="100" rx="22" fill="#8C8F94" opacity=".92"/><text x="${cx}" y="${cy + 23}" font-size="64" font-weight="700" text-anchor="middle" fill="#fff">字幕</text>`;
  if (f.capStyle === "serif") return `<text x="${cx}" y="${cy + 28}" font-size="92" font-weight="700" text-anchor="middle" fill="#fff" font-family="'Songti SC','Noto Serif SC',serif" stroke="#000" stroke-opacity=".35" stroke-width="6" paint-order="stroke">字幕</text>`;
  if (f.capStyle === "plain") return `<text x="${cx}" y="${cy + 20}" font-size="56" font-weight="600" text-anchor="middle" fill="#fff">点这里，添加连接</text>`;
  if (f.capStyle === "small") return `<text x="${cx}" y="${cy + 18}" font-size="52" font-weight="500" text-anchor="middle" fill="${P.ink}">先把这一步做完</text>`;
  if (f.capStyle === "block") return `<text x="430" y="${cy + 24}" font-size="76" font-weight="700" text-anchor="middle" fill="#fff">让它</text><rect x="530" y="${cy - 52}" width="290" height="102" rx="12" fill="#F2B82E"/><text x="675" y="${cy + 24}" font-size="76" font-weight="700" text-anchor="middle" fill="#1B1408">打给你</text>`;
  if (f.strip) return `<rect x="190" y="${cy - 52}" width="700" height="104" rx="6" fill="#2B2F36" opacity=".82"/><text x="540" y="${cy + 20}" font-size="56" text-anchor="middle" fill="#fff">先打开这个设置</text>`;
  if (f.stroke) return `<text x="540" y="${cy + 30}" font-size="84" font-weight="900" text-anchor="middle" fill="#fff" stroke="#111" stroke-width="18" paint-order="stroke" stroke-linejoin="round">一步<tspan fill="#FFD83D">自动完成</tspan></text>`;
  return `<text x="540" y="${cy + 28}" font-size="88" font-weight="900" text-anchor="middle" fill="${onDark ? "#fff" : "#1B1D22"}" ${onDark ? 'stroke="#000" stroke-opacity=".5" stroke-width="10" paint-order="stroke" stroke-linejoin="round"' : ""}>字幕</text>`;
};

export const layoutSvg = (f, P) => {
  const A = P.accent === "#FDDC52" ? "#D9683F" : P.accent, dk = P.dark; let s = "";
  s += f.bgless ? "" : `<rect width="${W}" height="${H}" fill="${P.bg}"/>`;
  if (f.bigTitle) s = `<defs><linearGradient id="lg${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#FEFEFE"/><stop offset=".66" stop-color="${P.bg}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#lg${uid++})"/>`;
  if (f.desk) s += `<rect width="${W}" height="${H}" fill="#7DB7E8"/><circle cx="250" cy="330" r="90" fill="#fff"/><circle cx="350" cy="350" r="120" fill="#fff"/><circle cx="470" cy="360" r="80" fill="#fff"/><rect y="0" x="0" width="130" height="1150" fill="#F1E8DA"/><rect x="950" y="0" width="130" height="1150" fill="#F1E8DA"/><rect y="1120" width="${W}" height="800" fill="#C89B6C"/><rect x="250" y="1380" width="580" height="190" rx="26" fill="#E65BC8"/>${[0, 1, 2].map((r) => [...Array(9)].map((_, i) => `<rect x="${276 + i * 60}" y="${1402 + r * 54}" width="46" height="40" rx="8" fill="#FFD0F3"/>`).join("")).join("")}<path d="M1080 1500 Q880 1440 720 1460 Q680 1490 730 1530 Q820 1600 1080 1760 Z" fill="#F4E9E2"/>`;
  if (f.post) s += `<rect width="${W}" height="${H}" fill="#000"/><circle cx="110" cy="220" r="46" fill="#8A93A3"/>${bar(180, 190, 260, 24, "#fff")}${bar(180, 230, 180, 18, "#6B7280")}${bar(64, 320, 900, 30, "#E5E7EB")}${bar(64, 376, 760, 30, "#E5E7EB")}${bar(64, 470, 940, 30, "#E5E7EB")}${bar(64, 526, 640, 30, "#E5E7EB")}<rect x="40" y="620" width="1000" height="980" rx="28" fill="#39414F"/><rect x="40" y="1690" width="1000" height="110" rx="55" fill="#16181C"/>`;
  if (f.stage) { const hz = 1037, g = "st" + uid++; s += `<defs><radialGradient id="${g}" cx=".5" cy=".55" r=".75"><stop offset="0" stop-color="${f.stage}"/><stop offset="1" stop-color="#0D1A46"/></radialGradient></defs><rect width="${W}" height="${hz}" fill="url(#${g})"/><rect y="${hz}" width="${W}" height="${H - hz}" fill="#0C0806"/><rect y="${hz - 2}" width="${W}" height="4" fill="#fff" opacity=".3"/>`; }
  const po = { ...f, hands: f.hands || (f.demo && f.demo[3] > 0.5 && f.person && f.person[3] > 0.9) };
  if (f.person && (f.behind || f.hook)) {
    s += person(f.person, { ...po, part: "room" });
    if (f.banner) s += `<rect width="${W}" height="${Y(f.banner)}" fill="${P.bg}"/>`;
    if (f.behind) s += demo(f.demo, f, f.banner ? P.bg : "#D9683F");
    if (f.hook) s += `<defs><linearGradient id="hk${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></linearGradient></defs><text x="540" y="${Y(f.hook) - 96}" font-size="58" font-weight="700" text-anchor="middle" fill="#fff">让 AI 帮你做</text><text x="540" y="${Y(f.hook) + 74}" font-size="206" font-weight="900" text-anchor="middle" letter-spacing="-8" fill="url(#hk${uid++})">81% 的活</text>`;
    s += person(f.person, { ...po, part: "body" });
  } else if (f.person && !f.cutout) s += person(f.person, po);
  if (f.result2) { const h = Y(f.result2[3]); s += `<rect width="${W}" height="${h}" fill="#B9AE9C"/><rect y="${h - 190}" width="${W}" height="190" fill="#8E8271"/>` + [[90, 600, 300, "#36B37E"], [430, 560, 330, "#8B6BE8"], [790, 620, 260, "#F2A93B"]].map(([x, y, w, c]) => `<path d="M${x} ${y + 130} v-60 q10 -40 60 -46 l50 -70 q10 -14 30 -14 h${w - 210} q20 0 34 16 l44 66 q50 6 52 46 v62 Z" fill="${c}" opacity=".9"/><circle cx="${x + 70}" cy="${y + 132}" r="36" fill="#22252B"/><circle cx="${x + w - 62}" cy="${y + 132}" r="36" fill="#22252B"/>`).join(""); }
  if (f.codepane) { const y0 = Y(f.codepane[1]); s += `<rect y="${y0}" width="${W}" height="${H - y0}" fill="#181D20"/>` + [[0, 300, 190], [1, 420, 240], [1, 260, 0], [2, 380, 160], [2, 300, 260], [1, 200, 0], [0, 340, 120], [1, 480, 0]].map(([i, a, b], k) => `<text x="84" y="${y0 + 152 + k * 78}" font-size="34" text-anchor="end" fill="#56606A">${k + 12}</text>${bar(124 + i * 60, y0 + 130 + k * 78, a, 24, k % 3 === 1 ? "#7FB4F5" : "#C9D2DB", 0.85)}${b ? bar(144 + i * 60 + a, y0 + 130 + k * 78, b, 24, "#E59A6B", 0.9) : ""}`).join("") + `<rect x="684" y="${y0 + 660}" width="8" height="54" fill="#fff"/>`; }
  if (f.header) s += `<rect width="${W}" height="${Y(f.header)}" fill="#26282C"/>`;
  if (f.seam) s += `<rect y="${Y(f.seam[0])}" width="${W}" height="${Y(f.seam[1])}" fill="#0B0B0C"/>`;
  if (f.demo && !f.behind) s += demo(f.demo, f, f.stage ? "#E8825A" : A);
  if (f.person && f.cutout) s += person(f.person, po);
  if (f.mascot) s += `<ellipse cx="270" cy="1012" rx="200" ry="40" fill="none" stroke="#7FE0C3" stroke-width="5"/><rect x="262" y="716" width="16" height="60" fill="#3FA98A"/><circle cx="270" cy="708" r="24" fill="#F2B82E"/><rect x="140" y="770" width="260" height="190" rx="70" fill="#7FE0C3"/><rect x="176" y="812" width="188" height="92" rx="46" fill="#103C31"/><circle cx="226" cy="858" r="18" fill="#fff"/><circle cx="314" cy="858" r="18" fill="#fff"/><rect x="196" y="954" width="48" height="56" rx="20" fill="#3FA98A"/><rect x="296" y="954" width="48" height="56" rx="20" fill="#3FA98A"/>`;
  if (f.dot) s += `<circle cx="130" cy="1500" r="62" fill="#F2B82E"/><circle cx="130" cy="1486" r="24" fill="#E8B796"/><path d="M86 1540 q44 -50 88 0" fill="#2B3A55"/>`;
  if (f.steps) s += ["1. 先写好说明", "2. 连上邮箱", "3.", "4."].map((x, i) => `<text x="390" y="${Y(f.steps) + i * 62}" font-size="46" font-weight="${i === 1 ? 800 : 500}" fill="#fff" ${'stroke="#000" stroke-opacity=".35" stroke-width="6" paint-order="stroke"'}>${x}</text>`).join("");
  if (f.stepTitle) s += `<text x="540" y="${Y(f.stepTitle) + 24}" font-size="74" font-weight="600" text-anchor="middle" fill="${P.ink}"><tspan fill="${A}">第 2 步</tspan> 写一份说明</text>`;
  if (f.list) { const [x, y, , h] = f.list, n = 8; s += `<rect x="${X(x) + 18}" y="${Y(y)}" width="10" height="${Y(h)}" fill="${A}"/>` + [...Array(n)].map((_, i) => { const cy = Y(y) + (i / (n - 1)) * Y(h), on = i === 2; return `<circle cx="${X(x) + 23}" cy="${cy}" r="22" fill="${A}"/><text x="${X(x) + 66}" y="${cy + 16}" font-size="46" font-weight="${on ? 800 : 500}" fill="${on ? A : "#111"}">${["自动建档", "查官网", "写邮件", "记会议", "排优先级", "提醒跟进", "出周报", "同步日历"][i]}</text>`; }).join(""); }
  if (f.bigTitle) s += `<text x="70" y="312" font-size="270" font-weight="900" fill="#0B0B0B" letter-spacing="-14">8</text><text x="270" y="190" font-size="92" font-weight="900" fill="#0B0B0B">件事可以交给</text><rect x="262" y="216" width="560" height="114" fill="${A}"/><text x="284" y="306" font-size="92" font-weight="900" fill="#fff">AI 自动做</text>`;
  if (f.cta) { const [x, y, w, h] = f.cta; s += `<rect x="${X(x)}" y="${Y(y)}" width="${X(w)}" height="${Y(h)}" rx="34" fill="none" stroke="${A}" stroke-width="5"/><text x="540" y="${Y(y + h / 2) + 20}" font-size="58" font-weight="800" text-anchor="middle" fill="#0B0B0B">评论区领清单</text>`; }
  if (f.title && !f.bigTitle) s += f.accentTitle ? `<text x="540" y="${Y(f.title) + 10}" font-size="92" font-weight="900" text-anchor="middle" fill="${A}">第 3 名</text>` : f.header ? `<text x="540" y="${Y(f.title) - 20}" font-size="92" font-weight="900" text-anchor="middle" fill="#F6C46A">AI 客服</text><text x="540" y="${Y(f.title) + 90}" font-size="80" font-weight="900" text-anchor="middle" fill="#fff">5 个好用提示词</text>` : `<text x="540" y="${Y(f.title) + 26}" font-size="78" font-weight="800" text-anchor="middle" fill="${dk ? "#fff" : "#111"}">睡前发给 AI 的一句话</text>`;
  if (f.pill) s += `<rect x="190" y="${Y(f.pill) - 100}" width="700" height="200" rx="30" fill="#fff"/><text x="540" y="${Y(f.pill) - 14}" font-size="70" font-weight="800" text-anchor="middle" fill="#111">AI 给我配了</text><text x="540" y="${Y(f.pill) + 70}" font-size="70" font-weight="800" text-anchor="middle" fill="#111">一个销售团队</text>`;
  if (f.cap) s += cap(f, f.cap, P);
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="Inter,'PingFang SC','Noto Sans SC',sans-serif"><defs><filter id="soft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="26"/></filter></defs>${s}</svg>`;
};
