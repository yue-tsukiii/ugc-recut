// 真的有远近的空间（@hypervisuals.in、@imzache）。复制到 src/kit/，和 kit.tsx、moves.tsx 放一起。
// 每样东西有一个深度 z：墙 -500，头后面的大字 -250，人 0，身前的字 200–500，快贴到镜头的字 700–1000。
// 镜头一动，近的走得快、远的走得慢；离人越远越虚。这两样都是算出来的，不用自己调模糊。
import React, { createContext, useContext, useId, useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, ease, FONTS, FontId } from "./kit";

/** x、y 是画面坐标：在人站的那个平面上（z=0、镜头没动时）1 就是 1 像素 */
export type P3 = [number, number, number];
/** 镜头的一站：从第 at 帧起走 d 帧，正对 (x, y)，放大 zoom 倍，歪 r 度 */
export type Shot = { at: number; x: number; y: number; zoom: number; r?: number; d?: number };
const D = 1600, io = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
type Eye = { x: number; y: number; zoom: number; r: number };
const eyeAt = (S: Shot[], f: number): Eye => {
  let c: Eye = { x: S[0].x, y: S[0].y, zoom: S[0].zoom, r: S[0].r ?? 0 };
  for (const k of S.slice(1)) { const e = io(f, k.at, k.at + (k.d ?? 12)); c = { x: c.x + (k.x - c.x) * e, y: c.y + (k.y - c.y) * e, zoom: c.zoom * Math.pow(k.zoom / c.zoom, e), r: c.r + ((k.r ?? 0) - c.r) * e }; }
  return { x: c.x + 16 * Math.sin(f * 0.045), y: c.y + 7 * Math.sin(f * 0.031 + 1), zoom: c.zoom * (1 + 0.0008 * f), r: c.r }; // 停着的时候也在飘
};
const scaleAt = (c: Eye, z: number) => { const d = D / c.zoom - z; return d < 170 ? 0 : D / d; }; // 0 = 已经走到镜头后面
const see = (c: Eye, p: P3) => { const s = scaleAt(c, p[2]), a = (c.r * Math.PI) / 180, dx = (p[0] - c.x) * s, dy = (p[1] - c.y) * s; return { s, x: 540 + dx * Math.cos(a) - dy * Math.sin(a), y: 960 + dx * Math.sin(a) + dy * Math.cos(a) }; };
const Ctx = createContext<{ c: Eye; K: number }>({ c: { x: 540, y: 960, zoom: 1, r: 0 }, K: 15 });
/** 按画面位置摆东西：在这一站镜头里，要它出现在画面的 (x, y)、深度 z，算出它在空间里的位置 */
export const place = (shot: Shot, p: P3): P3 => { const s = scaleAt({ ...shot, r: 0 }, p[2]) || 1; return [shot.x + (p[0] - 540) / s, shot.y + (p[1] - 960) / s, p[2]]; };
/** 有多虚：和人那个平面差得越远越虚。返回画面上的像素 */
const haze = (c: Eye, K: number, s: number) => Math.min(26, Math.max(0, Math.abs(s / c.zoom - 1) - 0.1) * K);

/** 镜头。里面放 Plane、Word3、Ribbon、PathText，按从远到近的顺序写。blur = 虚得多厉害，0 就全清楚 */
export const Space: React.FC<{ cam: Shot[]; blur?: number; children: React.ReactNode }> = ({ cam, blur = 15, children }) => {
  const f = useCurrentFrame(), c = eyeAt(cam, f), p = eyeAt(cam, f - 1);
  const bx = Math.min(16, Math.abs((c.x - p.x) * c.zoom) * 0.2), by = Math.min(16, Math.abs((c.y - p.y) * c.zoom) * 0.2), bz = Math.min(7, Math.abs(c.zoom / p.zoom - 1) * 55), X = bx + bz, Y = by + bz;
  return <AbsoluteFill style={{ overflow: "hidden" }}>
    <svg width="0" height="0" style={{ position: "absolute" }}><filter id="space-blur" filterUnits="userSpaceOnUse" x="-80" y="-80" width="1240" height="2080"><feGaussianBlur stdDeviation={`${X.toFixed(1)} ${Y.toFixed(1)}`} /></filter></svg>
    <AbsoluteFill style={{ filter: X + Y > 2.4 ? "url(#space-blur)" : undefined }}><Ctx.Provider value={{ c, K: blur }}>{children}</Ctx.Provider></AbsoluteFill></AbsoluteFill>;
};
/** 一整层平的东西（墙、大字、人），里面还是用 1080×1920 的画面坐标写。墙放得远会变小，用 grow 补回来 */
export const Plane: React.FC<{ z?: number; grow?: number; sharp?: boolean; children: React.ReactNode }> = ({ z = 0, grow = 1, sharp, children }) => {
  const { c, K } = useContext(Ctx), s = scaleAt(c, z), b = sharp ? 0 : haze(c, K, s);
  return s === 0 ? null : <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(540px,960px) rotate(${c.r}deg) scale(${s}) translate(${-c.x}px,${-c.y}px)`, filter: b > 0.3 ? `blur(${b / s}px)` : undefined }}>
    <div style={{ position: "absolute", inset: 0, transform: grow === 1 ? undefined : `scale(${grow})` }}>{children}</div></div>;
};
/** 空间里的一个词。p 是字的左上角，size 是字号；写了 shot，p 和 size 就按那一站镜头里画面上看到的算。from = 从哪边滑进来，6 帧。z 越大越近：字自己变大、变虚，镜头一走先出画。
 *  out = 第几帧收掉；字飞出画面以后一定要收，不然镜头拉回来它又冒出来 */
export const Word3: React.FC<{ at: number; out?: number; p: P3; size: number; shot?: Shot; from?: "left" | "right" | "up"; color?: string; font?: FontId; rot?: number; children: React.ReactNode }> = ({ at, out = 1e9, p: p0, size: z0, shot, from = "left", color = "#fff", font = "hei", rot = 0, children }) => {
  const f = useCurrentFrame(), { c, K } = useContext(Ctx), p = shot ? place(shot, p0) : p0, size = shot ? z0 / (scaleAt({ ...shot, r: 0 }, p0[2]) || 1) : z0, q = see(c, p), k = ease(f, at, at + 6), T = FONTS[font], go = (1 - k) * 620;
  if (f < at || f >= out + 5 || q.s === 0 || q.s > 7) return null;
  const b = haze(c, K, q.s) + (1 - k) * 9;
  return <div style={{ position: "absolute", left: 0, top: 0, whiteSpace: "nowrap", lineHeight: 1, transformOrigin: "0 0", transform: `translate(${q.x + (from === "left" ? -go : from === "right" ? go : 0)}px,${q.y + (from === "up" ? go * 0.3 : 0)}px) rotate(${c.r + rot}deg) scale(${q.s})`, filter: b > 0.3 ? `blur(${b / q.s}px)` : undefined, fontFamily: T.font, fontWeight: T.weight, fontSize: size * T.size, letterSpacing: T.track, color, opacity: (0.35 + 0.65 * k) * (1 - ease(f, out, out + 5)), textShadow: "0 6px 26px rgba(0,0,0,.35)" }}>{children}</div>;
};

// ---------- 飘带：一条穿过空间的线，绕到人后面又绕到身前 ----------
const spline = (P: P3[], n: number): P3[] => Array.from({ length: n + 1 }, (_, i) => {
  const u = (i / n) * (P.length - 1), j = Math.min(P.length - 2, Math.floor(u)), t = u - j, a = P[Math.max(0, j - 1)], b = P[j], c = P[j + 1], d = P[Math.min(P.length - 1, j + 2)];
  return [0, 1, 2].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)) as P3;
});
const wave = (P: P3[], f: number): P3[] => P.map((p, i) => [p[0] + Math.sin(f * 0.075 + i * 1.7) * 16, p[1] + Math.sin(f * 0.06 + i * 2.3) * 13, p[2]]);
export type Strip = { at: number; path: P3[]; w?: number; d?: number; out?: number; open?: boolean; tips?: boolean; colors?: [string, string] };
/** 飘带。画的时候头是尖的；头先走，d 帧走完全程；近的地方自己就粗，远的地方自己就细。open = 这条是冲着镜头来的，头出画以后尖头收掉，近处留着一大截粗的。tips = 两头都尖，开头那端在画面里露着的时候要写，不然是平切的。out = 从第几帧开始尾巴往前收，收完就没了。
 *  同一条写两遍：part="back" 写在人前面（会被人挡住），part="front" 写在人后面 */
export const Ribbon: React.FC<Strip & { part: "back" | "front" }> = ({ at, path, w = 30, d = 18, out, open, tips, colors = ["#F0860C", "#FFC62E"], part }) => {
  const f = useCurrentFrame(), id = "rb" + useId().replace(/[^a-z0-9]/gi, ""), { c } = useContext(Ctx);
  if (f < at) return null;
  const N = 150, S = spline(wave(path, f), N), head = ease(f, at - 1, at + d), tail = out === undefined ? 0 : io(f, out, out + 12);
  if (tail >= head) return null;
  const Q = S.map((p) => ({ ...see(c, p), z: p[2] })), runs: { x: number; y: number; nx: number; ny: number; h: number }[][] = []; let run: (typeof runs)[0] | null = null;
  for (let i = 0; i <= N; i++) {
    const u = i / N, t = (u - tail) / (head - tail), q = Q[i], near = q.z >= 0, mine = near === (part === "front") || (i > 0 && Q[i - 1].z >= 0 !== near);
    if (t < 0 || t > 1 || q.s === 0 || q.s > 8 || !mine) { run = null; continue; }
    const a = Q[Math.max(0, i - 1)], b = Q[Math.min(N, i + 1)], L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const thin = (tail > 0 || tips ? Math.pow(Math.min(1, t / 0.45), 0.85) : 1) * Math.pow(Math.min(1, (1 - t) / (open ? 0.03 + 0.6 * (1 - head) : 0.62)), 0.85), fat = 1 + 0.22 * Math.sin(u * 9 + f * 0.12);
    if (!run) { run = []; runs.push(run); }
    run.push({ x: q.x, y: q.y, nx: -(b.y - a.y) / L, ny: (b.x - a.x) / L, h: (w * Math.pow(q.s, 1.5) * thin * fat) / 2 });
  }
  const edge = (r: (typeof runs)[0], k0: number, k1: number) => "M" + r.map((p) => `${(p.x + p.nx * p.h * k0).toFixed(1)} ${(p.y + p.ny * p.h * k0).toFixed(1)}`).join("L") + "L" + [...r].reverse().map((p) => `${(p.x + p.nx * p.h * k1).toFixed(1)} ${(p.y + p.ny * p.h * k1).toFixed(1)}`).join("L") + "Z";
  return <svg width="1080" height="1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: part === "front" ? "drop-shadow(0 10px 18px rgba(0,0,0,.35))" : undefined }}>
    <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="400" x2="1080" y2="1900"><stop offset="0" stopColor={colors[0]} /><stop offset="0.55" stopColor={colors[1]} /><stop offset="1" stopColor={colors[0]} /></linearGradient></defs>
    {runs.map((r, i) => r.length < 2 ? null : <g key={i}><path d={edge(r, 1, -1)} fill={`url(#${id})`} /><path d={edge(r, 1, 0.45)} fill="#FFE9A0" opacity="0.55" /></g>)}</svg>;
};
/** 字骑在飘带上，一个字一个字跟着弯，走到近处的字自己变大变虚。
 *  words = [字, 第几帧说到, 是不是重点]。rev = 飘带是从右往左画的（字仍然从左往右读）。cx = 这句话的中间停在左右哪里（身前那一段）；
 *  slide = 从哪边滑进来，占全程的几成；out = 第几帧接着往前滑出去；lift = 离飘带多高 */
export type SpokenWord = [string, number, boolean?];
export const PathText: React.FC<{ at: number; out?: number; path: P3[]; words: SpokenWord[]; size: number; rev?: boolean; cx?: number; slide?: number; lift?: number; from?: string; to?: string; part?: "back" | "front" }> = ({ at, out, path, words, size, rev, cx = 550, slide = 0.55, lift = 26, from = "#FFC62E", to = "#FFFFFF" }) => {
  const f = useCurrentFrame(), { c, K } = useContext(Ctx), T = FONTS.hei;
  const chars = useMemo(() => words.flatMap(([t, w, key]) => [...t].map((ch) => ({ ch, w, key, a: ch === " " ? 0.3 : /[\x20-\x7e]/.test(ch) ? 0.62 : 0.97 }))), [words]);
  if (f < at) return null;
  // 字的中线比飘带高半个字：先把整条线往上挪再量长度，弯的地方字才不会挤在一起
  const N = 220, S0 = spline(wave(path, f), N), S1 = rev ? [...S0].reverse() : S0, up = lift + size * 0.5, len = [0];
  const S = S1.map((p, i) => { const a = S1[Math.max(0, i - 3)], b = S1[Math.min(N, i + 3)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] + ((b[1] - a[1]) / l) * up, p[1] - ((b[0] - a[0]) / l) * up, p[2]] as P3; }); for (let i = 1; i <= N; i++) len.push(len[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1], S[i][2] - S[i - 1][2]));
  let best = 0; for (let i = 0; i <= N; i++) if (S[i][2] >= 0 && (S[best][2] < 0 || Math.abs(S[i][0] - cx) < Math.abs(S[best][0] - cx))) best = i;
  const all = len[N], where = (x: number) => len[best] + (1 - ease(x, at - 1, at + 9)) * slide * all - (x - at) * all * 0.0011 - (out === undefined ? 0 : Math.pow(Math.max(0, x - out) / 9, 2) * all);
  const mid = where(f), v = Math.abs(mid - where(f - 1)), wide = chars.reduce((n, x) => n + x.a * size, 0); let run = mid - wide / 2;
  const gone = out === undefined ? 1 : 1 - ease(f, out, out + 5);
  return <>{chars.map(({ ch, w, key, a }, i) => {
    const L = run + (a * size) / 2; run += a * size; if (L < 0 || L > all || ch === " ") return null;
    let j = 1; while (j < N && len[j] < L) j++; const t = (L - len[j - 1]) / (len[j] - len[j - 1] || 1), p = S[j - 1].map((m, n) => m + (S[j][n] - m) * t) as P3, q = see(c, p), e0 = see(c, S[Math.max(0, j - 4)]), e1 = see(c, S[Math.min(N, j + 4)]);
    if (q.s === 0 || q.s > 6) return null;
    const ang = Math.atan2(e1.y - e0.y, e1.x - e0.x), turn = Math.max(0.35, Math.min(1, Math.hypot(e1.x - e0.x, e1.y - e0.y) / (((len[Math.min(N, j + 4)] - len[Math.max(0, j - 4)]) || 1) * q.s))), b = haze(c, K, q.s) + Math.min(9, v * 0.035), on = ease(f, w, w + 4), fade = Math.min(1, L / (size * 1.5), (all - L) / (size * 1.5));
    return <span key={i} style={{ position: "absolute", left: 0, top: 0, lineHeight: 1, fontFamily: T.font, fontWeight: 850, fontSize: size, color: key ? from : to, opacity: (0.34 + 0.66 * on) * fade * gone, whiteSpace: "pre", transformOrigin: "0 0", transform: `translate(${q.x}px,${q.y}px) rotate(${ang}rad) scale(${q.s * turn},${q.s}) translate(-50%,-50%)`, filter: b > 0.4 ? `blur(${b / q.s}px)` : undefined, textShadow: "0 0 22px rgba(255,255,255,.28), 0 8px 24px rgba(0,0,0,.5)" }}>{ch}</span>;
  })}</>;
};
