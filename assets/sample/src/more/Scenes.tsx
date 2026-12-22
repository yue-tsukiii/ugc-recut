// 字长在画面里（2026-12-22）：把 scene.tsx 走一遍，没有配音。讲的是真事：同一段录音剪出六条。
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Bg, ease, pal, Person } from "../kit/kit";
import { BlobWipe, FaceFrame, FlashCuts, HubOrbit, NumberFold, ScanDoc, Silhouette, WideClip } from "../kit/scene";
import { Room } from "../kit/moves";
import { Arch, Body, Cam3, Floor3, Ground, Halo, Layer3, Line3, Ring, Slab, Stage3, Table } from "../kit/type3d";
import meta from "./meta.json";

const M = (meta as any).a4 as { headX: number; headTop: number }, HOT = "#FF5A1F", LIT = { face: ["#FFFFFF", "#FFE9DF"] as [string, string], side: "#A83206" };
const canvas = pal("canvas"), halo = pal("halo"), hot = pal("poster", { bg: HOT }), night = pal("curtaindeep"), stage = pal("stageblue", { accent: "#33353D" }), stone = pal("graphite", { bg: "#8D8F94" });
const Me: React.FC<{ from: number; cx?: number; top: number; scale: number; bottom?: number }> = ({ from, cx = 540, top, scale, bottom = 1924 }) => <Person src="a4.webm" w={1620} h={1080} headX={M.headX} headTop={M.headTop} cx={cx} from={from} top={Math.max(top, bottom - (1080 - M.headTop) * scale)} scale={scale} />;

// 字全部用 type3d.tsx：有厚度、有光、有远近。排法照原片：一个巨大的词，配一行小字坐在它上面，大小差两三倍以上
const Open: React.FC = () => <><FlashCuts text="" y={1600} shade={0.55} shots={[<><Bg id="curtain" p={night} /><Me from={10} top={620} scale={1.5} /></>, <><Room /><Me from={60} cx={430} top={760} scale={1.2} /></>, <><Bg id="studio" p={pal("terracotta")} /><Me from={120} cx={640} top={680} scale={1.35} /></>, <><Bg id="biggrid" p={canvas} /><Me from={170} top={860} scale={1.1} /></>]} />
  <Stage3 cam={[{ at: -20, ry: -24, y: 1000 }, { at: 0, d: 22, ry: 12, zoom: 1.08 }]}><Line3 at={-30} y={1610} z={100} size={246} thick={0.2}>剪口播</Line3></Stage3></>;

/** 人坐在桌后，一圈字立在桌面上，大字立在头后面。镜头绕过来、推到脸上，桌上的字越来越大、虚掉、出画 */
const T = 1450, CAM: Cam3[] = [{ at: 0, zoom: 0.94, ry: -13, rx: -7, y: 940 }, { at: 40, d: 40, zoom: 1.24, y: 830, ry: 8, rx: -4 }];
const Arc: React.FC = () => <Stage3 cam={CAM} blur={6 + 30 * ease(useCurrentFrame(), 42, 74)}><Layer3 z={-760} grow={2.8}><Bg id="studio" p={stone} /></Layer3>
  <Arch at={17} y={640} z={-230} size={620} ink="orange" thick={0.16} curl={12}>六条</Arch><Line3 at={14} x={196} align="left" y={300} z={-90} size={158} ry={8} thick={0.16}>剪出</Line3>
  <Body><Me from={30} top={T - (1080 - M.headTop) * 0.74 + 26} scale={0.74} bottom={T + 26} /></Body><Layer3 order={1003} sharp><FaceFrame at={50} x={540} y={T - 470} s={392} name="我" /></Layer3>
  <Table y={T} top="#A6AAB3" front="#7C808A" /><Ring at={1} y={T - 84} r={452} size={172} tilt={0} roll={0} mid={3} from={165} spin={-0.12} thick={0.16}>同一段录音</Ring></Stage3>;
const Ask: React.FC = () => <><Bg id="poster" p={hot} /><Stage3 blur={20} cam={[{ at: 0, ry: -34, rx: 6, zoom: 0.92 }, { at: 1, d: 30, ry: 9, rx: -2, zoom: 1 }]}><Line3 at={-4} x={70} align="left" y={520} z={40} size={250} enter="flip" thick={0.2} ink={LIT}>怎么</Line3><Line3 at={-1} y={1020} size={520} tallness={1.36} enter="flip" thick={0.24} step={3} ink={LIT}>剪的</Line3></Stage3></>;
const Cut: React.FC = () => { const f = useCurrentFrame(); return <><Bg id="biggrid" p={canvas} /><Stage3 blur={16} cam={[{ at: 0, ry: -12, zoom: 0.96 }, { at: 2, d: 44, ry: 8, zoom: 1.05 }]}><Halo at={1} y={1200} r={468} mid={-38} z={-110} size={150} ink="grey" thick={0.14}>把背景</Halo>
  <Layer3 sharp order={1000}><Silhouette color={HOT} k={ease(f, 12, 18)}><Me from={82} top={820} scale={1.28} bottom={2040} /></Silhouette></Layer3><Halo at={13} y={1190} r={480} mid={24} z={60} size={250} ink="ink" thick={0.2} step={4}>去掉</Halo></Stage3></>; };
const Hub: React.FC = () => <><Bg id="halo" p={halo} /><HubOrbit cy={1190} hub={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="6.5" r="2.8" /><circle cx="6" cy="17.5" r="2.8" /><path d="M8.4 8L20 16.6M8.4 16L20 7.4" /></svg>} glow={HOT} hubColor={HOT} tags={[{ t: "字幕", say: 20, color: HOT }, { t: "版式", say: 30 }, { t: "背景", say: 40 }]} />
  <Stage3 blur={16} cam={[{ at: 0, ry: -16, rx: 5 }, { at: 4, d: 60, ry: 10, rx: -2 }]}><Line3 at={2} x={72} align="left" y={300} z={30} size={128} ink="ink" thick={0.16}>剩下的</Line3><Line3 at={10} y={545} size={322} ink="ink" thick={0.22} step={3} enter="flip">交给它</Line3></Stage3></>;
const mini = (id: string, p: any, from: number) => <div style={{ width: 1080, height: 1546, transform: "scale(.163)", transformOrigin: "0 0", position: "relative", overflow: "hidden" }}><Bg id={id} p={p} style={{ height: 1920 }} /><Me from={from} top={620} scale={1.25} bottom={1550} /></div>;
const Scan: React.FC = () => <><Bg id="halo" p={halo} /><Stage3 blur={14} cam={[{ at: 0, ry: 17, rx: 3, zoom: 0.94 }, { at: 2, d: 56, ry: -9, rx: -1, zoom: 1 }]}><Layer3 z={-60} sharp><AbsoluteFill style={{ top: 60 }}><ScanDoc at={8} color={HOT} lines={[0.98, 0.86, 0.3, 0, 1, 0.94, 0.62, 0, 0.9, 1, 0.5]} keys={[1, 5, 9]} clips={[mini("curtain", night, 20), mini("biggrid", canvas, 70), mini("studio", pal("terracotta"), 130)]} /></AbsoluteFill></Layer3>
  <Line3 at={1} x={76} align="left" y={250} z={60} size={112} ink="ink" thick={0.16} step={1}>一个词一个词</Line3><Line3 at={8} y={480} z={90} size={310} ink="orange" thick={0.22} step={3} enter="flip">对字幕</Line3></Stage3></>;
const Wide: React.FC = () => <><WideClip h={720}><AbsoluteFill style={{ height: 720, overflow: "hidden" }}><div style={{ position: "absolute", left: 0, top: -760, width: 1080, height: 1920 }}><Room /></div><Me from={150} cx={560} top={100} scale={0.62} bottom={724} /></AbsoluteFill></WideClip>
  <Stage3 blur={16} cam={[{ at: 0, ry: -20, rx: -4 }, { at: 1, d: 42, ry: 10, rx: 2 }]}><Line3 at={1} x={84} align="left" y={1290} z={40} size={132} thick={0.16}>横着录的</Line3><Line3 at={9} y={1520} z={90} size={312} ink="orange" thick={0.22} step={3} enter="flip">也能用</Line3></Stage3></>;
const SIX: [string, any, number][] = [["curtain", night, 40], ["biggrid", canvas, 90], ["studio", pal("terracotta"), 140], ["poster", hot, 60], ["halo", halo, 110], ["studio", stone, 170]];
/** 六台手机围成一道弧立在地上，3 帧起来一台，地上有倒影；大字躺在前面的地上 */
const Floor: React.FC = () => { const f = useCurrentFrame(), Y = 1130; return <AbsoluteFill style={{ background: "linear-gradient(180deg,#1A1B21 0,#101116 46%,#0B0C10 100%)" }}><Stage3 blur={13} cam={[{ at: 0, ry: -26, rx: -12, y: 930, zoom: 0.84 }, { at: 1, d: 60, ry: 5, rx: -23, y: 930, zoom: 0.98 }]}><Ground y={Y} />
  {SIX.map(([id, p, from], i) => { const k = ease(f, i * 3 - 5, 6 + i * 3), a = -50 + i * 20, r = (a * Math.PI) / 180; return <Slab key={i} x={540 + Math.sin(r) * 720} z={-60 - Math.cos(r) * 330} y={Y - 214 * k} w={240} h={428} ry={-a * 0.62} rx={(1 - k) * -88} floor={Y} o={f < i * 3 - 5 ? 0 : 1}><div style={{ width: 1080, height: 1926, transform: "scale(.2223)", transformOrigin: "0 0", position: "relative" }}><Bg id={id} p={p} /><Me from={from} top={620} scale={1.3} bottom={1930} /></div></Slab>; })}
  <Line3 at={-2} y={360} z={-140} size={170} thick={0.16}>最后变成</Line3><Floor3 at={8} y={Y} z={300} size={212} tallness={1.7} ink="orange" thick={0.2} step={3}>六条片子</Floor3></Stage3></AbsoluteFill>; };

// 每一场从第几帧开始。圆弧那场多留 10 帧，等色块盖满
const AT = { open: 0, arc: 24, ask: 118, fold: 160, cut: 200, hub: 250, scan: 320, wide: 380, floor: 428 };
export const SCENES_LEN = 510;
export const Scenes: React.FC = () => <AbsoluteFill style={{ background: "#0C0C0D" }}>
  <Sequence durationInFrames={AT.arc}><Open /></Sequence>
  <Sequence from={AT.arc} durationInFrames={AT.ask - AT.arc + 10}><Arc /></Sequence>
  <Sequence from={AT.ask} durationInFrames={AT.fold - AT.ask}><BlobWipe at={0}><Ask /></BlobWipe></Sequence>
  <Sequence from={AT.fold} durationInFrames={AT.cut - AT.fold}><NumberFold n={<Stage3 blur={8} cam={[{ at: 0, ry: -30, rx: 4 }, { at: 0, d: 34, ry: 14, rx: -3 }]}><Line3 at={-3} y={900} z={-160} size={1320} thick={0.16} fat={0.01} ink={{ face: ["#FF7A40", "#F4561A"], side: "#B53607" }} enter="flip">1</Line3></Stage3>} bg={HOT}>先抠人</NumberFold></Sequence>
  <Sequence from={AT.cut} durationInFrames={AT.hub - AT.cut}><Cut /></Sequence>
  <Sequence from={AT.hub} durationInFrames={AT.scan - AT.hub}><Hub /></Sequence>
  <Sequence from={AT.scan} durationInFrames={AT.wide - AT.scan}><Scan /></Sequence>
  <Sequence from={AT.wide} durationInFrames={AT.floor - AT.wide}><Wide /></Sequence>
  <Sequence from={AT.floor}><Floor /></Sequence>
  {Object.values(AT).slice(1).map((a) => <Sequence key={a} from={a} durationInFrames={20}><Audio src={staticFile("click.wav")} volume={0.45} /></Sequence>)}
</AbsoluteFill>;
