import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Bg, Captions, HookTitle, pal, Person } from "./kit/kit";
import { CUES } from "./cues";
import meta from "./more/meta.json";
import { BLUE, Email, Flow, LeadCard, LeadTable, Notice, Progress, Three } from "./ui";

export const FRAMES = 718;
const M = meta.sample, END = 23.93, s2f = (s: number) => Math.round(s * 30);
/** 人这样摆的时候，下巴在画面第几行（填给字幕的 under） */
const chin = (top: number, scale: number) => Math.round(top + (M.chin - M.headTop) * scale);
const Me: React.FC<{ cx?: number; top: number; scale: number; from: number; push?: number }> = ({ cx = 540, ...p }) => <Person src="sample.webm" w={1620} h={1080} headX={M.headX} headTop={M.headTop} cx={cx} {...p} />;
const Cap: React.FC<{ from: number; y: number; look?: "plate"; size?: number; x?: number; under?: number }> = (p) => <Captions cues={CUES} end={END} accent={BLUE} keyInk="#fff" size={76} look="plate" {...p} />;
const Scene: React.FC<{ a: number; b: number; name: string; children: React.ReactNode }> = ({ a, b, name, children }) => <Sequence from={a} durationInFrames={b - a} name={name}>{children}</Sequence>;

const navy = pal("navy", { bg: "#0B1430", accent: "#2E5BFF" }), icons = pal("ink", { bg: "#080C19", accent: "#2E5BFF" }), code = pal("slateblack", { accent: "#6E93FF" });
const dots = pal("paperwhite"), deep = pal("navy", { bg: "#0F1B38" }), editor = pal("editor", { empty: true }), wall = pal("stageblue", { accent: "#2346C8" });

export const Film: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B1430" }}>
    <Scene a={0} b={78} name="标题压在头后面 / 卡片底光">
      <Bg id="glow" p={navy} />
      <HookTitle at={1} y={190} size={62}><span style={{ letterSpacing: 0 }}>我们开源了一个</span></HookTitle>
      <HookTitle at={1} y={272} size={172}>self-driving</HookTitle>
      <HookTitle at={3} y={448} size={424}>CRM</HookTitle>
      <Me from={0} scale={1.15} top={790} push={0.05} />
      <Cap from={0} y={1570} />
    </Scene>
    <Scene a={78} b={118} name="推近 / 图标暗纹">
      <Bg id="icons" p={icons} />
      <Me from={78} scale={1.46} top={520} push={0.06} />
      <Cap from={78} y={1560} size={104} />
    </Scene>
    <Scene a={118} b={199} name="上屏下人 / 虚线网格">
      <Bg id="grid" p={deep} />
      <Me from={118} scale={1.08} top={872} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 826, overflow: "hidden" }}><Bg id="dotgrid" p={dots} style={{ height: 1920 }} /><Sequence durationInFrames={35}><LeadTable at={s2f(4.56) - 118} /></Sequence><LeadCard at={35} fill={s2f(5.68) - 118} /></div>
      <Cap from={118} y={826} />
    </Scene>
    <Scene a={199} b={242} name="界面铺满，人站右下 / 暖白">
      <Bg id="solid" p={pal("warmwhite")} />
      <Email from={2} to={38} />
      <Me from={199} scale={0.98} cx={720} top={934} />
      <Cap from={199} y={1630} x={720} size={78} under={chin(934, 0.98)} />
    </Scene>
    <Scene a={242} b={373} name="人站在流程图前 / 流程连线">
      <Bg id="nodes" p={editor} />
      <Flow a={s2f(8.52) - 242} run1={[s2f(9.65) - 242, s2f(10.3) - 242]} b={s2f(10.3) - 242} run2={[s2f(11.34) - 242, s2f(11.83) - 242]} c={s2f(11.83) - 242} />
      <Me from={242} scale={0.96} top={1010} />
      <Cap from={242} y={918} />
    </Scene>
    <Scene a={373} b={505} name="卡片夹在人和墙之间 / 彩色舞台">
      <Bg id="stage" p={wall} />
      <Progress tick={[0, 60]} latest={s2f(14.6) - 373} />
      <Me from={373} scale={1.08} top={852} />
      <Notice at={s2f(15.3) - 373} press={s2f(16.2) - 373} />
      <Cap from={373} y={1580} />
    </Scene>
    <Scene a={505} b={591} name="大字在身后 / 代码滚动">
      <Bg id="code" p={code} />
      <HookTitle at={s2f(17.6) - 505} y={380} size={400}>build</HookTitle>
      <Me from={505} scale={1.18} top={742} />
      <Cap from={505} y={1580} />
    </Scene>
    <Scene a={591} b={658} name="推近 / 卡片底光">
      <Bg id="glow" p={navy} offset={4} />
      <HookTitle at={s2f(21.1) - 591} y={196} size={330}>有意思</HookTitle>
      <Me from={591} scale={1.46} top={520} push={0.05} />
      <Cap from={591} y={1560} size={104} />
    </Scene>
    <Scene a={658} b={FRAMES} name="三个阶段 / 彩色舞台">
      <Bg id="stage" p={wall} offset={6} />
      <Three at={s2f(22.285) - 658} />
      <Me from={658} scale={1.1} top={830} />
      <Cap from={658} y={1600} size={96} under={chin(830, 1.1)} />
    </Scene>
    <Audio src={staticFile("sample.wav")} />
    {[[153, "pop"], [s2f(10.3), "pop"], [s2f(11.83), "pop"], [s2f(15.3), "pop"], [s2f(16.2), "click"], [s2f(22.96), "pop"]].map(([f, n]) => <Sequence key={f} from={f as number} durationInFrames={30}><Audio src={staticFile(`${n}.wav`)} volume={0.22} /></Sequence>)}
  </AbsoluteFill>
);
