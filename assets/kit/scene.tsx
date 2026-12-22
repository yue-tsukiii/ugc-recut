// 字长在画面里的零件（2026-12-22 第四批：@joelvanbeekfilms、@visualsmisic、@longevitypenguin、@raystonheem）
// 数字见 references/motion.md「第四批」，原片链接见 assets/kit/moves.js。和 kit.tsx 放在一起用。
import React, { useId } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, ease, FONTS, FontId } from "./kit";
const io = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const back = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.5)) });
const rnd = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const wide = (c: string) => (c === " " ? 0.34 : /[\x20-\x7e]/.test(c) ? 0.64 : 0.98);

// ---------- 2. 脸上打一个框，旁边手写名字（@joelvanbeekfilms） ----------
/** 框从脸中间一个小点长到位，6 帧，右上、左下各一个实心方块；第 5 帧起画箭头（7 帧），名字跟着写出来。(x, y) 是框的中心，s 是边长 */
export const FaceFrame: React.FC<{ at: number; x: number; y: number; s: number; name?: string; color?: string; side?: 1 | -1 }> = ({ at, x, y, s, name, color = "#FFFFFF", side = 1 }) => {
  const f = useCurrentFrame(), k = back(f, at, at + 6), q = s * Math.max(0.06, k), a = ease(f, at + 5, at + 12); if (f < at) return null;
  const x1 = x + side * (s / 2 + 22), y1 = y + s * 0.22, x2 = x + side * (s / 2 + 112), y2 = y + s * 0.5;
  return <><div style={{ position: "absolute", left: x - q / 2, top: y - q / 2, width: q, height: q, border: `6px solid ${color}`, boxSizing: "border-box" }}>{[[1, 0], [0, 1]].map(([h, v]) => <i key={h} style={{ position: "absolute", left: h * q - 6 - 14, top: v * q - 6 - 14, width: 28, height: 28, background: color }} />)}</div>
    {name && a > 0 ? <><svg width="1080" height="1920" style={{ position: "absolute", left: 0, top: 0 }}><path d={`M${x2} ${y2}Q${x2 - side * 12} ${y1 - 6} ${x1} ${y1}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - a} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />{a > 0.9 ? <path d={`M${x1 + side * 26} ${y1 - 22}L${x1} ${y1}L${x1 + side * 30} ${y1 + 20}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /> : null}</svg>
      <div style={{ position: "absolute", left: x2, top: y2 + 8, transform: `translateX(-50%) rotate(-5deg) scale(${0.4 + 0.6 * a})`, transformOrigin: "50% 0", whiteSpace: "nowrap", fontFamily: "'HanziPen SC','Hannotate SC','Kaiti SC',cursive", fontWeight: 700, fontSize: 84, lineHeight: 1.1, color }}>{name}</div></> : null}</>;
};

// ---------- 3. 一块颜色像水一样盖过来，换到下一场（@joelvanbeekfilms） ----------
/** 从右上角（corner）涌过来，8 帧盖满；边是弯的，压着一圈影子。children 是下一场的整个画面，已经在里面站好了，不要等盖满再出现 */
export const BlobWipe: React.FC<{ at: number; d?: number; corner?: "tr" | "tl"; children: React.ReactNode }> = ({ at, d = 8, corner = "tr", children }) => {
  const f = useCurrentFrame(), k = interpolate(f, [at - 1, at + d], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }); if (f < at) return null; if (k >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const ox = corner === "tr" ? 1130 : -50, R = 120 + k * 2480, P = Array.from({ length: 73 }, (_, i) => { const a = (i / 72) * Math.PI * 2, q = R * (1 + 0.13 * Math.sin(a * 5 + 0.6) + 0.06 * Math.sin(a * 11 + k * 3)); return `${(ox + Math.cos(a) * q).toFixed(1)} ${(-60 + Math.sin(a) * q).toFixed(1)}`; }), path = `M${P.join("L")}Z`;
  return <AbsoluteFill style={{ filter: "drop-shadow(0 10px 26px rgba(0,0,0,.5))" }}><AbsoluteFill style={{ clipPath: `path("${path}")` }}>{children}</AbsoluteFill></AbsoluteFill>;
};

// ---------- 4. 人变成一块纯色剪影（@joelvanbeekfilms） ----------
/** 把 Person 包进来就行，抠像漏的小洞会自己填上。底用浅色大格子，字写在头的外面，灰色先出、说到再变深 */
export const Silhouette: React.FC<{ color: string; k?: number; children: React.ReactNode }> = ({ color, k = 1, children }) => {
  const id = "sil" + useId().replace(/[^a-z0-9]/gi, "");
  return <AbsoluteFill><svg width="0" height="0" style={{ position: "absolute" }}><filter id={id} colorInterpolationFilters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d" /><feMorphology in="d" operator="erode" radius="9" result="a" /><feFlood floodColor={color} floodOpacity={k} result="c" /><feComposite in="c" in2="a" operator="in" result="s" /><feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="s" /></feMerge></filter></svg><AbsoluteFill style={{ filter: k > 0 ? `url(#${id})` : undefined }}>{children}</AbsoluteFill></AbsoluteFill>;
};

// ---------- 5. 大编号上面，一张卡像折页一样翻开（@longevitypenguin） ----------
/** 整屏一种颜色，编号只比底深一点点。编号先歪 5° 再扶正；卡片分三折，14 帧翻开，翻的时候背面是反着的字。2 秒左右 */
export const NumberFold: React.FC<{ at?: number; n: React.ReactNode; children: string; bg?: string; size?: number }> = ({ at = 0, n, children, bg = "#FF6A13", size = 118 }) => {
  const f = useCurrentFrame() - at, k = ease(f, 0, 16), L = [...children].reduce((a, c) => a + wide(c) * size, 0) + 150, p = L / 3, H = size * 1.85; if (f < 0) return null;
  const face = (i: number, flip?: boolean): React.CSSProperties => ({ position: "absolute", inset: 0, overflow: "hidden", background: flip ? "#E3E3E6" : "#fff", backfaceVisibility: "hidden", transform: flip ? "rotateY(180deg)" : undefined }), text = (i: number, dim?: boolean) => <div style={{ position: "absolute", left: -i * p, top: 0, width: L, height: H, display: "grid", placeItems: "center", fontFamily: FONTS.fat.font, fontWeight: 900, fontSize: size, letterSpacing: "-0.04em", color: dim ? "#8B8B90" : "#17181C", whiteSpace: "nowrap" }}>{children}</div>;
  const fold = (i: number, deg: number, kid?: React.ReactNode) => <div style={{ position: "absolute", left: i ? p - 1 : 0, top: 0, width: p + 1, height: H, transformStyle: "preserve-3d", transformOrigin: "0 50%", transform: `rotateY(${deg}deg)` }}><div style={face(i)}>{text(i)}<div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${Math.min(0.22, Math.abs(deg) / 420)})` }} /></div><div style={face(i, true)}><div style={{ transform: "scaleX(-1)", position: "absolute", inset: 0 }}>{text(i, true)}</div></div>{kid}</div>;
  return <AbsoluteFill style={{ background: `radial-gradient(75% 62% at 50% 46%, ${bg} 55%, color-mix(in oklab, ${bg} 62%, #000) 118%)`, overflow: "hidden" }}>
    {typeof n === "string" ? <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: FONTS.fat.font, fontWeight: 900, fontSize: 1420, lineHeight: 1, letterSpacing: "-0.06em", color: `color-mix(in oklab, ${bg} 89%, #7A1E00)`, transform: `rotate(${(1 - k) * -5}deg) scale(${1.05 - 0.05 * k + f * 0.0006})`, whiteSpace: "nowrap" }}>{n}</div> : n}
    <div style={{ position: "absolute", left: 540 - L / 2, top: 900 - H / 2, width: L, height: H, perspective: 1500, transform: `rotate(${(1 - k) * -4}deg) scale(${1 + f * 0.0005})`, filter: "drop-shadow(0 22px 34px rgba(70,20,0,.32))" }}>{fold(0, 0, fold(1, (1 - ease(f, 1, 9)) * -178, fold(2, (1 - ease(f, 6, 15)) * 178)))}</div></AbsoluteFill>;
};

// ---------- 6. 中间一个图标，几个标签绕着它转，说到哪个哪个变清楚（@longevitypenguin） ----------
/** 标签一开始是糊的，在虚线圈上转 150° 慢慢停；say 是每个标签说到的帧号，说到就变清楚。都清楚以后图标发光。底用背景 halo */
export const HubOrbit: React.FC<{ at?: number; cy?: number; r?: number; hub: React.ReactNode; tags: { t: string; say: number; color?: string; ink?: string }[]; glow?: string; hubColor?: string }> = ({ at = 0, cy = 1020, r = 370, hub, tags, glow = "#FF6A13", hubColor = "#FF6A13" }) => {
  const f = useCurrentFrame() - at, k = ease(f, 0, 10), turn = (1 - ease(f, 0, 62)) * -190 + f * 0.12, lit = ease(f + at, Math.max(...tags.map((t) => t.say)) + 5, Math.max(...tags.map((t) => t.say)) + 13); if (f < 0) return null;
  return <><svg width="1080" height="1920" style={{ position: "absolute", left: 0, top: 0, opacity: k }}><circle cx="540" cy={cy} r={r} fill="none" stroke="#9A968F" strokeOpacity=".6" strokeWidth="3" strokeDasharray="3 13" strokeLinecap="round" /></svg>
    <div style={{ position: "absolute", left: 540 - 125, top: cy - 125, width: 250, height: 250, borderRadius: 62, background: hubColor, color: "#fff", display: "grid", placeItems: "center", opacity: k, transform: `rotate(${(1 - ease(f, 0, 44)) * 52}deg) scale(${0.7 + 0.3 * k})`, filter: k < 1 ? `blur(${(1 - k) * 14}px)` : undefined, boxShadow: `0 26px 50px rgba(40,20,0,.2), 0 0 ${90 * lit}px ${16 * lit}px color-mix(in oklab, ${glow} 70%, transparent), inset 0 0 0 ${5 * lit}px rgba(255,255,255,.75)` }}><div style={{ width: 138, height: 138 }}>{hub}</div></div>
    {tags.map((g, i) => { const a = ((i / tags.length) * 360 - 90 + turn) * (Math.PI / 180), on = ease(f + at, g.say, g.say + 5), b = (1 - on) * 6 + (1 - k) * 8; return <div key={g.t} style={{ position: "absolute", left: 540 + Math.cos(a) * r, top: cy + Math.sin(a) * r, transform: `translate(-50%,-50%) scale(${(0.9 + 0.14 * on) * (0.6 + 0.4 * k)})`, opacity: k, background: g.color ?? "#1B1B1E", color: g.ink ?? "#fff", borderRadius: 16, padding: "16px 34px 20px", fontFamily: FONTS.fat.font, fontWeight: 900, fontSize: 54, lineHeight: 1.1, whiteSpace: "nowrap", filter: `${b > 0.3 ? `blur(${b}px) ` : ""}drop-shadow(0 14px 22px rgba(30,20,10,.22))` }}>{g.t}</div>; })}</>;
};

// ---------- 7. 一道光从上往下扫过一页稿子，旁边的小画面一个个连上（@longevitypenguin） ----------
/** 稿子上的横线，每条是 0–1 的长度；key 是要标红的那几条，光扫过去以后变色。扫一遍 34 帧。clips 是右边的小竖屏，隔 9 帧出一个，虚线连过去，光扫到一样高时描边变色 */
export const ScanDoc: React.FC<{ at: number; x?: number; y?: number; lines: number[]; keys?: number[]; clips?: React.ReactNode[]; color?: string }> = ({ at, x = 110, y = 620, lines, keys = [], clips = [], color = "#FF6A13" }) => {
  const f = useCurrentFrame(), k = ease(f, at - 10, at), W = 610, H = 830, gap = (H - 170) / lines.length, s = io(f, at + 4, at + 38), sy = y + H * s, cw = 176, ch = 252;
  return <><div style={{ position: "absolute", left: x, top: y + (1 - k) * 60, width: W, height: H, background: "#fff", borderRadius: 18, opacity: k, boxShadow: "0 30px 60px rgba(40,30,20,.16)" }}><div style={{ position: "absolute", left: 60, top: 62, width: 190, height: 20, borderRadius: 10, background: color }} />{lines.map((l, i) => { const ly = 130 + i * gap, hit = keys.includes(i) && s * H > ly; return l ? <div key={i} style={{ position: "absolute", left: 60, top: ly, width: (W - 120) * l, height: 18, borderRadius: 9, background: hit ? color : l < 0.4 ? "#B9B9BE" : "#2A2A2E" }} /> : null; })}</div>
    <svg width="1080" height="1920" style={{ position: "absolute", left: 0, top: 0 }}>{clips.map((_, i) => { const a = ease(f, at + i * 9 + 3, at + i * 9 + 12), cy = y + i * (ch + 37) + ch / 2; return a ? <path key={i} d={`M${x + W} ${cy - 46}L${x + W + (890 - x - W - cw / 2) * a} ${cy - 46 + 46 * a}`} stroke={color} strokeWidth="4" strokeDasharray="4 11" strokeLinecap="round" /> : null; })}</svg>
    {clips.map((c, i) => { const p = back(f, at + i * 9, at + i * 9 + 7), top = y + i * (ch + 37), on = sy > top + ch / 2; return f < at + i * 9 ? null : <div key={i} style={{ position: "absolute", left: 890 - cw / 2, top, width: cw, height: ch, borderRadius: 26, overflow: "hidden", transform: `scale(${0.6 + 0.4 * p})`, boxShadow: `0 0 0 6px ${on ? color : "#26262A"}, 0 18px 34px rgba(40,30,20,.2)` }}>{c}</div>; })}
    {s > 0 && s < 1 ? <div style={{ position: "absolute", left: x - 26, top: sy - 70, width: W + 52, height: 74, background: `linear-gradient(180deg, transparent, color-mix(in oklab, ${color} 34%, transparent) 92%, ${color})` }} /> : null}</>;
};

// ---------- 8. 开头连着换几个画面，字不动（@longevitypenguin） ----------
/** 5 帧换一个，全是硬切；画面第一格铺满，后面每换一次往里缩一点，露出白边。中间那几个字像在手机上被选中了一样，两头各一根竖线一个圆点，从头到尾不动 */
export const FlashCuts: React.FC<{ shots: React.ReactNode[]; each?: number; text: string; y?: number; size?: number; color?: string; paper?: string; shade?: number }> = ({ shots, each = 5, text, y = 960, size = 150, color = "#FF5A1F", paper = "#F1EEF0", shade = 0.6 }) => {
  const f = useCurrentFrame(), i = Math.min(shots.length - 1, Math.floor(f / each)), m = i === 0 ? 0 : 44 + i * 30, bar: React.CSSProperties = { position: "absolute", width: 8, top: 0, bottom: 0, background: color };
  return <AbsoluteFill style={{ background: paper }}><div style={{ position: "absolute", left: m, right: m, top: m * 1.5, bottom: m * 1.5, overflow: "hidden" }}><div style={{ position: "absolute", left: -m, top: -m * 1.5, width: 1080, height: 1920 }}>{shots[i]}<div style={{ position: "absolute", left: 0, right: 0, top: y - 360, bottom: 0, background: `linear-gradient(180deg, transparent, rgba(0,0,0,${shade}) 340px)` }} /></div></div>
    {text ? <div style={{ position: "absolute", left: 540, top: y, transform: "translate(-50%,-50%)", padding: "14px 26px 20px", fontFamily: FONTS.hei.font, fontWeight: 850, fontSize: size, lineHeight: 1, letterSpacing: "-0.04em", color: "#fff", whiteSpace: "nowrap", textShadow: "0 4px 22px rgba(0,0,0,.35)" }}>{text}<i style={{ ...bar, left: 0 }} /><i style={{ ...bar, right: 0 }} />{[["left", "top"], ["right", "bottom"]].map(([h, v]) => <i key={h} style={{ position: "absolute", [h]: -16, [v]: -30, width: 40, height: 40, borderRadius: 40, background: color }} />)}</div> : null}</AbsoluteFill>;
};

// ---------- 9. 横着拍的素材放进竖屏：上下用它自己虚掉、变灰、压暗（@raystonheem） ----------
/** children 按 1080×h 画。画面一直很慢地放大，字幕压在画面里偏下；shade 是底下那层黑色透明渐变，浅色衣服上的白字靠它才看得清 */
export const WideClip: React.FC<{ h?: number; y?: number; shade?: number; children: React.ReactNode }> = ({ h = 720, y = 960, shade = 0.62, children }) => {
  const f = useCurrentFrame(), z = 1 + f * 0.0012, box: React.CSSProperties = { position: "absolute", left: 0, top: y - h / 2, width: 1080, height: h };
  return <AbsoluteFill style={{ background: "#2A2A2C", overflow: "hidden" }}><div style={{ ...box, transform: `scale(${(1920 / h) * 1.12})`, filter: "grayscale(1) blur(9px) brightness(.42)" }}>{children}</div><div style={{ ...box, overflow: "hidden", transform: `scale(${z})` }}>{children}<div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, transparent 45%, rgba(0,0,0,${shade}) 88%)` }} /></div></AbsoluteFill>;
};
