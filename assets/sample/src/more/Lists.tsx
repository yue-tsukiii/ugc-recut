// 合集小样片（2026-12-22）：卡片甩满、色卡翻页、章节页、说到哪里哪里亮，没有配音。卡片上写的都是电脑里真装着的 skill。
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Bg, pal, Person } from "../kit/kit";
import { CardPile, FanDeck, FlowFocus, StrokeBar, useTurned } from "../kit/lists";
import { PersonWindow, Room } from "../kit/moves";
import { FONT, MONO } from "./parts";
import meta from "./meta.json";

const M = (meta as any).a4 as { headX: number; headTop: number }, canvas = pal("canvas"), blinds = pal("blinds"), INK = "#14161C";
const S = (d: string, o: React.SVGProps<SVGSVGElement> = {}) => <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...o}><path d={d} /></svg>;
type It = { n: string; id: string; t: string; c: string; d: string; tab: number };
const LIST: It[] = [
  { n: "提词器", id: "teleprompter", t: "把脚本排成一句一行，浮在摄像头下面", c: "#FF8A4C", d: "M4 6h16M4 10h16M4 14h10M4 18h7", tab: 0 },
  { n: "剪口播", id: "ugc-recut", t: "真人口播加录屏，剪成热门视频的样子", c: "#FFC83A", d: "M4 5h16v14H4zM8 5v14M16 5v14M4 9.7h4M4 14.3h4M16 9.7h4M16 14.3h4", tab: 1 },
  { n: "做动画", id: "cinetic", t: "用代码做发布片和动效", c: "#8FDB62", d: "M3 19C8 19 8 5 13 5s4 9 8 9M3 19h.01M21 14h.01", tab: 1 },
  { n: "加日文字幕", id: "tiktok-telop", t: "听写、校对、把字幕烧进视频", c: "#3ED3B4", d: "M3 5h18v14H3zM7 15h6M15 15h2M7 11h10", tab: 1 },
  { n: "改日语", id: "yomiyasu", t: "把 AI 写的日语改得自然", c: "#4C9BFF", d: "M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3", tab: 2 },
  { n: "管飞书表格", id: "lark-base", t: "建表、改记录、做仪表盘", c: "#A583FF", d: "M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14", tab: 3 },
];
const Me: React.FC<{ from: number; cx?: number; top: number; scale: number }> = ({ from, cx = 540, top, scale }) => <Person src="a4.webm" w={1620} h={1080} headX={M.headX} headTop={M.headTop} cx={cx} from={from} top={Math.max(top, 1924 - (1080 - M.headTop) * scale)} scale={scale} />;

const Repo: React.FC<{ i: It }> = ({ i }) => <div style={{ width: "100%", height: "100%", boxSizing: "border-box", background: "#fff", borderRadius: 16, borderBottom: `12px solid ${i.c}`, padding: "30px 34px", fontFamily: FONT, color: INK, position: "relative" }}><div style={{ fontSize: 50, fontWeight: 800, letterSpacing: "-0.03em" }}>{i.n}</div><div style={{ fontFamily: MONO, fontSize: 27, color: "#8A909C", marginTop: 8 }}>{i.id}</div><div style={{ position: "absolute", right: 28, top: 28, width: 74, height: 74, color: INK }}>{S(i.d)}</div></div>;
const Pile: React.FC = () => <><Bg id="biggrid" p={canvas} /><CardPile b={{ x: 70, y: 420, w: 940, h: 560 }} card={{ w: 500, h: 210 }} at={[4, 10, 16, 22, 28, 34]} items={LIST.map((i) => <Repo key={i.id} i={i} />)} label={(n) => `${n} 个 skill`} />
  <PersonWindow b={{ x: 0, y: 1330, w: 1080, h: 600 }} round={120} room={<Room />}><Me from={150} top={1120} scale={1.0} /></PersonWindow></>;

const Face: React.FC<{ i: It }> = ({ i }) => <div style={{ padding: 34, fontFamily: FONT, color: "#17130D" }}><div style={{ height: 520, borderRadius: 34, background: "#17171A", color: i.c, display: "grid", placeItems: "center" }}><div style={{ width: 300, height: 300 }}>{S(i.d, { strokeWidth: 1.2 })}</div></div>
  <div style={{ fontSize: 122, fontWeight: 850, letterSpacing: "-0.05em", margin: "34px 8px 0", lineHeight: 1.1 }}>{i.n}</div><div style={{ fontSize: 45, fontWeight: 600, margin: "20px 12px 0", lineHeight: 1.35 }}>{i.t}</div><div style={{ display: "inline-block", fontFamily: MONO, fontSize: 40, fontWeight: 650, margin: "30px 10px 0", background: "#17171A", color: "#fff", borderRadius: 16, padding: "14px 26px" }}>/{i.id}</div></div>;
const TURN = [54, 84], TABS = ["录", "剪", "写", "管"];
const Deck: React.FC = () => { const f = useCurrentFrame(), n = useTurned(TURN), cur = LIST[n], on = f >= 26;
  return <AbsoluteFill style={{ background: "#0C0C0D" }}><FanDeck items={LIST.map((i) => ({ color: i.c, node: <Face i={i} /> }))} open={12} at={TURN} card={{ w: 920, top: 440 }} hub={<div style={{ width: 118, height: 118, borderRadius: 99, background: "#F4F1EA", color: INK, display: "grid", placeItems: "center", fontFamily: FONT, fontSize: 58, fontWeight: 850 }}>6</div>} />
    <div style={{ position: "absolute", left: 66, top: 236, fontFamily: FONT, fontSize: 96, fontWeight: 850, letterSpacing: "-0.05em", color: "#F7F4EC", lineHeight: 1 }}>6 个 skill</div>
    <div style={{ position: "absolute", right: 66, top: 226, width: 150, height: 120, borderRadius: 26, background: on ? cur.c : "#F4F1EA", color: "#17130D", display: "grid", placeItems: "center", fontFamily: FONT, fontSize: 74, fontWeight: 800, letterSpacing: "-0.04em" }}>{on ? `0${n + 1}` : "6"}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1560, display: "flex", justifyContent: "center" }}><div style={{ display: "flex", gap: 8, background: "#232326", borderRadius: 26, padding: 12, fontFamily: FONT, fontSize: 44, fontWeight: 700 }}>{TABS.map((t, i) => <div key={t} style={{ width: 168, textAlign: "center", padding: "12px 0 16px", borderRadius: 18, background: on && cur.tab === i ? cur.c : "transparent", color: on && cur.tab === i ? "#17130D" : "#D8D5CD" }}>{t}</div>)}</div></div></AbsoluteFill>; };

const Chapter: React.FC = () => { const f = useCurrentFrame(), k = 1 + f * 0.0011; return <><Bg id="blinds" p={blinds} /><div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 470, transform: `scale(${k})`, fontFamily: FONT, color: "#F6E05A" }}><div style={{ fontSize: 660, fontWeight: 900, lineHeight: 0.95, letterSpacing: "-0.06em" }}>01</div><div style={{ fontSize: 172, fontWeight: 900, letterSpacing: "-0.04em", lineHeight: 1.2, marginTop: 40 }}>先录下来</div></div></>; };

// 说到哪里哪里亮：三张卡，写脚本 → 提词 → 剪
const Step: React.FC<{ t: string; id: string; d: string; row: string; lit: boolean; head: string; last?: boolean }> = ({ t, id, d, row, lit, head, last }) => <div style={{ fontFamily: FONT, color: INK, height: "100%" }}><div style={{ display: "flex", alignItems: "center", gap: 22, background: head, padding: "26px 36px" }}><div style={{ width: 56, height: 56 }}>{S(d, { strokeWidth: 1.8 })}</div><div style={{ fontSize: 56, fontWeight: 800, letterSpacing: "-0.03em" }}>{t}</div><div style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 28, color: "#4B5263" }}>{id}</div></div>
  <div style={{ margin: "30px 32px 0", padding: "20px 26px", borderRadius: 20, fontSize: 40, fontWeight: 600, background: lit ? "#D3F5E0" : "#F1F2F6", boxShadow: lit ? "0 0 0 4px #22B573" : "none" }}>{row}</div>{last ? null : <div style={{ position: "absolute", right: 46, bottom: 38, fontSize: 34, color: "#7C8496" }}>然后</div>}</div>;
const Flow: React.FC = () => { const f = useCurrentFrame(), say = f < 44 ? "脚本贴进来" : f < 92 ? "对着镜头念" : "录完再剪", N = { w: 760, h: 350 };
  return <AbsoluteFill style={{ background: "#F1F0F3" }}><FlowFocus nodes={[
    { ...N, x: 0, y: 0, at: 0, lit: [10, 26], node: (l) => <Step lit={l} t="写脚本" id="" head="#A9EEF3" d={LIST[4].d} row="你写的，一个字不改" /> },
    { ...N, x: 1160, y: 210, at: 50, lit: [56, 74], node: (l) => <Step lit={l} t="提词器" id="/teleprompter" head="#FFD9C2" d={LIST[0].d} row="一句一行，浮在摄像头下面" /> },
    { ...N, h: 270, x: 2320, y: -40, at: 98, lit: [104, 140], node: (l) => <Step lit={l} t="剪口播" id="/ugc-recut" head="#FFE9A8" d={LIST[1].d} row="换版式，加动效，出成片" last /> }]} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1130, textAlign: "center", fontFamily: FONT, fontSize: 66, fontWeight: 700, color: INK }}>{say}</div></AbsoluteFill>; };

// 斜色条单独一段，只当用法示范，不在样片里。背景用房间，别的什么都不放
export const Bar: React.FC = () => <><Room blur={48} /><AbsoluteFill style={{ background: "rgba(16,9,4,.2)" }} /><Me from={24} top={985} scale={0.9} /><StrokeBar at={6} x={96} y={452} size={156}>说一句就行</StrokeBar></>;

export const LISTS_LEN = 356;
export const Lists: React.FC = () => <AbsoluteFill style={{ background: "#0C0C0D" }}>
  <Sequence durationInFrames={66}><Pile /></Sequence><Sequence from={66} durationInFrames={116}><Deck /></Sequence><Sequence from={182} durationInFrames={44}><Chapter /></Sequence><Sequence from={226}><Flow /></Sequence>
  {[4, 10, 16, 22, 28, 34].map((a) => <Sequence key={a} from={a} durationInFrames={20}><Audio src={staticFile("pop.wav")} volume={0.35} /></Sequence>)}{[...TURN.map((a) => a + 66), 182, 236, 282, 330].map((a) => <Sequence key={a} from={a} durationInFrames={20}><Audio src={staticFile("click.wav")} volume={0.5} /></Sequence>)}
</AbsoluteFill>;
