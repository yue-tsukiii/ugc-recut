// 五条新片共用的零件：时间换算、镜头、人、字幕、白卡片、打字
import React, { createContext, useContext, useRef } from "react";
import { Audio, AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions, clamp, ease, Person, pop } from "../kit/kit";
import { CUES } from "./cues";

export type Clip = { id: string; frames: [number, number][]; n: number; headX: number; headTop: number; chin?: number; accent: string; keyInk: string };
export const FONT = "'Inter Variable', Inter, 'PingFang SC', sans-serif", MONO = "'Geist Mono Variable', 'Geist Mono', Menlo, 'PingFang SC', monospace";
/** 原录音里的秒数 → 这条片子里的帧 */
export const local = (c: Clip, s: number) => { let off = 0; const f = s * 30; for (let i = 0; i < c.frames.length; i++) { const [a, b] = c.frames[i]; if (f < b || i === c.frames.length - 1) return off + Math.max(0, f - a); off += b - a; } return off; };
const cut = (c: Clip, s: number) => { let off = 0, i = 0; while (i < c.frames.length - 1 && s * 30 >= c.frames[i][1]) { off += c.frames[i][1] - c.frames[i][0]; i++; } return Math.max(off, Math.ceil(local(c, s) - 2 - 1e-6)); };
/** 说到第 s 秒这句时，镜头切在整条片的第几帧（给 FlashCut 用） */
export const cutFrame = cut;
const srcOf = (c: Clip, f: number) => { let off = 0; for (const [a, b] of c.frames) { if (f < off + b - a) return f - off + a; off += b - a; } return f; };
type At = { cx: number; top: number; scale: number; push: number }; // 这个镜头里人站在哪里，Me 记下来，Cap 拿去躲下巴
const Ctx = createContext<{ c: Clip; a: number; me: { current: At | null } }>({ c: null as unknown as Clip, a: 0, me: { current: null } });

export const Film: React.FC<{ c: Clip; bg: string; children: React.ReactNode; hits?: [number, "pop" | "click"][] }> = ({ c, bg, children, hits = [] }) => <AbsoluteFill style={{ background: bg }}><Ctx.Provider value={{ c, a: 0, me: { current: null } }}>{children}</Ctx.Provider>
  <Audio src={staticFile(`${c.id}.wav`)} />{hits.map(([s, n], i) => <Sequence key={i} from={Math.round(local(c, s)) - 1} durationInFrames={30}><Audio src={staticFile(`${n}.wav`)} volume={0.2} /></Sequence>)}</AbsoluteFill>;
/** 一个镜头：a、b 是原录音里「这句第一个词」的秒数；b 不写就到片尾 */
export const Scene: React.FC<{ a: number; b?: number; name: string; children: React.ReactNode }> = ({ a, b, name, children }) => { const { c } = useContext(Ctx), me = useRef<At | null>(null), s = cut(c, a), e = b === undefined ? c.n : cut(c, b); return <Sequence from={s} durationInFrames={e - s} name={name}><Ctx.Provider value={{ c, a: s, me }}>{children}</Ctx.Provider></Sequence>; };
/** 在镜头里用：说到第 s 秒那个词是第几帧（提前 1 帧出现） */
export const useT = () => { const { c, a } = useContext(Ctx); return (s: number) => Math.round(local(c, s)) - a - 1; };
/** 这个镜头从原录音第几帧开始（直接用 Captions 时填给 from） */
export const useNow = () => { const { c, a } = useContext(Ctx); return srcOf(c, a); };
/** free：放在卡片里用，不自动往下挪（卡片自己会裁掉底边） */
export const Me: React.FC<{ cx?: number; top: number; scale: number; push?: number; blur?: number; free?: boolean }> = ({ cx = 540, free, ...p }) => { const { c, a, me } = useContext(Ctx); /* 素材底边不能露出来：位置不够低就往下挪 */ const top = free ? p.top : Math.max(p.top, 1920 + (p.blur ? 60 : 4) - (1080 - c.headTop) * p.scale); if (!free && !p.blur) me.current = { cx, top, scale: p.scale, push: p.push || 0 }; return <Person src={`${c.id}.webm`} w={1620} h={1080} headX={c.headX} headTop={c.headTop} cx={cx} from={a} {...p} top={top} />; };
/** 字幕写在 Me 后面。碰到下巴会自己往下让（meta.json 里要有 chin）；写在头上面、写在人旁边的不动 */
export const Cap: React.FC<{ y: number; x?: number; size?: number }> = ({ y, x = 540, size = 76 }) => { const { c, a, me } = useContext(Ctx), n = useVideoConfig().durationInFrames, m = me.current;
  const under = m && c.chin && y > m.top && Math.abs(x - m.cx) < 420 * m.scale ? Math.round(m.top + (c.chin - c.headTop) * m.scale * (1 + m.push * n / 100)) : undefined;
  return <Captions cues={CUES[c.id]} end={1e9} from={srcOf(c, a)} y={y} x={x} size={size} look="plate" accent={c.accent} keyInk={c.keyInk} under={under} />; };

export const B: React.FC<{ s: React.CSSProperties; children?: React.ReactNode }> = ({ s, children }) => <div style={{ position: "absolute", boxSizing: "border-box", fontFamily: FONT, ...s }}>{children}</div>;
export const Card: React.FC<{ x: number; y: number; w: number; h: number; at?: number; s?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, at = -99, s, children }) => { const k = pop(useCurrentFrame(), at); return k === 0 ? null : <B s={{ left: x, top: y, width: w, height: h, background: "#fff", color: "#15171C", borderRadius: 34, boxShadow: "0 26px 64px rgba(0,0,0,.22), 0 0 0 1.5px rgba(0,0,0,.06)", overflow: "hidden", transform: `scale(${k})`, ...s }}>{children}</B>; };
/** 从 a 帧打到 b 帧 */
export const Typed: React.FC<{ t: string; a: number; b: number; caret?: string; size: number }> = ({ t, a, b, caret = "#111", size }) => { const f = useCurrentFrame(), n = Math.round(interpolate(f, [a, b], [0, t.length], clamp)); return <span style={{ whiteSpace: "pre-wrap" }}>{t.slice(0, n)}{f < b + 14 ? <span style={{ display: "inline-block", width: 5, height: size * 1.05, background: caret, verticalAlign: `${-size * 0.17}px`, marginLeft: 4, opacity: f > b && Math.floor(f / 8) % 2 ? 0 : 1 }} /> : null}</span>; };
/** 淡入 + 上移，7 帧以内 */
export const Rise: React.FC<{ at: number; s?: React.CSSProperties; d?: number; children: React.ReactNode }> = ({ at, s, d = 26, children }) => { const f = useCurrentFrame(), k = ease(f, at, at + 6); return f < at ? null : <div style={{ opacity: k, transform: `translateY(${(1 - k) * d}px)`, ...s }}>{children}</div>; };
export const Ava: React.FC<{ t: string; c?: string; s?: number }> = ({ t, c = "#8D97A8", s = 76 }) => <div style={{ width: s, height: s, borderRadius: s, background: c, color: "#fff", display: "grid", placeItems: "center", fontSize: s * 0.44, fontWeight: 700, flex: "none" }}>{t}</div>;
export const Tick: React.FC<{ c: string; s?: number; ink?: string }> = ({ c, s = 44, ink = "#fff" }) => <svg width={s} height={s} viewBox="0 0 24 24" style={{ flex: "none" }}><circle cx="12" cy="12" r="12" fill={c} /><path d="M6.8 12.4l3.4 3.4 7-7.4" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
export const Lock: React.FC<{ c: string; s?: number }> = ({ c, s = 44 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}><rect x="4.5" y="10.5" width="15" height="10.5" rx="2.6" fill={c} /><path d="M8 10.5V7.4a4 4 0 0 1 8 0v3.1" /></svg>;
/** 鼠标：从 (x0,y0) 移到 (x1,y1)，at 那一帧按下 */
export const Mouse: React.FC<{ x0: number; y0: number; x1: number; y1: number; at: number }> = ({ x0, y0, x1, y1, at }) => { const f = useCurrentFrame(), k = ease(f, at - 16, at - 3), d = f >= at && f < at + 4; return <svg width={92} height={92} viewBox="0 0 24 24" style={{ position: "absolute", left: x0 + (x1 - x0) * k, top: y0 + (y1 - y0) * k, transform: `scale(${d ? 0.84 : 1})`, transformOrigin: "20% 10%", filter: "drop-shadow(0 8px 14px rgba(0,0,0,.35))" }}><path d="M5 2.5l14 8.2-6.3 1.5-3 6.1z" fill="#111" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>; };
