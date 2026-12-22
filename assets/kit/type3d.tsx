// 立体的字（2026-12-22，照 @joelvanbeekfilms、@visualsmisic 放大重看以后写的）。复制到 src/kit/，和 kit.tsx 放一起，index.tsx 里调一次 loadFat()。
// 字是真的站在三维空间里：一圈字绕着身体、大字立在头后面、字躺在地上。前后、大小、虚实、明暗都是按位置算出来的。
// 单位：人站的平面 z=0，那里 1 就是画面上 1 像素；z 大 = 离镜头近，z 小 = 在人后面。人的层次固定是 1000。
import React, { createContext, useContext, useId } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, ease, FONTS, FontId } from "./kit";

const D = 1600, io = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }), back = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
/** 镜头的一站：第 at 帧起走 d 帧，看向 (x, y)，放大 zoom；ry 左右绕着转几度，rx 上下 */
export type Cam3 = { at: number; d?: number; x?: number; y?: number; zoom?: number; rx?: number; ry?: number };
type Eye = { x: number; y: number; zoom: number; rx: number; ry: number };
const eye = (C: Cam3[], f: number): Eye => {
  const full = (c: Cam3): Eye => ({ x: c.x ?? 540, y: c.y ?? 960, zoom: c.zoom ?? 1, rx: c.rx ?? 0, ry: c.ry ?? 0 });
  let e = full(C[0]); for (const c of C.slice(1)) { const k = io(f, c.at, c.at + (c.d ?? 20)), n = full({ ...e, ...c }); e = { x: e.x + (n.x - e.x) * k, y: e.y + (n.y - e.y) * k, zoom: e.zoom * Math.pow(n.zoom / e.zoom, k), rx: e.rx + (n.rx - e.rx) * k, ry: e.ry + (n.ry - e.ry) * k }; }
  return { ...e, zoom: e.zoom * (1 + f * 0.0006), ry: e.ry + Math.sin(f * 0.035) * 1.6, rx: e.rx + Math.sin(f * 0.027 + 1) * 0.8 }; // 停着也在慢慢飘
};
const M = () => new DOMMatrix(), turn = (m: DOMMatrix, x = 0, y = 0, z = 0) => { let r = m; if (z) r = r.rotateAxisAngle(0, 0, 1, z); if (x) r = r.rotateAxisAngle(1, 0, 0, x); if (y) r = r.rotateAxisAngle(0, 1, 0, y); return r; };
const lens = () => { const p = M(); p.m34 = -1 / D; return p; };
type World = { S: DOMMatrix; V: DOMMatrix; zero: number; blur: number; focus: number };
const Ctx = createContext<World>(null as unknown as World);
/** 三维舞台。里面放 Wall、Body、Ring、Arch、Line3、Floor3、Slab，先后顺序不用管，谁近谁在上面 */
export const Stage3: React.FC<{ cam?: Cam3[]; blur?: number; focus?: number; children: React.ReactNode }> = ({ cam = [{ at: 0 }], blur = 34, focus = 0, children }) => {
  const e = eye(cam, useCurrentFrame()), zero = D - D / e.zoom, V = turn(M().translate(0, 0, zero), e.rx, e.ry).translate(-e.x, -e.y, 0);
  return <AbsoluteFill style={{ isolation: "isolate", overflow: "hidden" }}><Ctx.Provider value={{ S: M().translate(540, 960).multiply(lens()), V, zero, blur, focus }}>{children}</Ctx.Provider></AbsoluteFill>;
};
/** 一个东西摆在 m 这个位置：画面上的变换、离镜头多近、多虚、正对还是背对、受多少光 */
const look = (w: World, m: DOMMatrix) => {
  const v = w.V.multiply(m), d = D - v.m43, s = D / d, s0 = D / (D - w.zero - w.focus), l = Math.hypot(v.m31, v.m32, v.m33) || 1, n = [v.m31 / l, v.m32 / l, v.m33 / l], front = -n[0] * v.m41 - n[1] * v.m42 + n[2] * d > 0, g = front ? 1 : -1;
  return { t: w.S.multiply(v), s, gone: d < 150, z: 1000 + Math.round(v.m43 - w.zero), blur: Math.min(30, Math.max(0, Math.abs(s / s0 - 1) - 0.1) * w.blur), front, lum: Math.min(1.05, 0.58 + 0.5 * Math.max(0, g * (-0.22 * n[0] - 0.42 * n[1] + 0.88 * n[2]))) };
};

export type Ink = { face: [string, string]; side: string };
/** 字的颜色：正面从上到下两种（上亮下暗），侧面更深 */
export const INKS = { white: { face: ["#FFFFFF", "#DADCE2"], side: "#8C909B" }, orange: { face: ["#FF7436", "#F04A0C"], side: "#8E2A05" }, ink: { face: ["#34353C", "#121216"], side: "#5A5D68" }, red: { face: ["#F0202C", "#C60D1C"], side: "#6B0510" }, grey: { face: ["#B9BCC4", "#9A9DA6"], side: "#73767F" } } satisfies Record<string, Ink>;
export type InkId = keyof typeof INKS;
type Look = { size: number; ink?: InkId | Ink; font?: FontId; thick?: number; fat?: number; shadow?: number };
/** 一个立体的字：同一个字叠很多层，后面的层是侧面，最前面一层有上亮下暗的渐变。thick 厚度、fat 再加粗，都是字号的几分之几 */
const Glyph: React.FC<Look & { ch: string; m: DOMMatrix; o?: number; soft?: number; bias?: number }> = ({ ch, m, size, ink = "white", font = "fat", thick = 0.12, fat = 0.03, shadow = 0.34, o = 1, soft = 0, bias = 0 }) => {
  const w = useContext(Ctx), q = look(w, m), id = "g" + useId().replace(/[^a-z0-9]/gi, ""), C: Ink = typeof ink === "string" ? INKS[ink] : ink, F = FONTS[font], B = size * 1.5, dp = size * thick; if (q.gone || o <= 0) return null;
  const n = dp < 1 ? 0 : Math.min(26, Math.max(3, Math.ceil((dp * q.s) / 2.6))), b = q.blur + soft, lay = Array.from({ length: n + 1 }, (_, i) => i), T = q.t.translate(-B / 2, -B / 2);
  const one = (i: number, top: boolean) => <svg key={i} width={B} height={B} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transformOrigin: "0 0", transform: T.translate(0, 0, n ? (-dp * i) / n : 0).toString() }}>{top ? <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={B / 2 - size * 0.46} y2={B / 2 + size * 0.46}><stop stopColor={C.face[0]} /><stop offset="1" stopColor={C.face[1]} /></linearGradient></defs> : null}<text x={B / 2} y={B / 2 + size * F.size * 0.37} textAnchor="middle" fontFamily={F.font} fontWeight={F.weight} fontSize={size * F.size} fill={top ? `url(#${id})` : C.side} stroke={top ? `url(#${id})` : C.side} strokeWidth={size * fat} strokeLinejoin="round">{ch}</text></svg>;
  return <div style={{ position: "absolute", left: 0, top: 0, zIndex: q.z + bias, opacity: o, filter: `brightness(${q.lum.toFixed(3)})${b > 0.4 ? ` blur(${b.toFixed(1)}px)` : ""}${shadow ? ` drop-shadow(0 ${size * 0.06 * q.s}px ${size * 0.09 * q.s}px rgba(8,8,14,${shadow}))` : ""}` }}>{(q.front ? [...lay].reverse() : lay).map((i) => one(i, i === (q.front ? 0 : n)))}</div>;
};
const adv = (c: string, _font: FontId = "fat") => (/[\u2E80-\uFFEF]/.test(c) ? 0.97 : /[ilI1.,·'! ]/.test(c) ? 0.34 : /[mwMW]/.test(c) ? 0.86 : 0.62);
/** 每个字中心离整个词中心多远，单位是字号 */
const spread = (t: string, font?: FontId, gap = 1) => { const A = [...t].map((c) => adv(c, font) * gap), L = A.reduce((a, b) => a + b, 0); let x = -L / 2; return { L, at: A.map((a) => { const c = x + a / 2; x += a; return c; }) }; };

/** 一圈字绕着身体：近的在身前、大、虚，转到后面被人挡住、看得到反面。(x, y) 是圈的中心，r 半径，tilt 负数 = 从上往下看，mid 停在正前方时整句的中间在几度（0 正对，负数偏左）。进来时从一边甩进来 18 帧，停住以后还慢慢转 */
export const Ring: React.FC<Look & { at: number; out?: number; children: string; x?: number; y: number; r?: number; tilt?: number; roll?: number; mid?: number; spin?: number; from?: number; gap?: number }> = ({ at, out = 1e9, children, x = 540, y, r = 430, tilt = -13, roll = -5, mid = 0, spin = 0.5, from = -170, gap = 1.04, ...L }) => {
  const f = useCurrentFrame(), P = spread(children, L.font, gap); if (f < at || f > out + 8) return null;
  return <>{[...children].map((ch, i) => { const k = ease(f, at + i, at + 18 + i), a = mid + ((P.at[i] * L.size) / r) * (180 / Math.PI) * (1 + (1 - k) * 0.5) + (1 - k) * from + spin * (f - at); return <Glyph key={i} ch={ch} {...L} o={Math.min(1, (f - at) / 3) * (1 - ease(f, out, out + 6))} soft={(1 - k) * 7} m={turn(turn(M().translate(x, y, 0), tilt, 0, roll), 0, a).translate(0, 0, r)} />; })}</>;
};
/** 头后面的大字，沿着弧站着，中间的字高一点；一个字一个字从侧面转正（90° → 0，10 帧，冲过头一点），转的时候看得见厚度 */
export const Arch: React.FC<Look & { at: number; out?: number; children: string; x?: number; y: number; z?: number; bend?: number; curl?: number; gap?: number; tallness?: number; rise?: number }> = ({ at, out = 1e9, children, x = 540, y, z = -240, bend = 9, curl = 9, gap = 1, tallness = 1, rise = 0, ...L }) => {
  const f = useCurrentFrame(), P = spread(children, L.font, gap), n = children.length; if (f < at || f > out + 8) return null;
  return <>{[...children].map((ch, i) => { const u = P.at[i] / (P.L / 2 || 1), k = back(f, at + i * 3, at + 12 + i * 3), s = 1 + (1 - u * u) * rise; return <Glyph key={i} ch={ch} {...L} o={f < at + i * 3 ? 0 : 1 - ease(f, out, out + 6)} soft={Math.abs(1 - k) * 8} m={turn(M().translate(x + P.at[i] * L.size, y + u * u * bend * L.size * 0.022 * n, z - (1 - k) * 260), 0, (1 - k) * -100 - u * curl, u * bend).scale(s, s * tallness)} />; })}</>;
};
/** 绕着头站一圈的字，字头朝外。(x, y) 是头的中心，r 半径，mid 是整个词的中间在几点钟方向（0 是正上方，-50 左上，50 右上）。一个字一个字转正 */
export const Halo: React.FC<Look & { at: number; out?: number; children: string; x?: number; y: number; z?: number; r: number; mid: number; gap?: number; step?: number }> = ({ at, out = 1e9, children, x = 540, y, z = 0, r, mid, gap = 1, step = 3, ...L }) => {
  const f = useCurrentFrame(), P = spread(children, L.font, gap); if (f < at || f > out + 8) return null;
  return <>{[...children].map((ch, i) => { const k = back(f, at + i * step, at + 11 + i * step), a = mid + ((P.at[i] * L.size) / r) * (180 / Math.PI) - (1 - k) * 34; return <Glyph key={i} ch={ch} {...L} o={f < at + i * step ? 0 : 1 - ease(f, out, out + 6)} soft={Math.abs(1 - k) * 8} m={turn(turn(M().translate(x, y, z), 0, 0, a).translate(0, -r, 0), 0, (1 - k) * 95)} />; })}</>;
};
/** 一行直的字。(x, y) 是整行中心；align="left" 时 x 是左边。ry 让它斜着站，pop=从镜头前面落下去，rise=从下面冒上来 */
export const Line3: React.FC<Look & { at: number; out?: number; children: string; x?: number; y: number; z?: number; rx?: number; ry?: number; rz?: number; align?: "left"; gap?: number; tallness?: number; step?: number; enter?: "drop" | "rise" | "flip" }> = ({ at, out = 1e9, children, x = 540, y, z = 0, rx = 0, ry = 0, rz = 0, align, gap = 1, tallness = 1, step = 2, enter = "rise", ...L }) => {
  const f = useCurrentFrame(), P = spread(children, L.font, gap), x0 = align === "left" ? (P.L * L.size) / 2 : 0; if (f < at || f > out + 8) return null;
  return <>{[...children].map((ch, i) => { const k = back(f, at + i * step, at + 9 + i * step), g = 1 - k; return <Glyph key={i} ch={ch} {...L} o={Math.min(1, Math.max(0, (f - at - i * step + 1) / 2)) * (1 - ease(f, out, out + 6))} soft={Math.abs(g) * 9} m={turn(turn(M().translate(x, y, z), rx, ry, rz).translate(x0 + P.at[i] * L.size, enter === "rise" ? g * L.size * 0.7 : 0, enter === "drop" ? g * 700 : 0), enter === "flip" ? g * -100 : enter === "rise" ? g * -60 : 0).scale(1, tallness)} />; })}</>;
};
/** 躺在地上的字。y 是地面，z 是字中心离人多远（正数在人前面）。先立着，再一个一个往后倒下去 */
export const Floor3: React.FC<Look & { at: number; children: string; x?: number; y: number; z?: number; ry?: number; gap?: number; tallness?: number; step?: number; lie?: number }> = ({ at, children, x = 540, y, z = 200, ry = 0, gap = 1, tallness = 1.25, step = 2, lie = 90, ...L }) => {
  const f = useCurrentFrame(), P = spread(children, L.font, gap), h = L.size * 0.5 * tallness; if (f < at) return null;
  return <>{[...children].map((ch, i) => { const k = back(f, at + i * step, at + 12 + i * step); return <Glyph key={i} ch={ch} {...L} o={f < at + i * step ? 0 : 1} soft={Math.abs(1 - k) * 5} m={turn(turn(M().translate(x, y, z), 0, ry).translate(P.at[i] * L.size, 0, h), lie * k).translate(0, -h, 0).scale(1, tallness)} />; })}</>;
};
/** 一整层平的东西：墙（z=-700，grow 放大到盖满）、人（z=0） */
export const Layer3: React.FC<{ z?: number; grow?: number; order?: number; sharp?: boolean; filter?: string; children: React.ReactNode }> = ({ z = 0, grow = 1, order, sharp, filter, children }) => {
  const w = useContext(Ctx), q = look(w, M().translate(540, 960, z)); return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: order ?? q.z, transformOrigin: "0 0", transform: q.t.scale(grow).translate(-540, -960).toString(), filter: `${!sharp && q.blur > 0.4 ? `blur(${(q.blur / q.s / grow).toFixed(1)}px) ` : ""}${filter ?? ""}` || undefined }}>{children}</div>;
};
/** 人。后面有一圈柔的影子落在大字上，人和字才分得开 */
export const Body: React.FC<{ children: React.ReactNode }> = ({ children }) => <Layer3 sharp order={1000} filter="drop-shadow(0 6px 34px rgba(6,6,12,.5))">{children}</Layer3>;
/** 有厚度的一块板（手机、卡片）。(x, y, z) 是中心，ry 斜着站；floor 写地面的高度就有倒影 */
export const Slab: React.FC<{ x: number; y: number; z?: number; w: number; h: number; ry?: number; rx?: number; round?: number; edge?: string; floor?: number; o?: number; children: React.ReactNode }> = ({ x, y, z = 0, w: W, h: H, ry = 0, rx = 0, round = 34, edge = "#0B0C10", floor, o = 1, children }) => {
  const w = useContext(Ctx), m = turn(M().translate(x, y, z), rx, ry), q = look(w, m); if (q.gone || o <= 0) return null;
  const put = (m2: DOMMatrix, d: number): React.CSSProperties => ({ position: "absolute", left: 0, top: 0, width: W, height: H, borderRadius: round, transformOrigin: "0 0", transform: w.S.multiply(w.V.multiply(m2)).translate(-W / 2, -H / 2, d).toString() }), face = <div style={{ position: "absolute", inset: 0, borderRadius: round, overflow: "hidden", boxShadow: `inset 0 0 0 5px ${edge}` }}>{children}<div style={{ position: "absolute", inset: 0, borderRadius: round, boxShadow: `inset 0 0 0 6px ${edge}, inset 0 2px 0 6px rgba(255,255,255,.12)`, background: "linear-gradient(115deg, rgba(255,255,255,.13), rgba(255,255,255,0) 34%)" }} /></div>;
  return <div style={{ position: "absolute", left: 0, top: 0, zIndex: q.z, opacity: o, filter: `brightness(${(0.4 + q.lum * 0.6).toFixed(3)})${q.blur > 0.4 ? ` blur(${q.blur.toFixed(1)}px)` : ""}` }}>
    {floor === undefined ? null : <div style={{ ...put(turn(M().translate(x, 2 * floor - y, z), -rx, ry).scale(1, -1), 0), opacity: 0.3, filter: "blur(5px)", WebkitMaskImage: "linear-gradient(0deg,#000,transparent 46%)" }}>{face}</div>}
    {[18, 14, 10, 6, 3].map((d) => <div key={d} style={{ ...put(m, -d), background: `color-mix(in oklab, ${edge} 78%, #fff)` }} />)}<div style={put(m, 0)}>{face}</div></div>;
};
/** 地面：一片躺着的平面，中间有一团光 */
export const Ground: React.FC<{ y: number; light?: string; dark?: string; z?: number }> = ({ y, light = "#4A4D57", dark = "#0C0D11", z = -200 }) => {
  const w = useContext(Ctx), G = 5200; return <div style={{ position: "absolute", left: 0, top: 0, width: G, height: G, zIndex: 1, transformOrigin: "0 0", transform: w.S.multiply(w.V.multiply(turn(M().translate(540, y, z), 90))).translate(-G / 2, -G / 2).toString(), background: `radial-gradient(closest-side, ${light} 0, color-mix(in oklab, ${light} 45%, ${dark}) 26%, ${dark} 62%)` }} />;
};
/** 一张桌子，人坐在后面。y 是桌面高度。半身素材的下边正好藏在桌沿后面，人就能放小、四周留出空来放字；字立在桌面上用 Ring（tilt={0}，y = 桌面 − 字号一半） */
export const Table: React.FC<{ y: number; deep?: number; top?: string; front?: string }> = ({ y, deep = 640, top = "#C9CCD2", front = "#8F939B" }) => {
  const w = useContext(Ctx), W = 3600, box = (m: DOMMatrix, h: number, bg: string, order: number): React.ReactNode => <div style={{ position: "absolute", left: 0, top: 0, width: W, height: h, zIndex: order, transformOrigin: "0 0", transform: w.S.multiply(w.V.multiply(m)).translate(-W / 2, 0).toString(), background: bg }} />;
  return <>{box(turn(M().translate(540, y, 12), 90), deep, `radial-gradient(1100px 90% at 50% 34%, color-mix(in oklab, ${top} 72%, #fff) 0, ${top} 55%, color-mix(in oklab, ${top} 84%, #000) 100%)`, 1001)}{box(M().translate(540, y, 12 + deep), 1200, `linear-gradient(180deg, color-mix(in oklab, ${front} 80%, #fff) 0, ${front} 16px, color-mix(in oklab, ${front} 62%, #000) 700px)`, 1002)}</>;
};
