// 2026-12-22 从五条 reel 里量出来的动效。数字和出处见 references/motion.md「第二批」。和 kit.tsx 放在一起用。
// 所有 at 都是「这个镜头里的第几帧」。
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, ease, FONTS, FontId } from "./kit";

const inOut = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const abs = (s: React.CSSProperties): React.CSSProperties => ({ position: "absolute", whiteSpace: "nowrap", lineHeight: 1, ...s });

// ---------- 1. 大字和绕着头的字（@hypervisuals.in）。镜头、远近虚实、飘带在 space.tsx ----------
/** 会流动的渐变字：底色从 from 到 to，一道亮光一直从左往右扫。alpha 是字最下面的不透明度，小于 1 就能透出后面的墙 */
const fluid = (f: number, from: string, to: string, alpha = 1): React.CSSProperties => ({
  backgroundImage: `linear-gradient(112deg, transparent 45%, rgba(255,255,236,.9) 50%, transparent 55%), linear-gradient(170deg, ${from} 12%, ${to} 88%)`,
  backgroundSize: "300% 100%, 100% 100%", backgroundPosition: `${115 - ((f * 2.6) % 150)}% 0, 0 0`, WebkitBackgroundClip: "text", color: "transparent",
  WebkitMaskImage: alpha < 1 ? `linear-gradient(180deg, #000 30%, rgba(0,0,0,${alpha}) 92%)` : undefined,
});
/** 整条片最重的那个词。放在 Person 前面写，就会压在人后面。
 *  letters = 一个字一个字长出来（BIGGEST BRANDS 那种）：每个字从下边一个小点涨到满，6 帧，隔 letters 帧出下一个，刚出来时糊、半透明；
 *  不写 letters 就整个词从左上角一个小点涨到满幅（第 0 帧 15%，第 1 帧 60%，6 帧到位）。字里一直有光在流；frame = 外面一圈细虚线 */
export const KeyWord: React.FC<{ at: number; y: number; size: number; tall?: number; from?: string; to?: string; alpha?: number; frame?: boolean; letters?: number; children: string }> = ({ at, y, size, tall = 1.6, from = "#F39A12", to = "#FFE52E", alpha = 1, letters, frame = !letters, children }) => {
  const f = useCurrentFrame(), n = f - at, k = letters ? 1 + Math.min(0.03, Math.max(0, n) * 0.0012) : [0.15, 0.6, 0.72, 0.82, 0.89, 0.95][n] ?? 1 + Math.min(0.012, (n - 6) * 0.0006);
  return n < 0 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}><div style={{ position: "relative", transformOrigin: letters ? "50% 100%" : "0 0", transform: `scale(${k})`, height: size * tall * 1.12, padding: "0 18px" }}>
    {frame ? <div style={{ position: "absolute", inset: "-14px 0", border: "2.5px dashed rgba(255,255,255,.75)" }} /> : null}
    <div style={{ whiteSpace: "nowrap", fontFamily: FONTS.hei.font, fontWeight: 900, fontSize: size, lineHeight: 1.12, letterSpacing: "-0.05em", transformOrigin: "0 0", transform: `scaleY(${tall})`, ...(letters ? {} : fluid(n, from, to, alpha)) }}>
      {letters ? [...children].map((ch, i) => { const m = n - i * letters, e = ease(m, -1, 6); return <span key={i} style={{ display: "inline-block", transformOrigin: "40% 100%", opacity: m < 0 ? 0 : 0.35 + 0.65 * e, transform: `translateY(${(1 - e) * 26}px) scale(${0.16 + 0.84 * e})`, filter: `${e < 0.98 ? `blur(${(1 - e) * 12}px) ` : ""}drop-shadow(0 10px 18px rgba(0,0,0,.3))`, ...fluid(n * 1.2 - i * 9 + 60, from, to, alpha) }}>{ch}</span>; }) : children}</div>
  </div></div>;
};
/** 身体下半截压一层黑色透明渐变，白字才不会糊在浅色衣服上。写在 Person 后面、Orbit 前面 */
export const Scrim: React.FC<{ from?: number; color?: string; k?: number }> = ({ from = 1330, color = "4,6,26", k = 0.86 }) => <div style={{ position: "absolute", left: -200, right: -200, top: from, bottom: -400, background: `linear-gradient(180deg, rgba(${color},0) 0, rgba(${color},${k * 0.72}) 200px, rgba(${color},${k}) 420px)` }} />;
/** 环绕的字。字排在一个圆上，整圈转进来，转得快的几帧带拖影。cx、cy、r 是圆，圆心放在脸上。halo 用 r=400；front 用大圆（r=760），小圆头尾的字会斜得认不出，10 个字以内。
 *  mode="halo" 贴着头顶：从耳边（-85°）绕到头顶，12 帧，之后一直慢慢转。写在 Person 前面
 *  mode="front" 从身前绕过：从右边扫进来，5 帧，冲过头 5° 再慢慢退回来，带白光。写在 Person 后面
 *  words = [字, 第几帧说到, 是不是重点]：没说到的字先透着，说到才亮。out = 第几帧往左扫出去 */
export type OrbitWord = [string, number, boolean?];
export const Orbit: React.FC<{ at: number; out?: number; words: OrbitWord[]; mode: "halo" | "front"; cx?: number; cy: number; r: number; size: number; from?: string; to?: string; line?: string }> = ({ at, out, words, mode, cx = 540, cy, r, size, from = "#FFA51F", to = "#FFFFFF", line }) => {
  const f = useCurrentFrame(), id = "orb" + React.useId().replace(/[^a-z0-9]/gi, ""), halo = mode === "halo";
  if (f < at) return null;
  const ang = (x: number) => { const n = x - at + 1; let a = halo ? -85 * (1 - ease(n, 0, 12)) + Math.max(0, n - 6) * 0.22 : -112 + 117 * ease(n, 0, 6) - 8 * inOut(n, 6, 40); if (out !== undefined && x > out) a += 150 * Math.pow(Math.min(1, (x - out) / 6), 2); return a; };
  const a = ang(f), v = Math.abs(a - ang(f - 0.6)), N = v > 1.2 ? 9 : 1, gone = out === undefined ? 1 : 1 - ease(f, out + 3, out + 6);
  const chars = words.flatMap(([t, w, key]) => [...t].map((ch) => ({ ch, w, key }))), hex = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  const mixc = (k: number) => `rgb(${[0, 1, 2].map((i) => Math.round(hex(from, i) + (hex(to, i) - hex(from, i)) * k)).join(",")})`;
  const text = <text fontFamily={FONTS.hei.font} fontWeight={850} fontSize={size} letterSpacing="-0.02em" textAnchor="middle"><textPath href={`#${id}`} startOffset="50%">{chars.map(({ ch, w, key }, i) => <tspan key={i} fill={halo ? mixc(Math.min(1, Math.max(0, (i / chars.length - 0.3) * 2.2))) : key ? from : to} opacity={0.36 + 0.64 * ease(f, w, w + 4)}>{ch}</tspan>)}</textPath></text>;
  const L = Math.PI * r, d = halo ? `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}` : `M ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${cx + r} ${cy}`, R = r + size * 0.42;
  return <svg width="1080" height="1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: gone, filter: `${N > 1 ? `blur(${Math.min(5, v * 0.22)}px) ` : ""}drop-shadow(0 0 ${halo ? 10 : 16}px rgba(255,255,255,${halo ? 0.25 : 0.55})) drop-shadow(0 8px 22px rgba(0,0,0,.45))` }}><path id={id} d={d} fill="none" />
    {line ? <path d={`M ${cx + R * 0.94} ${cy + R * 0.34} A ${R} ${R} 0 0 1 ${cx - R * 0.94} ${cy + R * 0.34}`} fill="none" stroke={line} strokeWidth={9} strokeLinecap="round" strokeDasharray={L * 1.2} strokeDashoffset={L * 1.2 * (1 - ease(f, at + 2, at + 14))} style={{ filter: `drop-shadow(0 0 10px ${line}) drop-shadow(0 0 30px ${line})` }} /> : null}
    {Array.from({ length: N }, (_, i) => <g key={i} opacity={N > 1 ? 0.2 : 1} transform={`rotate(${ang(f - (i / N) * 0.6)} ${cx} ${cy})`}>{text}</g>)}</svg>;
};

// ---------- 2. 清单：编号压在头后面、切镜头闪一下（@swerikcodes） ----------
/** 「#2」压在头后面，占画面宽的八成。第 0 帧就有四成透，8 帧才变实，同时从下面 57 px 飘上来、前 4 帧糊着。
 *  停下来以后也不是死的：从上到下越来越透，能看见后面的墙，还有一道光在字里慢慢走。
 *  后面的背景要有纹理（光幕、房间、百叶），纯色底上看不出透 */
export const NumberBehind: React.FC<{ at: number; y: number; size?: number; from?: string; to?: string; alpha?: number; children: React.ReactNode }> = ({ at, y, size = 760, from = "#FFFB3D", to = "#FFC814", alpha = 0.34, children }) => {
  const f = useCurrentFrame(), n = f - at, k = ease(n, 0, 10), o = interpolate(n, [0, 1, 2, 3, 5, 8], [0.42, 0.58, 0.7, 0.8, 0.92, 1], clamp), bl = interpolate(n, [0, 4], [16, 0], clamp);
  return n < 0 ? null : <div style={abs({ left: -200, right: -200, top: y, display: "flex", justifyContent: "center", opacity: o, filter: bl > 0.2 ? `blur(${bl}px)` : undefined, transform: `translateY(${(1 - k) * 57 - Math.min(12, n * 0.25)}px)` })}><span style={{ fontFamily: FONTS.hei.font, fontWeight: 900, fontSize: size, letterSpacing: "-0.055em", padding: "0 .08em 0 .02em", ...fluid(n * 0.8, from, to, alpha) }}>{children}</span></div>;
};
/** 切镜头时闪 3–4 帧。white = 切之前 3 帧全白；invert = 整个画面变成底片，跨在切点两边（人脸变成底片有点吓人，画面里没有人脸时才用）。
 *  放在整条片的最上层，at 写切点的帧号。一条片最多 3 次 */
export const FlashCut: React.FC<{ at: number; kind?: "invert" | "white" }> = ({ at, kind = "white" }) => {
  const f = useCurrentFrame(), on = kind === "invert" ? f >= at - 2 && f < at + 2 : f >= at - 3 && f < at;
  return on ? <AbsoluteFill style={kind === "invert" ? { backdropFilter: "invert(1)" } : { background: "#fff" }} /> : null;
};

// ---------- 3. 头伸出框（@nick_saraev、@swerikcodes） ----------
export type Box = { x: number; y: number; w: number; h: number };
const Handles: React.FC<{ b: Box; color: string }> = ({ b, color }) => <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxShadow: `inset 0 0 0 4px ${color}` }}>
  {[[0, 0], [0.5, 0], [1, 0], [0, 0.5], [1, 0.5], [0, 1], [0.5, 1], [1, 1]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x * (b.w - 4) - 9, top: y * (b.h - 4) - 9, width: 22, height: 22, boxSizing: "border-box", background: "#fff", border: `4px solid ${color}` }} />)}</div>;
/** 设计软件里选中东西的那种框：4 px 蓝线加八个 22 px 的白底小方块。人窗和卡片都用同一种，一条片里要么都有，要么都没有 */
export const SelectBox: React.FC<{ b: Box; color?: string; children?: React.ReactNode }> = ({ b, color = "#3457D5", children }) => <><div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, overflow: "hidden" }}>{children}</div><Handles b={b} color={color} /></>;
/** 人在窗里，头和头发伸到窗外面：左、右、下裁掉，上面不裁。里面放一个 Person，坐标还是整个画面的坐标。
 *  顺序是：窗里的底 → 蓝线和方块 → 人。线从头后面过，最上面中间那个方块也被头挡住；画在人前面就穿帮了。
 *  room = 窗里的底：最好是没抠过的原片，没有就用 Room；不要平涂一块颜色。grow = 窗从下往上长出来，10 帧；人一直在 */
export const PersonWindow: React.FC<{ b: Box; room?: React.ReactNode; fill?: string; round?: number; handles?: string; grow?: number; children: React.ReactNode }> = ({ b, room, fill = "#CFC6BB", round = 0, handles, grow, children }) => {
  const f = useCurrentFrame(), k = grow === undefined ? 1 : ease(f, grow, grow + 10), h = b.h * k, w: Box = { x: b.x, y: b.y + b.h - h, w: b.w, h };
  return <><div style={{ position: "absolute", left: w.x, top: w.y, width: w.w, height: w.h, background: fill, borderRadius: `${round}px ${round}px 0 0`, overflow: "hidden" }}>{room}</div>
    {handles && k > 0.02 ? <Handles b={w} color={handles} /> : null}
    <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, clipPath: "inset(-900px 4px 0 4px)" }}><div style={{ position: "absolute", left: -b.x, top: -b.y, width: 1080, height: 1920 }}>{children}</div></div></>;
};
/** 画出来的房间，虚掉的：暖墙、木格栅、台灯、窗光。原片背景已经抠没了的时候，垫在 PersonWindow 或身后。有原片就别用它 */
export const Room: React.FC<{ blur?: number }> = ({ blur = 15 }) => <div style={{ position: "absolute", inset: -60, filter: `blur(${blur}px)`, background: "linear-gradient(100deg,#4A3A2F 0,#6E5846 38%,#8A715B 62%,#5B4838 100%)" }}>
  <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "19%", background: "repeating-linear-gradient(90deg,#8A5A35 0 26px,#3A2416 26px 42px)" }} />
  <div style={{ position: "absolute", left: "23%", top: "16%", width: "12%", height: "26%", background: "#D9CDB8", border: "10px solid #2E2219", boxSizing: "border-box" }} />
  <div style={{ position: "absolute", right: "4%", top: "-6%", width: "40%", height: "80%", borderRadius: "50%", background: "radial-gradient(closest-side,rgba(255,206,134,.95),rgba(255,178,92,.4) 45%,rgba(255,170,80,0))" }} />
  <div style={{ position: "absolute", right: "15%", top: "15%", width: "15%", height: "23%", background: "#FFE9BE", clipPath: "polygon(20% 0,80% 0,100% 100%,0 100%)" }} />
  <div style={{ position: "absolute", right: "21.5%", top: "38%", width: "2.4%", height: "24%", background: "#2B1D12" }} />
  <div style={{ position: "absolute", left: 0, right: 0, top: "61%", bottom: 0, background: "linear-gradient(180deg,#9C856C,#4E3E31 60%)" }} />
  <div style={{ position: "absolute", left: "12%", top: "40%", width: "13%", height: "30%", borderRadius: "46% 54% 40% 60%", background: "#3F5A3C" }} /></div>;
/** 说到哪几个字，色块从左往右刷过去。蓝色 6 帧像鼠标选中，黄色 10 帧像荧光笔 */
export const Sweep: React.FC<{ at: number; color?: string; frames?: number; ink?: string; children: React.ReactNode }> = ({ at, color = "#F7DC5F", frames = 10, ink, children }) => {
  const k = interpolate(useCurrentFrame(), [at, at + frames], [0, 100], clamp);
  return <span style={{ position: "relative", display: "inline-block", padding: "0 .12em", margin: "0 -.12em", color: k > 50 && ink ? ink : undefined, backgroundImage: `linear-gradient(${color},${color})`, backgroundRepeat: "no-repeat", backgroundSize: `${k}% 100%`, borderRadius: 6 }}>{children}</span>;
};
/** 换一条内容：标题往上翻（y，4 帧），卡片整排往左推（x，10 帧）。人和字幕都不动。items[i] 在第 at[i] 帧到位 */
export const Swap: React.FC<{ items: React.ReactNode[]; at: number[]; axis: "x" | "y"; dist: number; b: Box; frames?: number }> = ({ items, at, axis, dist, b, frames = axis === "x" ? 10 : 4 }) => {
  const f = useCurrentFrame(); let pos = 0; at.forEach((a, i) => { if (i) pos += ease(f, a - 2, a - 2 + frames); });
  return <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, overflow: "hidden" }}>{items.map((it, i) => Math.abs(i - pos) >= 1 ? null : <div key={i} style={{ position: "absolute", inset: 0, transform: axis === "x" ? `translateX(${(i - pos) * dist}px)` : `translateY(${(i - pos) * dist}px)` }}>{it}</div>)}</div>;
};

// ---------- 4. 立体卡片一张张走过来、整块往上推（@sanji.chien） ----------
/** 卡片排在空间里：下一张先小小地待在右后方，轮到它就走到中间、转正；上一张往左前方走掉、变糊。一次 20 帧 */
export const Deck3D: React.FC<{ items: React.ReactNode[]; at: number[]; y: number; w: number; h: number; frames?: number }> = ({ items, at, y, w, h, frames = 20 }) => {
  const f = useCurrentFrame(); let pos = 0; at.forEach((a, i) => { if (i) pos += inOut(f, a - 8, a - 8 + frames); });
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, perspective: 1600 }}>{items.map((it, i) => {
    const d = i - pos, r = Math.max(0, d), l = Math.max(0, -d); if (r > 1.6 || l > 1) return null;
    return <div key={i} style={{ position: "absolute", left: 540 - w / 2, top: y, width: w, height: h, opacity: 1 - l, filter: l > 0.05 ? `blur(${l * 14}px)` : r > 0.05 ? `blur(${r * 3}px)` : undefined, zIndex: 10 - i, transform: `translate3d(${r * 760 - l * 760}px, ${r * -60}px, ${r * -900 + l * 260}px) rotateY(${r * -26 + l * 30}deg) scale(${1 + 0.0008 * Math.max(0, f - at[i])})` }}>{it}</div>; })}</div>;
};
/** 从全屏切到上下分屏：不硬切，整块往上推，8 帧，前几帧带竖着的模糊。a 是原来的画面，b 是从下面上来的 */
export const PushUp: React.FC<{ at: number; dist: number; a: React.ReactNode; b: React.ReactNode }> = ({ at, dist, a, b }) => {
  const f = useCurrentFrame(), k = ease(f, at, at + 8), v = (k - ease(f - 1, at, at + 8)) * dist;
  return <AbsoluteFill style={{ overflow: "hidden", filter: v > 6 ? "url(#push-blur)" : undefined }}><svg width="0" height="0" style={{ position: "absolute" }}><filter id="push-blur" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation={`0 ${Math.min(26, v * 0.1).toFixed(1)}`} /></filter></svg>
    <AbsoluteFill style={{ transform: `translateY(${-k * dist * 0.35}px)` }}>{a}</AbsoluteFill><AbsoluteFill style={{ transform: `translateY(${(1 - k) * dist}px)` }}>{b}</AbsoluteFill></AbsoluteFill>;
};
