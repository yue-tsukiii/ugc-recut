// 新动效样片（2026-12-22）：同一段录音里走一遍 moves.tsx 的四组零件。
// 字和飘带放在有远近的空间里走镜头 → 编号压头后 → 头伸出框 → 立体卡片
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Bg, Captions, pal, pop } from "../kit/kit";
import { Box, Deck3D, FlashCut, KeyWord, NumberBehind, Orbit, PersonWindow, PushUp, Room, Scrim, SelectBox, Swap, Sweep } from "../kit/moves";
import { P3, PathText, place, Plane, Ribbon, Shot, Space, Word3 } from "../kit/space";
import { B, Clip, cutFrame, Film, FONT, Me, Mouse, Scene, Tick, useNow, useT } from "./parts";
import { CUES } from "./cues";

const deep = pal("curtaindeep"), canvas = pal("canvas"), curtain = pal("curtain");
const BLUE = "#3457D5", YEL = "#FAF738", INK = "#14161C";
const Until: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => useCurrentFrame() < f ? <>{children}</> : null;

const Wall: React.FC = () => <Plane z={-520} grow={1.7}><Bg id="curtain" p={deep} /></Plane>;
/** 从右下角近处进来，擦过身前，从左边绕到头后面 */
const HUG: P3[] = [[1260, 1930, 460], [800, 1815, 330], [330, 1670, 190], [30, 1440, 20], [-20, 1140, -170], [200, 890, -360], [640, 790, -480]];
/** 反过来：从左下角进来，往右上绕到头后面 */
const LIFT: P3[] = [[-180, 1925, 480], [290, 1820, 340], [750, 1670, 190], [1050, 1430, 20], [1100, 1120, -180], [870, 890, -380], [430, 790, -500]];
const lay = (s: Shot, P: P3[]) => P.map((p) => place(s, p));

const Open: React.FC = () => { const t = useT(), b = t(142.894), c = t(143.894), k = t(144.889);
  const A: Shot = { at: 1, x: 540, y: 950, zoom: 1.03, d: 9 }, H: Shot = { at: b - 6, x: 540, y: 1080, zoom: 1.3, d: 13 }, C: Shot = { at: c - 5, x: 552, y: 1120, zoom: 1.24, r: -1.5, d: 13 }, W: Shot = { at: k - 6, x: 540, y: 945, zoom: 0.98, d: 11 };
  const intro = { path: lay(A, [[380, 1240, -230], [170, 1040, -90], [40, 1230, 60], [170, 1560, 300], [640, 1760, 480], [1240, 1800, 640]] as P3[]), at: 9, d: 20, out: b - 5, w: 34, open: true };
  const arc = { path: lay(H, [[830, 560, -160], [1000, 860, -30], [1010, 1240, 120], [830, 1610, 260]] as P3[]), at: b + 3, d: 16, out: c - 6, w: 30, tips: true }, hug = { path: lay(C, HUG), at: c - 3, d: 18, out: k + 2, w: 30 };
  return <Space cam={[{ at: 0, x: 540, y: 1060, zoom: 1.5 }, A, H, C, W]}>
    <Wall /><Plane z={-260}><KeyWord at={k} y={460} size={204} tall={2.15} letters={2}>脱缰的野马</KeyWord></Plane>
    {[intro, arc, hug].map((r, i) => <Ribbon key={i} {...r} part="back" />)}
    <Until f={k}><Plane z={-70}><Orbit mode="halo" at={b} cy={1290} r={372} size={84} words={[["就是", b], ["你放着 ", t(143.1)], ["AI ", t(143.504)], ["去跑", t(143.7)]]} /></Plane></Until>
    <Plane><Me top={985} scale={0.9} /><Scrim from={1500} k={0.8} /></Plane>
    {[intro, arc, hug].map((r, i) => <Ribbon key={i} {...r} part="front" />)}
    <Word3 at={t(141.594)} shot={A} p={[84, 250, 60]} size={96} out={b + 4}>因为我们</Word3><Word3 at={t(142.094)} shot={A} p={[84, 366, 380]} size={196} out={b + 4}>跑着跑着</Word3><Word3 at={t(142.574)} shot={A} p={[330, 590, 800]} size={330} out={b + 4}>发现</Word3>
    <PathText rev at={c - 1} out={k - 2} path={hug.path} size={66} words={[["它可能", c], ["完全", t(144.2)], ["就是一个", t(144.449)]]} />
  </Space>; };

/** 编号在头后面，飘带从身前绕过去，那句话骑在飘带上 */
const Num1: React.FC = () => { const t = useT(), S: Shot = { at: 1, x: 540, y: 1105, zoom: 1.2, d: 9 }, r = { path: lay(S, HUG), at: 2, d: 17, w: 30 };
  return <Space cam={[{ at: 0, x: 520, y: 1180, zoom: 1.5 }, S]}><Wall /><Plane z={-280}><NumberBehind at={t(145.681) + 2} y={440} size={860}>#1</NumberBehind></Plane><Ribbon {...r} part="back" /><Plane><Me top={985} scale={0.9} /><Scrim from={1500} k={0.8} /></Plane><Ribbon {...r} part="front" />
    <PathText rev at={3} path={r.path} size={86} words={[["甚至", 0], ["如果", t(146.1)], ["某一天", t(146.411), true]]} /></Space>; };
const Num2: React.FC = () => { const t = useT(), s = t(150.681), m = t(151.331), S: Shot = { at: 1, x: 540, y: 1105, zoom: 1.2, d: 9 }, r = { path: lay(S, LIFT), at: 2, d: 17, w: 30 };
  return <Space cam={[{ at: 0, x: 560, y: 1180, zoom: 1.5 }, S]}><Wall /><Plane z={-280}><NumberBehind at={s + 2} y={460} size={800}>#2</NumberBehind></Plane><Ribbon {...r} part="back" /><Plane><Me top={985} scale={0.9} /><Scrim from={1500} k={0.8} /></Plane><Ribbon {...r} part="front" />
    <PathText at={s + 3} out={m - 4} path={r.path} cx={500} slide={-0.4} size={98} words={[["或者", s], ["承诺了", t(151.021), true]]} />
    <PathText at={m - 1} path={r.path} cx={610} slide={-0.4} size={63} words={[["一个", m], ["你不想", t(151.6)], ["承诺的事情", t(151.961), true]]} /></Space>; };

const Row: React.FC<{ t: string; r: React.ReactNode; last?: boolean }> = ({ t, r, last }) => <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 130, padding: "0 46px", borderBottom: last ? undefined : "2px solid #E9EBF0", fontSize: 52, fontWeight: 650, color: INK }}><span>{t}</span>{r}</div>;
const Window: React.FC = () => { const t = useT(), now = useNow(), f = useCurrentFrame(), sw = t(148.531), sent = t(150.162);
  const card: Box = { x: 135, y: 470, w: 810, h: 490 }, H1 = (s: string) => <div style={{ fontFamily: FONT, fontSize: 88, fontWeight: 800, letterSpacing: "-0.04em", textAlign: "center", color: INK, lineHeight: "130px" }}>{s}</div>;
  return <><Bg id="biggrid" p={canvas} /><Swap items={[H1("没有你的授权"), H1("直接发给客户")]} at={[0, sw]} axis="y" dist={130} b={{ x: 60, y: 310, w: 960, h: 130 }} />
    <SelectBox b={card} color={BLUE}><Swap axis="x" dist={card.w} at={[0, sw]} b={{ x: 0, y: 0, w: card.w, h: card.h }} items={[
      <div style={{ background: "#fff", height: "100%", fontFamily: FONT, paddingTop: 48 }}><Row t="查客户资料" r={<Tick c={BLUE} s={56} />} /><Row t="写邮件草稿" r={<Tick c={BLUE} s={56} />} /><Row t="发出去" last r={<Sweep at={t(147.936)} color={YEL}>没问过你</Sweep>} /></div>,
      <div style={{ background: "#fff", height: "100%", fontFamily: FONT, padding: "44px 46px", fontSize: 50, lineHeight: 1.5, color: INK, fontWeight: 550 }}><div style={{ color: "#7A808C", fontSize: 42 }}>收件人：你的客户</div><div style={{ height: 2, background: "#E9EBF0", margin: "18px 0 24px" }} />价格的事好说，<br /><Sweep at={t(149.324)} frames={6} color={BLUE} ink="#fff">可以再给您打五折</Sweep></div>]} />
      {f >= sent ? <B s={{ right: 40, bottom: 36, background: INK, color: "#fff", borderRadius: 20, padding: "16px 34px 20px", fontSize: 48, fontWeight: 750, transform: `scale(${pop(f, sent)})` }}>已发送</B> : null}</SelectBox>
    <Mouse x0={880} y0={980} x1={820} y1={870} at={sent} />
    <Captions cues={CUES.a4} end={1e9} from={now} y={1050} size={78} look="ink" color={INK} />
    <PersonWindow b={{ x: 109, y: 1347, w: 862, h: 600 }} room={<Room />} handles={BLUE} grow={0}><Me top={1140} scale={1.0} /></PersonWindow></>; };

const Glass: React.FC<{ n: string; t: string; children: React.ReactNode }> = ({ n, t, children }) => <div style={{ width: "100%", height: "100%", boxSizing: "border-box", borderRadius: 52, border: "4px solid rgba(255,255,255,.55)", background: "linear-gradient(160deg,rgba(255,255,255,.26),rgba(255,255,255,.06))", boxShadow: "0 40px 90px rgba(0,0,20,.45)", fontFamily: FONT, color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 46, position: "relative" }}>
  <div style={{ position: "absolute", left: 34, top: 34, width: 88, height: 88, borderRadius: 24, background: "#fff", color: "#1B2A78", display: "grid", placeItems: "center", fontSize: 58, fontWeight: 800 }}>{n}</div>{children}<div style={{ fontSize: 84, fontWeight: 800, letterSpacing: "-0.03em" }}>{t}</div></div>;
const Ico: React.FC<{ d: string }> = ({ d }) => <svg width="250" height="250" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
const Deck: React.FC = () => { const t = useT(), now = useNow();
  return <PushUp at={0} dist={1920} a={<Num2 />} b={<><Bg id="curtain" p={curtain} /><Deck3D y={440} w={620} h={760} at={[0, t(153.31), t(154.2)]} items={[<Glass n="1" t="乱发邮件"><Ico d="M3 6h18v12H3zM3 7l9 7 9-7" /></Glass>, <Glass n="2" t="乱许承诺"><Ico d="M6 3h9l4 4v14H6zM9 12h7M9 16h5" /></Glass>, <Glass n="!" t="非常可怕"><Ico d="M12 3l10 18H2zM12 10v5M12 18v.2" /></Glass>]} /><Captions cues={CUES.a4} end={1e9} from={now} y={1370} size={88} look="shadow" /></>} />; };

export const Moves: React.FC<{ c: Clip }> = ({ c }) => <Film c={c} bg="#090E21" hits={[[144.889, "pop"], [150.162, "click"]]}>
  <Scene a={141.594} b={145.681} name="字放在空间里"><Open /></Scene>
  <Scene a={145.681} b={146.961} name="编号半透明 + 环绕"><Num1 /></Scene>
  <Scene a={146.961} b={150.681} name="头伸出框"><Window /></Scene>
  <Scene a={150.681} b={152.641} name="编号半透明 + 环绕 2"><Num2 /></Scene>
  <Scene a={152.641} name="立体卡片"><Deck /></Scene>
  <FlashCut at={cutFrame(c, 145.681)} kind="white" /><FlashCut at={cutFrame(c, 150.681)} kind="white" />
</Film>;
