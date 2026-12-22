// 讲「一堆东西」的零件：合集、清单、19 个仓库那种（2026-12-22，@nateherkai、@artem.novitckii、@imzache、@gannon.meyer）
// 数字见 references/motion.md「第三批」，原片链接见 assets/kit/moves.js（跑 boards.mjs <目录> moves 能画成对照图）。和 kit.tsx 放在一起用。
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, ease, FONTS } from "./kit";
const io = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const rnd = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- 1. 卡片一张张甩进来，越堆越满（@nateherkai，14 个仓库，2.4 秒） ----------
/** 每张 3 帧落位：第 0 帧在画面边上歪 27°，第 1 帧快到了歪 17°，第 2 帧到位歪 8°，再 2 帧收到自己的角度（正负 5° 以内）。左右轮着来，5–6 帧一张。
 *  上面的小黑条在落位后 1 帧加 1。spot 写每张的中心，不写就在 b 里自动错开。items 里放卡片，大小用 card */
export const CardPile: React.FC<{ items: React.ReactNode[]; at: number[]; b: { x: number; y: number; w: number; h: number }; card: { w: number; h: number }; label?: (n: number) => string; spot?: [number, number][] }> = ({ items, at, b, card, label, spot }) => {
  const f = useCurrentFrame(), n = at.filter((a) => f >= a + 3).length, cols = 2;
  return <>{items.map((it, i) => {
    const m = f - at[i]; if (m < 0) return null;
    const side = i % 2 ? 1 : -1, rest = (rnd(i) - 0.5) * 10, rot = m >= 5 ? rest : side * [27, 17, 8, 6, 5][m] * (1 - m / 5) + rest * (m / 5), off = [0.62, 0.07, 0.015, 0, 0][m] ?? 0;
    const row = Math.floor(i / cols), rows = Math.ceil(items.length / cols), [cx, cy] = spot?.[i] ?? [b.x + card.w / 2 + (i % 2 ? b.w - card.w : 0) + (rnd(i, 2) - 0.5) * 70, b.y + card.h / 2 + (rows < 2 ? 0 : (row / (rows - 1)) * (b.h - card.h)) + (rnd(i, 3) - 0.5) * 36];
    return <div key={i} style={{ position: "absolute", left: cx - card.w / 2 + side * off * 1080, top: cy - card.h / 2 + off * 120, width: card.w, height: card.h, transform: `rotate(${rot}deg)`, filter: `${m === 0 ? "blur(3px) " : ""}drop-shadow(0 14px 26px rgba(20,24,40,.2))` }}>{it}</div>;
  })}{label && n ? <div style={{ position: "absolute", left: 0, right: 0, top: b.y - 104, display: "flex", justifyContent: "center" }}><div style={{ background: "#14161C", color: "#fff", borderRadius: 20, padding: "14px 34px 17px", fontFamily: FONTS.hei.font, fontWeight: 700, fontSize: 46, lineHeight: 1 }}>{label(n)}</div></div> : null}</>;
};

// ---------- 2. 色轮展开成一叠卡片，一张张翻（@artem.novitckii，4906 赞） ----------
/** 开头是一整圈卡片，像油漆店的色卡。open 起 20 帧：圈从左上角裂开一个口，所有卡片顺时针收到最前面那张后面，镜头同时推到这张上。
 *  之后 at 里每个帧号翻一张：上面那张绕着底下的轴往左甩出去，6 帧，带拖影。一张卡一个颜色，颜色就是「第几个」。
 *  spokes = 圈里一共几片，不够的用 items 轮着补。底色要黑，颜色才跳 */
export const FanDeck: React.FC<{ items: { color: string; node: React.ReactNode }[]; open: number; at: number[]; wheel?: { y: number; r: number }; card?: { w: number; top: number }; spokes?: number; hub?: React.ReactNode }> = ({ items, open, at, wheel = { y: 960, r: 500 }, card = { w: 920, top: 430 }, spokes = 18, hub }) => {
  const f = useCurrentFrame(), k = io(f, open, open + 20), R = 2750, z = (wheel.r / R) * Math.pow(R / wheel.r, k), y = wheel.y + (card.top + R - wheel.y) * io(f, open + 3, open + 20);
  const turn = (x: number) => at.reduce((n, a) => n + io(x, a, a + 7), 0), cur = turn(f), v = Math.abs(cur - turn(f - 1)), spin = f < open ? f * 0.12 : open * 0.12 * (1 - k);
  const all = Array.from({ length: spokes }, (_, i) => ({ ...items[i % items.length], own: i < items.length, i }));
  return <AbsoluteFill style={{ overflow: "hidden" }}>{[...all].reverse().map(({ color, node, i }) => {
    const d = i - cur, ang = d < 0 ? d * 40 : i * (360 / spokes) * (1 - k) + d * 1.5 * k; if (d <= -1 || (k === 1 && d > 5)) return null;
    const moving = d < 0 && d > -1, band = `color-mix(in oklab, ${color} 82%, #fff)`, dark = `color-mix(in oklab, ${color} 88%, #000)`;
    return <div key={i} style={{ position: "absolute", left: 540 - card.w / 2, top: y - R, width: card.w, height: R, transformOrigin: "50% 100%", transform: `scale(${z}) rotate(${ang + spin}deg)`, filter: moving && v > 0.03 ? `blur(${Math.min(14, v * 34)}px)` : undefined }}>
      <div style={{ position: "absolute", inset: 0, clipPath: "polygon(0 0,100% 0,100% 40%,53% 100%,47% 100%,0 40%)", borderRadius: "56px 56px 0 0", background: `linear-gradient(180deg, ${color} 0 50%, ${band} 50% 58%, ${color} 58% 66%, ${dark} 66% 75%, ${band} 75% 84%, ${dark} 84%)`, boxShadow: "inset 3px 0 0 rgba(0,0,0,.16)" }}><div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1200 }}>{node}</div></div></div>;
  })}{hub && k < 0.9 ? <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) scale(${z / (wheel.r / R)})` }}>{hub}</div> : null}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 560, opacity: k, background: "linear-gradient(180deg,rgba(12,12,13,0),#0C0C0D 62%)" }} /></AbsoluteFill>;
};
/** 翻到第几张：编号往上滚，底色跟着卡片换。和 FanDeck 用同一个 at */
export const useTurned = (at: number[]) => { const f = useCurrentFrame(); return at.filter((a) => f >= a + 3).length; };

// ---------- 3. 一道光变成一条色块，字再一个个落上去（@imzache） ----------
/** 0–2 帧：一根细光从左扫到右；3–6 帧：变粗、糊着，成了一条斜色块；6 帧起字一个个落下来，每个字先是拉长的白光，再是点缀色，最后变黑，隔 1 帧一个。
 *  一条片里只给最重的那一个词 */
export const StrokeBar: React.FC<{ at: number; x: number; y: number; size: number; color?: string; ink?: string; hot?: string; rot?: number; children: string }> = ({ at, x, y, size, color = "#FFC814", ink = "#14120A", hot = "#F0860C", rot = -5, children }) => {
  const f = useCurrentFrame(), n = f - at, len = ease(n, -1, 3), fat = ease(n, 2, 7); if (n < 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, transformOrigin: "0 50%", fontFamily: FONTS.hei.font, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: "-0.03em", whiteSpace: "nowrap", padding: `${size * 0.16}px ${size * 0.34}px ${size * 0.2}px` }}>
    <div style={{ position: "absolute", inset: 0, transformOrigin: "0 50%", transform: `skewX(-9deg) scale(${len}, ${0.05 + 0.95 * fat})`, background: fat < 0.5 ? `linear-gradient(90deg, ${color}, #fff)` : color, filter: fat < 1 ? `blur(${(1 - fat) * 5}px) drop-shadow(0 0 24px ${color})` : "drop-shadow(0 14px 26px rgba(0,0,0,.28))" }} />
    {[...children].map((c, i) => { const m = n - 6 - i, e = ease(m, 0, 5); return <span key={i} style={{ position: "relative", display: "inline-block", opacity: m < 0 ? 0 : 1, color: m < 2 ? "#fff" : m < 4 ? hot : ink, transform: `translateY(${(1 - e) * -size * 0.5}px) scale(${0.45 + 0.55 * e}, ${2.3 - 1.3 * e})`, filter: m < 4 ? `blur(${(1 - e) * 7}px)` : undefined }}>{c}</span>; })}</div>;
};

// ---------- 4. 说到哪里哪里亮，线连到下一张（@gannon.meyer 讲流程的那段） ----------
export type FlowNode = { x: number; y: number; w: number; h: number; at: number; lit?: [number, number]; color?: string; node: (lit: boolean) => React.ReactNode };
/** 整屏浅灰，一次只看一张卡。说到这张的时候描一圈绿边（lit 的两个帧号之间，进出各 3 帧）；要走了：右下角的圆点先鼓一下（8 帧），线从圆点画到下一张（14 帧），镜头跟着线过去，正好在 at 那一帧停稳。
 *  x、y 是卡片在大画布上的左上角，两张之间横着隔 1000 以上，屏幕上才不会同时露出两张。look = 卡片中心停在屏幕哪里 */
export const FlowFocus: React.FC<{ nodes: FlowNode[]; look?: [number, number]; lit?: string; line?: string }> = ({ nodes, look = [540, 800], lit = "#22B573", line = "#F0532D" }) => {
  const f = useCurrentFrame(), c = (n: FlowNode) => [n.x + n.w / 2, n.y + n.h / 2], port = (n: FlowNode) => [n.x + n.w, n.y + n.h - 62], cam = nodes.slice(1).reduce((p, n) => { const k = io(f, n.at - 16, n.at), q = c(n); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }, c(nodes[0]));
  const z = 1 + (f - (nodes.filter((n) => f >= n.at).pop() ?? nodes[0]).at) * 0.0007;
  return <AbsoluteFill style={{ overflow: "hidden" }}><div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${look[0]}px,${look[1]}px) scale(${z}) translate(${-cam[0]}px,${-cam[1]}px)` }}>
    <svg width="10" height="10" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{nodes.slice(1).map((n, i) => { const [x1, y1] = port(nodes[i]), x2 = n.x - 4, y2 = n.y + 70, k = io(f, n.at - 24, n.at - 8), mid = Math.max(160, (x2 - x1) / 2);
      return k === 0 ? null : <path key={i} d={`M${x1} ${y1}C${x1 + mid} ${y1} ${x2 - mid} ${y2} ${x2} ${y2}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} fill="none" stroke={line} strokeWidth={5} strokeLinecap="round" />; })}</svg>
    {nodes.map((n, i) => { const on = n.lit ? ease(f, n.lit[0], n.lit[0] + 3) * (1 - ease(f, n.lit[1], n.lit[1] + 3)) : 0, next = nodes[i + 1], [px, py] = port(n), g = next ? f - (next.at - 32) : -1, s = g > 0 && g < 8 ? 1 + Math.sin((g / 8) * Math.PI) * 0.95 : 1;
      return <React.Fragment key={i}><div style={{ position: "absolute", left: n.x, top: n.y, width: n.w, height: n.h, borderRadius: 40, background: "#fff", boxShadow: `0 0 0 ${2 + 4 * on}px ${on > 0.5 ? n.color ?? lit : "#DDDFE6"}, 0 18px 40px rgba(30,34,60,.09)`, overflow: "hidden" }}>{n.node(on > 0.5)}</div>
        {next ? <div style={{ position: "absolute", left: px - 17, top: py - 17, width: 34, height: 34, borderRadius: 99, background: g >= 0 ? line : "#8A93A8", transform: `scale(${s})` }} /> : null}</React.Fragment>; })}
  </div></AbsoluteFill>;
};
