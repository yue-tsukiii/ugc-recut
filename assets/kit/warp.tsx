// 一句话边说边搭起来的那套（2026-12-22，照 @johnbucog、@joshiscohen、@romancurated、@bellucciproduction 逐帧做的）。复制到 src/kit/，和 kit.tsx、type3d.tsx 放一起，index.tsx 里调一次 loadFat()。
// 用法：小字用 Say，关键词用 Warp，都放进 type3d 的 Stage3 / Layer3 里，前后关系和虚实由那边算。整句说完才换场。
import React, { useId, useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { clamp, ease, fatFont, FONTS, FontId } from "./kit";
import { Ink, InkId, INKS } from "./type3d";

export type P2 = [number, number];
const out3 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
/** 过这几个点的一条平滑曲线。at(s) 给出走了 s 像素时在哪、朝哪；两头超出去就沿着直线接着走 */
export const curve = (P: P2[]) => {
  const Q: P2[] = [], g = (i: number) => P[Math.max(0, Math.min(P.length - 1, i))];
  for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 40; j++) { const t = j / 40, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], h = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); Q.push([h(0), h(1)]); }
  Q.push(P[P.length - 1]); const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
  const len = L[L.length - 1], pos = (s: number): P2 => { let i = 1; while (i < Q.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return [Q[i - 1][0] + (Q[i][0] - Q[i - 1][0]) * t, Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * t]; };
  const dir = (s: number) => { const a = pos(s - 14), b = pos(s + 14); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  return { len, pos, dir, pts: Q, L };
};

const FS = 320, H = FS * 1.2, cjk = (c: string) => /[\u2E80-\uFFEF]/.test(c);
/** 真的弯了的字：整个词顺着 path 弯过去，字本身也跟着弯、跟着变大变小，不是一个个摆上去的。
 *  不用写字号，词会自己撑满这条线。k 是开头、中间、结尾各多大（[1.3,.9,1.3] 两头大，像绕在头上；[.5,.9,1.6] 越来越大，像从远处冲过来）。
 *  pixel = 前几帧是大色块，一格一格变清楚；slide = 顺着线滑进来多远；depth = 厚度 */
export const Warp: React.FC<{ at: number; out?: number; path: P2[]; children: string; k?: [number, number, number]; tall?: number; ink?: InkId | Ink; font?: FontId; pixel?: number; slide?: number; depth?: number; lean?: number; shadow?: number; gap?: number; o?: number }> = ({ at, out = 1e9, path, children, k = [1, 1, 1], tall = 1, ink = "red", font = "fat", pixel = 0, slide = 0.1, depth = 0.05, lean = -0.4, shadow = 0.45, gap = 0.95, o = 1 }) => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), C: Ink = typeof ink === "string" ? INKS[ink] : ink, F = FONTS[font], key = JSON.stringify([path, k]);
  const g = useMemo(() => {
    const c = curve(path), n = Math.ceil(c.len / 1.5), ds = c.len / n, kk = (t: number) => { const u = 2 * t - 1; return k[1] + ((k[2] - k[0]) / 2) * u + ((k[0] + k[2]) / 2 - k[1]) * u * u; };
    const cum = [0]; for (let i = 0; i < n; i++) cum.push(cum[i] + ds / kk((i + 0.5) / n)); return { c, n, ds, kk, cum, total: cum[n] };
  }, [key]); // eslint-disable-line
  const e = out3(f, at, at + 14), step = pixel ? Math.min(6, Math.floor(((f - at) / pixel) * 6)) : 6, px = [46, 32, 22, 14, 8, 5, 0][Math.max(0, step)];
  // 画布多大：曲线的外框，四边各留一个字高
  const box = useMemo(() => { const m = document.createElement("canvas").getContext("2d")!; m.font = `${F.weight} ${FS}px ${F.font}`; const est = [...children].reduce((a, ch) => a + FS * (cjk(ch) ? gap : 0.62), 0), v = (g.total / est) * Math.max(...k) * tall * H * 0.75 + slide * g.c.len, X = g.c.pts.map((p) => p[0]), Y = g.c.pts.map((p) => p[1]); return { x: Math.min(...X) - v, y: Math.min(...Y) - v, w: Math.max(...X) - Math.min(...X) + 2 * v, h: Math.max(...Y) - Math.min(...Y) + 2 * v }; }, [g, children]); // eslint-disable-line
  const R = 1.35, show = f >= at && f < out + 6;
  useLayoutEffect(() => {
    if (!show) return;
    const draw = () => {
      const cv = ref.current; if (!cv) return; const mk = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
      // 1. 先平着写一遍
      const m = mk(8, 8).getContext("2d")!; m.font = `${F.weight} ${FS}px ${F.font}`; const A = [...children].map((ch) => (cjk(ch) ? FS * gap : m.measureText(ch).width * 0.96)), L = A.reduce((a, b) => a + b, 0), src = mk(L + 4, H), t = src.getContext("2d")!;
      t.font = m.font; t.textAlign = "center"; const gr = t.createLinearGradient(0, H * 0.1, 0, H * 0.9); gr.addColorStop(0, C.face[0]); gr.addColorStop(1, C.face[1]); t.fillStyle = gr; /* 不要再描边加粗：「量」这种笔画多的字，里面的缝会被填死 */ let x = 0; [...children].forEach((ch, i) => { t.fillText(ch, x + A[i] / 2, H / 2 + FS * 0.37); x += A[i]; });
      // 2. 切成很窄的竖条，一条一条贴到曲线上
      const flat = mk(box.w * R, box.h * R), q = flat.getContext("2d")!, off = (1 - e) * slide * g.c.len, scale = g.total / L; let hAvg = 0;
      for (let i = 0; i < g.n; i++) { const s = (i + 0.5) * g.ds, kv = g.kk((i + 0.5) / g.n) * scale * tall, vh = kv * H, p = g.c.pos(s - off), a = g.c.dir(s - off), cu = Math.abs(g.c.dir(s - off + 8) - g.c.dir(s - off - 8)) / 16, w = g.ds * (1 + Math.min(1.2, cu * vh * 0.5)) + 0.9, u0 = (g.cum[i] / g.total) * L, du = ((g.cum[i + 1] - g.cum[i]) / g.total) * L; hAvg += vh / g.n;
        q.setTransform(R * Math.cos(a), R * Math.sin(a), -R * Math.sin(a), R * Math.cos(a), R * (p[0] - box.x), R * (p[1] - box.y)); q.drawImage(src, u0, 0, Math.max(0.6, du), H, -w / 2, -vh / 2, w, vh); }
      // 3. 厚度：同一张图染成侧面的颜色，往下叠
      const side = mk(flat.width, flat.height), z = side.getContext("2d")!; z.drawImage(flat, 0, 0); z.globalCompositeOperation = "source-in"; z.fillStyle = C.side; z.fillRect(0, 0, side.width, side.height);
      const all = mk(flat.width, flat.height), y = all.getContext("2d")!, dp = hAvg * depth * R, n = Math.ceil(dp / 2); for (let i = n; i > 0; i--) y.drawImage(side, (lean * dp * i) / n, (dp * i) / n); y.drawImage(flat, 0, 0);
      // 4. 还在变清楚的时候，压成大格子，只留有字的格子
      const ctx = cv.getContext("2d")!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      if (px) { const b = px * R, s = mk(all.width / b, all.height / b), sc = s.getContext("2d")!; sc.imageSmoothingQuality = "high"; sc.drawImage(all, 0, 0, s.width, s.height); const d = sc.getImageData(0, 0, s.width, s.height); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 118 ? 255 : 0; sc.putImageData(d, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(s, 0, 0, s.width * b, s.height * b); } else ctx.drawImage(all, 0, 0);
    };
    if (font !== "fat" || fatFont.ok) { draw(); return; }
    const h = delayRender("等粗黑体"); fatFont.wait.push(() => { draw(); continueRender(h); });
  }, [show, e, px, key, children, box]); // eslint-disable-line
  if (!show) return null;
  return <canvas ref={ref} width={Math.ceil(box.w * R)} height={Math.ceil(box.h * R)} style={{ position: "absolute", left: box.x, top: box.y, width: Math.ceil(box.w * R) / R, height: Math.ceil(box.h * R) / R, opacity: o * Math.min(1, (f - at + 1) / 2) * (1 - ease(f, out, out + 5)), filter: shadow ? `drop-shadow(0 10px 16px rgba(4,4,8,${shadow}))` : undefined }} />;
};

/** 小字：一个词一个词出来，说完整句才走。词之间故意不齐。words = [字, 第几帧, 往右多少, 往下多少, 歪几度] ，后三个可以不写 */
export const Say: React.FC<{ words: [string, number, number?, number?, number?][]; x: number; y: number; size?: number; weight?: number; color?: string; out?: number; gap?: number }> = ({ words, x, y, size = 72, weight = 560, color = "#fff", out = 1e9, gap = 0.12 }) => {
  const f = useCurrentFrame(); return f > out + 6 ? null : <div style={{ position: "absolute", left: x, top: y, display: "flex", gap: `${gap}em`, whiteSpace: "nowrap", fontFamily: FONTS.hei.font, fontWeight: weight, fontSize: size, lineHeight: 1.1, letterSpacing: "-0.03em", color, opacity: 1 - ease(f, out, out + 5), textShadow: "0 2px 14px rgba(0,0,0,.55)" }}>
    {words.map(([t, a, dx = 0, dy = 0, r = 0], i) => { const k = out3(f, a, a + 7); return <span key={i} style={{ display: "inline-block", opacity: f < a ? 0 : Math.min(1, (f - a + 1) / 3), transform: `translate(${dx - (1 - k) * 26}px,${dy + (1 - k) * 12}px) rotate(${r}deg)`, filter: k < 1 ? `blur(${((1 - k) * 7).toFixed(1)}px)` : undefined }}>{t}</span>; })}</div>;
};

/** 甩进来、甩出去：6 帧，走得越快拖影越长。axis="y" 从下面甩上来。里面放一整块字 */
export const Whip: React.FC<{ at: number; out?: number; axis?: "x" | "y"; dist?: number; children: React.ReactNode }> = ({ at, out = 1e9, axis = "x", dist = 620, children }) => {
  const f = useCurrentFrame(), id = "w" + useId().replace(/[^a-z0-9]/gi, ""), p = (n: number) => (n < out ? -(1 - out3(n, at, at + 7)) : Math.pow(interpolate(n, [out, out + 6], [0, 1], clamp), 2)) * dist, v = Math.abs(p(f + 0.5) - p(f - 0.5)), b = Math.min(70, v * 0.42); if (f < at || f > out + 6) return null;
  const y = axis === "y"; return <div style={{ position: "absolute", inset: 0, transform: y ? `translateY(${-p(f)}px)` : `translateX(${p(f)}px)`, opacity: 1 - Math.min(0.5, b / 110), filter: b > 0.6 ? `url(#${id})` : undefined }}><svg width="0" height="0" style={{ position: "absolute" }}><filter id={id} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={y ? `0 ${b}` : `${b} 0`} /></filter></svg>{children}</div>;
};
/** 字里有颜色慢慢流过去的大字，配很细的小字咬在它的空当里（@joshiscohen 那种字块）。放在 Whip 里 */
export const Flow: React.FC<{ x: number; y: number; size: number; children: string; colors?: string[]; speed?: number }> = ({ x, y, size, children, colors = ["#FF8A5C", "#FF3D1F", "#FFC2A6", "#FF5A2E"], speed = 1 }) => {
  const f = useCurrentFrame(); return <div style={{ position: "absolute", left: x, top: y, fontFamily: FONTS.fat.font, fontWeight: 900, fontSize: size, lineHeight: 1.16, letterSpacing: "-0.05em", whiteSpace: "nowrap", backgroundImage: `linear-gradient(100deg, ${[...colors, colors[0]].join(",")})`, backgroundSize: "240% 100%", backgroundPosition: `${-f * speed * 1.6}% 0`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 14px rgba(0,0,0,.35))" }}>{children}</div>;
};

/** 换场：一格一格的色块盖满，再一格一格掀开。at 是换场那一帧；盖满 5 帧，掀开 8 帧。放在最上面 */
export const BlockWipe: React.FC<{ at: number; colors?: string[]; cols?: number; seed?: string }> = ({ at, colors = ["#8E0D0A", "#B3120D", "#E9E6E2"], cols = 6, seed = "b" }) => {
  const f = useCurrentFrame(), s = 1080 / cols, rows = Math.ceil(1920 / s); if (f < at - 5 || f > at + 8) return null;
  return <AbsoluteFill>{Array.from({ length: cols * rows }, (_, i) => { const r = random(seed + i), c = i % cols, y = Math.floor(i / cols), d = Math.hypot((c + 0.5) / cols - 0.5, ((y + 0.5) / rows - 0.5) * 1.2), on = f < at ? (f - at + 6) / 5 > r * 0.95 : (f - at) / 8 < 0.12 + 0.88 * (r * 0.6 + (0.7 - Math.min(0.7, d)) * 0.55); return on ? <div key={i} style={{ position: "absolute", left: c * s, top: y * s, width: s + 1, height: s + 1, background: d < 0.3 && random(seed + "c" + i) < 0.72 ? colors[2] : colors[random(seed + "k" + i) < 0.5 ? 0 : 1] }} /> : null; })}</AbsoluteFill>;
};

/** 一条发光的彩线，从画面外进来，把几个东西一个个串起来。keys = [第几帧, 走到全长的几成]；part 只画其中一段（一段放头后面、一段放身前） */
export const Thread: React.FC<{ pts: P2[]; keys: [number, number][]; part?: [number, number]; w?: number; colors?: string[] }> = ({ pts, keys, part = [0, 1], w = 13, colors = ["#FF2A17", "#FF2E63", "#B23BE8", "#5B4BFF"] }) => {
  const f = useCurrentFrame(), id = "t" + useId().replace(/[^a-z0-9]/gi, ""), c = useMemo(() => curve(pts), [JSON.stringify(pts)]), p = interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), { ...clamp, easing: Easing.inOut(Easing.quad) }), a = part[0] * c.len, b = Math.min(part[1], p) * c.len; if (b <= a) return null; // eslint-disable-line
  const P: P2[] = [c.pos(a)]; c.pts.forEach((q, i) => { if (c.L[i] > a && c.L[i] < b) P.push(q); }); P.push(c.pos(b)); const d = "M" + P.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L"), X = pts[0], Y = pts[pts.length - 1];
  return <svg width="1080" height="1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: `drop-shadow(0 0 ${w * 1.4}px ${colors[1]}aa)` }}><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={X[0]} y1={X[1]} x2={Y[0]} y2={Y[1]}>{colors.map((q, i) => <stop key={i} offset={i / (colors.length - 1)} stopColor={q} />)}</linearGradient></defs><path d={d} fill="none" stroke={`url(#${id})`} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth={w * 0.22} strokeLinecap="round" strokeLinejoin="round" /></svg>;
};
/** 线走到的地方：一个图标，四个角的框啪地扣上来。icon 是 24×24 的 svg path */
export const Node: React.FC<{ at: number; x: number; y: number; s?: number; d: string }> = ({ at, x, y, s = 168, d }) => {
  const f = useCurrentFrame(), k = out3(f, at, at + 6), j = out3(f, at + 2, at + 9), L = s * 0.2, g = (1 - j) * 34 + 14; if (f < at) return null;
  return <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, opacity: Math.min(1, (f - at + 1) / 2) }}><div style={{ position: "absolute", inset: 0, borderRadius: s * 0.24, background: "linear-gradient(160deg,#2A2422,#12100F)", boxShadow: "inset 0 0 0 2px rgba(255,255,255,.16), 0 18px 40px rgba(0,0,0,.5)", transform: `scale(${0.6 + 0.4 * k})`, display: "grid", placeItems: "center" }}><svg width={s * 0.56} height={s * 0.56} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg></div>
    {[[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b], i) => <div key={i} style={{ position: "absolute", width: L, height: L, left: a ? undefined : -g, right: a ? -g : undefined, top: b ? undefined : -g, bottom: b ? -g : undefined, borderStyle: "solid", borderColor: "#fff", borderWidth: `${b ? 0 : 4}px ${a ? 4 : 0}px ${b ? 4 : 0}px ${a ? 0 : 4}px`, opacity: j }} />)}</div>;
};

/** 从这头到那头：先有一道虚线的弧，再有一支发光的箭头沿着它走，两头写字（@bellucciproduction）。k = 最后走到几成 */
export const ArcArrow: React.FC<{ at: number; d?: number; from: P2; to: P2; rise?: number; a: string; b: string; size?: number; k?: number; color?: string }> = ({ at, d = 34, from, to, rise = 210, a, b, size = 84, k = 0.94, color = "#FF3A1C" }) => {
  const f = useCurrentFrame(), c = useMemo(() => curve(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - Math.sin(Math.PI * t) * rise] as P2; })), [from.join(), to.join(), rise]), p = interpolate(f, [at + 3, at + 3 + d], [0, k], { ...clamp, easing: Easing.inOut(Easing.cubic) }) * c.len, e = c.pos(p), r = (c.dir(Math.max(2, p)) * 180) / Math.PI, seg = (s: number) => "M" + Array.from({ length: 41 }, (_, i) => c.pos((s * i) / 40).map((v) => v.toFixed(1)).join(" ")).join("L"); if (f < at) return null; // eslint-disable-line
  const word = (t: string, q: P2, w: number) => { const g = out3(f, w, w + 7); return <div style={{ position: "absolute", left: q[0], top: q[1] + 34, transform: `translate(-50%,${(1 - g) * 24}px)`, opacity: g, fontFamily: FONTS.fat.font, fontWeight: 900, fontSize: size, lineHeight: 1.1, letterSpacing: "-0.04em", color: "#fff", whiteSpace: "nowrap", textShadow: "0 4px 18px rgba(0,0,0,.5)" }}>{t}</div>; };
  return <><svg width="1080" height="1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><path d={seg(c.len * out3(f, at, at + 9))} fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 17" />{p > 1 ? <g style={{ filter: `drop-shadow(0 0 16px ${color})` }}><path d={seg(p)} fill="none" stroke={color} strokeWidth="13" strokeLinecap="round" /><path d="M-26 -27L14 0L-26 27" transform={`translate(${e[0]} ${e[1]}) rotate(${r})`} fill="none" stroke={color} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" /></g> : null}<circle cx={to[0]} cy={to[1]} r={13} fill={color} opacity={out3(f, at + 6, at + 10)} /></svg>{word(a, from, at)}{word(b, to, at + 5)}</>;
};

/** 晚上的房间：木墙、一盏台灯、左边一格一格发青光的架子，全是虚的。暗底上白字和红字最清楚 */
export const Den: React.FC<{ lamp?: P2; lampK?: number; shelf?: boolean }> = ({ lamp = [850, 560], lampK = 1, shelf = true }) => <AbsoluteFill style={{ background: "linear-gradient(180deg,#1A110D 0,#120C0A 55%,#0A0707 100%)", overflow: "hidden" }}>
  <AbsoluteFill style={{ background: "repeating-linear-gradient(90deg, rgba(255,190,140,.055) 0 3px, transparent 3px 108px), repeating-linear-gradient(90deg, rgba(0,0,0,.22) 0 54px, transparent 54px 216px)", filter: "blur(3px)" }} />
  {shelf ? <div style={{ position: "absolute", left: 150, top: 470, width: 330, height: 620, filter: "blur(11px)", opacity: 0.7 }}>{Array.from({ length: 20 }, (_, i) => <div key={i} style={{ position: "absolute", left: (i % 4) * 84, top: Math.floor(i / 4) * 124, width: 22 + random("s" + i) * 44, height: 100, background: ["#1F6F78", "#2B8C93", "#114B54", "#7A2A18", "#C9A27A"][Math.floor(random("t" + i) * 5)], opacity: 0.35 + random("o" + i) * 0.6 }} />)}</div> : null}
  <div style={{ position: "absolute", left: lamp[0] - 620, top: lamp[1] - 620, width: 1240, height: 1240, background: `radial-gradient(closest-side, rgba(255,138,52,${0.5 * lampK}) 0, rgba(255,96,30,${0.2 * lampK}) 34%, transparent 100%)` }} />
  <div style={{ position: "absolute", left: lamp[0] - 110, top: lamp[1] - 62, width: 220, height: 112, borderRadius: "50% 50% 46% 46%", background: "radial-gradient(circle at 50% 70%, #FFE2B0 0, #FF9A3E 46%, #C2410C 100%)", filter: "blur(11px)", opacity: lampK }} />
  <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 48%, transparent 40%, rgba(0,0,0,.55) 100%)" }} /></AbsoluteFill>;
