// 真人 + demo 的 Remotion 零件。和 bg.js 放在一起用：把整个 assets/kit/ 复制到项目的 src/kit/ 下。
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
// @ts-ignore 纯 JS，没有类型
import { drawBg, PALETTES } from "./bg.js";

export type Pal = { bg: string; ink: string; accent: string; [k: string]: unknown };
export const pal = (id: string, over: Partial<Pal> = {}): Pal => ({ ...(PALETTES as Record<string, Pal>)[id], ...over });
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** 第 a 帧到第 b 帧从 0 到 1，先快后慢 */
export const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
/** 卡片弹出来：0.92 → 1，3 帧（@mavgpt 的结果卡就是这样） */
export const pop = (f: number, at: number) => (f < at ? 0 : interpolate(f, [at, at + 3], [0.92, 1], clamp));

/** 四种字。size 是和黑体看起来一样大时要乘的倍数。一条片子大标题用一种、字幕用黑体；什么时候用哪种见 SKILL.md */
export const FONTS = {
  hei: { font: "'Inter Variable', Inter, 'PingFang SC', sans-serif", weight: 800, size: 1, track: "-0.05em" },      // 黑体：默认
  song: { font: "'Songti SC', serif", weight: 900, size: 1, track: "-0.02em" },                                     // 粗宋
  fat: { font: "'Fat', 'Inter Variable', 'PingFang SC', sans-serif", weight: 900, size: 1, track: "-0.06em" },                // 思源黑体最粗的一档，立体大字用，先 loadFat()
  mono: { font: "'Geist Mono Variable', 'Geist Mono', Menlo, 'PingFang SC', monospace", weight: 700, size: 0.92, track: "-0.06em" }, // 等宽，只给英文和代码
} as const;
export type FontId = keyof typeof FONTS;

/** 立体大字的粗字体：assets/kit/fonts/heavy.woff（思源黑体最粗一档裁出来的常用字，OFL 许可）放进 public/fonts/，在 index.tsx 里调用一次 */
/** 在画布上写字的零件（warp.tsx 的 Warp）要等字体到了再画 */
export const fatFont = { ok: false, wait: [] as (() => void)[] };
export const loadFat = () => { if (typeof document === "undefined") return; const h = delayRender("粗黑体"); new FontFace("Fat", `url(${staticFile("fonts/heavy.woff")})`).load().then(q => { (document.fonts as unknown as { add: (f: FontFace) => void }).add(q); fatFont.ok = true; fatFont.wait.splice(0).forEach((w) => w()); continueRender(h); }); };

/** 代码背景。id 见 bg.js 的 BACKGROUNDS；offset 让同一种背景在不同镜头里接着动，不从头来 */
export const Bg: React.FC<{ id: string; p: Pal; offset?: number; style?: React.CSSProperties }> = ({ id, p, offset = 0, style }) => {
  const f = useCurrentFrame(), { fps, width, height } = useVideoConfig(), ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current?.getContext("2d"); if (c) drawBg(c, id, width, height, f / fps + offset, p); }, [f, fps, width, height, id, offset, p]);
  return <AbsoluteFill style={style}><canvas ref={ref} width={width} height={height} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
/** 英文、数字每个字多宽（从空格到 ~，千分之几个字号）。一个字一个字摆的时候要用：都按一样宽摆，英文会忽松忽紧 */
const LATIN: Partial<Record<FontId, number[]>> = {
  fat: [229,397,631,609,609,985,772,351,400,400,529,609,351,383,351,385,609,609,609,609,609,609,609,609,609,609,351,351,609,609,609,536,1041,660,695,667,729,630,604,733,774,350,586,708,597,877,764,786,687,786,708,639,640,763,643,935,657,608,619,400,385,400,609,572,637,606,658,537,658,596,398,616,658,321,322,634,332,985,658,637,658,658,464,510,445,654,607,897,598,604,532,400,311,400,609],
  hei: [209,370,605,659,663,1037,689,363,385,385,596,689,363,473,363,406,701,447,642,663,695,640,668,591,671,668,363,369,689,689,689,590,1047,782,667,746,723,611,585,753,749,288,593,749,565,950,768,774,654,784,665,663,682,725,782,1070,773,764,687,385,406,385,497,489,392,592,642,599,642,604,416,644,643,290,290,600,290,935,643,622,642,642,427,581,391,643,624,870,602,627,585,496,396,496,689],
};
export const adv = (c: string, font: FontId = "fat") => { const i = c.charCodeAt(0) - 32; return i >= 0 && i < 95 ? (LATIN[font] ?? LATIN.hei!)[i] / 1000 : 0.97; };

/** 抠好的人。cx 头的中线放在画面哪里，top 头顶放在哪里（都是像素），scale 相对原素材。
 *  headX / headTop 是原素材里头的中线和头顶，量一次就行。from = 这个镜头从素材第几帧开始 */
export const Person: React.FC<{ src: string; w: number; h: number; headX: number; headTop: number; cx: number; top: number; scale: number; from: number; blur?: number; push?: number }> = ({ src, w, h, headX, headTop, cx, top, scale, from, blur = 0, push = 0 }) => {
  const f = useCurrentFrame(), s = scale * (1 + (push * f) / 100);
  return <div style={{ position: "absolute", left: cx - headX * s, top: top - headTop * s, width: w * s, height: h * s, filter: blur ? `blur(${blur}px)` : undefined }}>
    <OffthreadVideo src={staticFile(src)} transparent muted trimBefore={from} style={{ width: "100%", height: "100%" }} />
  </div>;
};

export type Cue = [number, string, ("key" | "")?]; // [秒, 词, 是不是关键词]
/** 字幕：一次只有一小块，说到就硬切，不做动画（@bradfordmarais、@mavgpt、@lazyscaler 都是这样）。
 *  样式：shadow 白字压在人身上；ink 深色字放在浅底上；pill 灰底小条压在分界线上；block 关键词加色块；plate 每一块都垫纯色底（字压在人身上时用这个，尤其是白衣服）。
 *  y 是字幕的中线。under 是下巴在画面第几行：字幕的上沿不会高过它，碰到就往下让 */
export const Captions: React.FC<{ cues: Cue[]; end: number; from: number; y: number; x?: number; size?: number; look?: "shadow" | "ink" | "pill" | "block" | "plate"; color?: string; accent?: string; keyInk?: string; font?: string; under?: number }> = ({ cues, end, from, y, x = 540, size = 84, look = "shadow", color, accent = "#F2B82E", keyInk = "#17130A", font, under }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), at = (f + from) / fps;
  let cur: Cue | undefined; for (const c of cues) if (c[0] - 2 / fps <= at) cur = c; // 提前 2 帧，换镜头那一帧才不会留着上一句
  if (!cur || at >= end) return null;
  const key = cur[2] === "key", base: React.CSSProperties = { whiteSpace: "nowrap", fontFamily: font || "'Inter Variable', Inter, 'PingFang SC', sans-serif", fontWeight: 700, fontSize: size, lineHeight: 1, letterSpacing: "-0.01em" };
  const skin: React.CSSProperties = look === "plate" ? { color: key ? keyInk : "#fff", background: key ? accent : "#0E0F12", padding: "14px 28px 18px", borderRadius: 16 }
    : look === "pill" ? { color: "#fff", background: "rgba(118,121,128,.94)", padding: "16px 28px 18px", borderRadius: 20, fontSize: size * 0.74 }
    : look === "ink" ? { color: color || "#17181C" }
    : look === "block" && key ? { color: keyInk, background: accent, padding: "12px 26px 16px", borderRadius: 14 }
    : { color: color || "#fff", textShadow: "0 3px 14px rgba(0,0,0,.45), 0 0 3px rgba(0,0,0,.5)" };
  return <div style={{ position: "absolute", left: x, top: under ?? y, transform: under === undefined ? "translate(-50%,-50%)" : `translate(-50%, max(0px, calc(${y - under}px - 50%)))` }}><div style={{ ...base, ...skin }}>{cur[1]}</div></div>;
};

/** color 必须写 6 位色值（#FFFFFF），后面要拼透明度。
 *  压在头后面的大标题：5 帧淡进来，字从上往下稍微变淡（@bradfordmarais）。放在 Bg 和 Person 中间 */
export const HookTitle: React.FC<{ at: number; y: number; size: number; children: React.ReactNode; color?: string; blur?: boolean; font?: FontId }> = ({ at, y, size, children, color = "#FFFFFF", blur = true, font = "hei" }) => {
  const f = useCurrentFrame(), T = FONTS[font], k = interpolate(f, [at, at + 5], [0, 1], clamp);
  return <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", whiteSpace: "nowrap", fontFamily: T.font, fontWeight: T.weight, fontSize: size * T.size, lineHeight: 1, letterSpacing: T.track, opacity: k, filter: blur && k < 1 ? `blur(${(1 - k) * 14}px)` : undefined, backgroundImage: `linear-gradient(180deg, ${color} 45%, ${color}99 100%)`, WebkitBackgroundClip: "text", color: "transparent", paddingBottom: size * 0.12 }}>{children}</div>;
};
