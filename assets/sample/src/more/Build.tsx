// 一句话边说边搭起来（2026-12-22）：把 warp.tsx 走一遍。话全是原录音里的，字就是字幕，不另外再上一遍字幕。
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { clamp } from "../kit/kit";
import { Cam3, Body, Layer3, Stage3 } from "../kit/type3d";
import { ArcArrow, BlockWipe, Den, Flow, Node, P2, Say, Thread, Warp, Whip } from "../kit/warp";
import { Clip, cutFrame, Film, Me, Scene, useT } from "./parts";

const RED = { face: ["#F42A1E", "#C8100B"] as [string, string], side: "#5A0503" }, PAPER = { face: ["#FFFFFF", "#E6E1DC"] as [string, string], side: "#6E6763" };
const I = { find: "M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13zM15.4 15.4L20 20", meet: "M4 6h16v14H4zM4 10h16M8 3.5v4M16 3.5v4M8.5 14.5h7", note: "M6 3h9l4 4v14H6zM9 11h7M9 14.5h7M9 18h4" };

/** 一个镜头的底子：虚的房间 → 头后面的字 → 人 → 身前的字。人往上提 lift，身体下边融进暗处，下面就空出来放字 */
const Shot: React.FC<{ cam: Cam3[]; lamp: P2; shelf?: boolean; me: { cx?: number; scale: number }; patch?: React.ReactNode; lift?: number; back?: React.ReactNode; front?: React.ReactNode; near?: React.ReactNode }> = ({ cam, lamp, shelf, me, patch, lift = 270, back, front, near }) => <Stage3 cam={cam}>
  <Layer3 z={-760} grow={1.95} sharp><Den lamp={lamp} shelf={shelf} /></Layer3><Layer3 z={-200}>{back}</Layer3>
  <Body><div style={{ position: "absolute", inset: 0, transform: `translateY(${-lift}px)`, filter: "brightness(.92) contrast(1.05) saturate(.94)", WebkitMaskImage: "linear-gradient(180deg,#000 1440px,rgba(0,0,0,.5) 1660px,transparent 1890px)" }}><Me top={0} {...me} />{patch}</div></Body>
  <Layer3 z={40}>{front}</Layer3><Layer3 z={330}>{near}</Layer3></Stage3>;

const One: React.FC = () => { const t = useT(); return <Shot lamp={[800, 560]} me={{ scale: 0.86 }} cam={[{ at: 0, zoom: 1.3, x: 480, y: 1000 }, { at: 3, d: 24, zoom: 1.0, x: 540, y: 960 }, { at: 58, d: 30, zoom: 1.05, y: 1000 }]}
  back={<><Say x={40} y={300} size={112} words={[["其实", -9], ["每个人", 5], ["可以", t(64.906), 14, 22, 3]]} /><Warp at={t(65.2)} pixel={9} ink={RED} path={[[135, 850], [300, 655], [540, 585], [780, 655], [945, 850]]} k={[1.14, 0.98, 1.14]}>高质量</Warp></>}
  front={<><Say x={92} y={1330} size={86} words={[["地跟着的", t(65.779) - 3, 0, 0, -3]]} /><Warp at={t(65.779) + 9} ink={PAPER} path={[[425, 1385], [700, 1350], [985, 1390]]} depth={0.03}>客户线索</Warp><Say x={92} y={1510} size={110} words={[["是", t(66.8)]]} /><Warp at={t(67.094)} pixel={8} ink={RED} path={[[236, 1590], [600, 1550], [970, 1590]]} k={[0.92, 1, 1.12]}>有限的</Warp></>} />; };

const Two: React.FC = () => { const t = useT(); return <Shot lamp={[270, 560]} shelf={false} me={{ cx: 600, scale: 0.9 }} cam={[{ at: 0, zoom: 1.0, y: 960 }, { at: t(68.552) - 5, d: 20, zoom: 1.06, x: 545, y: 930, ry: 5 }]}
  back={<><Say x={50} y={150} size={112} words={[["因为", 2], ["每个人", 6, 4, 10], ["你都", t(67.992), 8, 0]]} /><Say x={50} y={276} size={112} words={[["需要去", t(67.992) + 6]]} /><Warp at={t(68.552)} pixel={10} ink={RED} path={[[75, 730], [430, 700], [970, 635]]} k={[0.55, 0.95, 1.3]}>调研</Warp></>}
  near={<Say x={150} y={1340} size={100} words={[["这个", t(68.752)], ["客户信息", t(69.0), 10, 22, 3]]} />} />; };

/** 一条线从身前进来，绕到头后面，把要做的事一件件串起来 */
const LINE: P2[] = [[-200, 1500], [30, 1240], [170, 900], [330, 700], [540, 610], [750, 700], [910, 900], [990, 1300], [800, 1640], [380, 1720], [-160, 1800]];
const Three: React.FC = () => { const t = useT(), a = t(70.43), b = t(72.577), keys: [number, number][] = [[0, 0.02], [7, 0.23], [a - 2, 0.41], [a + 14, 0.44], [b - 12, 0.48], [b, 0.62], [b + 22, 1]]; return <Shot lamp={[790, 470]} me={{ scale: 0.8 }} cam={[{ at: 0, zoom: 1.3, x: 350, y: 1000 }, { at: 1, d: 22, zoom: 1.0, x: 540, y: 960 }, { at: b - 10, d: 24, zoom: 1.03, x: 545, y: 990 }]}
  back={<><Thread pts={LINE} keys={keys} part={[0, 0.63]} /><Node at={6} x={170} y={900} d={I.find} /><Node at={a - 1} x={540} y={610} d={I.meet} /><Node at={b - 1} x={910} y={900} d={I.note} />
    <Say x={40} y={120} size={104} words={[["然后", 0], ["跟他准备", 5, 0, 8]]} /><Warp at={a} ink={RED} path={[[290, 430], [540, 380], [790, 430]]} k={[1.08, 0.95, 1.08]} pixel={8}>开会</Warp></>}
  front={<><Thread pts={LINE} keys={keys} part={[0.63, 1]} /><Say x={96} y={1326} size={68} words={[["会议之后", t(71.082)], ["你还需要", t(71.3), 4, 8], ["去写", t(71.609) + 8, 6, 0, 3], ["这个", t(72.356), 8, 8]]} /><Warp at={b} pixel={8} ink={RED} path={[[110, 1580], [400, 1540], [700, 1540], [950, 1590]]} k={[0.92, 0.97, 1.15]}>会议纪要</Warp></>} />; };

const Four: React.FC = () => { const t = useT(); return <Shot lamp={[230, 840]} shelf={false} me={{ scale: 0.82 }} cam={[{ at: 0, zoom: 1.05, y: 900 }, { at: 1, d: 26, zoom: 1.0, y: 960 }, { at: 48, d: 28, zoom: 1.05, y: 1000 }]}
  back={<><Say x={40} y={230} size={108} words={[["可能", 0], ["下次开会之前", 5, 6, 10]]} /><ArcArrow at={3} d={36} from={[170, 700]} to={[910, 700]} rise={250} a="这次" b="下次" size={118} /></>}
  front={<><Say x={92} y={1325} size={92} words={[["你需要去想", t(74.502)], ["跟他", t(75.277), 10, 10, 3]]} /><Warp at={t(75.535)} pixel={9} ink={RED} path={[[110, 1590], [380, 1530], [700, 1530], [970, 1590]]} k={[1.12, 0.94, 1.12]}>聊了些什么</Warp></>} />; };

/** 字块：大字里的颜色一直在流，小字咬在边上，整块甩进来、甩出去 */
const Five: React.FC = () => { const t = useT(); return <Shot lamp={[800, 600]} me={{ scale: 0.86 }} cam={[{ at: 0, zoom: 1.0 }, { at: t(77.302) - 3, d: 22, zoom: 1.05, y: 990 }]}
  back={<><Whip at={0} axis="x"><Say x={76} y={300} size={108} words={[["然后他", -99], ["决定", 6]]} /></Whip><Whip at={t(77.302)} axis="x"><Flow x={56} y={360} size={490}>订阅</Flow></Whip></>}
  front={<><Whip at={t(77.412)} axis="y"><Say x={100} y={1330} size={92} words={[["之后你", -99], ["还需要去", t(77.732)]]} /></Whip><Whip at={t(78.439)} axis="x"><Flow x={104} y={1410} size={188}>follow up</Flow></Whip></>} />; };

const Six: React.FC = () => { const t = useT(); return <Shot lamp={[770, 470]} me={{ cx: 430, scale: 0.88 }} cam={[{ at: 0, zoom: 1.16, x: 600, y: 900 }, { at: 1, d: 30, zoom: 1.0, x: 540, y: 960, ry: -4 }]}
  back={<><Say x={40} y={190} size={108} words={[["然后去做", 1], ["一些", t(79.5)]]} /><Warp at={t(79.792) + 5} ink={PAPER} path={[[60, 610], [430, 500], [860, 540]]} k={[0.92, 1, 1.1]} depth={0.04}>FDE</Warp></>}
  front={<><Say x={650} y={940} size={88} words={[["关注他的", t(80.422), 0, 0, 4]]} /><Warp at={t(80.992)} pixel={8} ink={RED} path={[[110, 1540], [520, 1500], [930, 1250]]} k={[1.24, 1, 0.7]}>动态</Warp></>} near={<Say x={760} y={1440} size={96} words={[["等等", t(81.3), 0, 0, -4]]} />} />; };

/** 录的时候屏幕灭了 23 帧，脸发黄、头发发亮：这几帧上脸和头发各调一次，框是这段录像的，换素材要改 */
const Relit: React.FC<{ a: number; b: number; scale: number }> = ({ a, b, scale }) => { const f = useCurrentFrame(), w = interpolate(f, [a - 1, a, a + 1, a + 3, b - 4, b - 2, b], [0, 0.47, 0.83, 1, 1, 0.65, 0], clamp); if (w <= 0) return null;
  const g = (r: number, gg: number, bb: number) => [r, gg, bb].map((v) => 1 + (v - 1) * w), M = (id: string, k: number[]) => <filter id={id} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={`${k[0]} 0 0 0 0 0 ${k[1]} 0 0 0 0 0 ${k[2]} 0 0 0 0 0 1 0`} /></filter>;
  return <><svg width="0" height="0" style={{ position: "absolute" }}>{M("hairfix", g(0.83, 0.8, 0.72))}{M("facefix", g(1.09, 1.13, 1.22))}</svg>
    <div style={{ position: "absolute", inset: 0, WebkitMaskImage: "linear-gradient(180deg,#000 1440px,transparent 1520px)" }}><div style={{ position: "absolute", inset: 0, filter: "url(#hairfix)" }}><Me top={0} scale={scale} /></div></div>
    <div style={{ position: "absolute", inset: 0, WebkitMaskImage: "radial-gradient(190px 215px at 556px 1432px,#000 72%,transparent 100%)" }}><div style={{ position: "absolute", inset: 0, filter: "url(#facefix)" }}><Me top={0} scale={scale} /></div></div></>; };

const Seven: React.FC = () => { const t = useT(), v = t(84.202), l = t(84.502); return <Shot lamp={[540, 400]} shelf={false} me={{ scale: 0.88 }} patch={<Relit a={t(83.67)} b={t(84.44)} scale={0.88} />} cam={[{ at: 0, zoom: 1.0, y: 960 }, { at: l - 4, d: 10, zoom: 1.07, y: 930 }]}
  back={<><Say x={40} y={270} size={112} words={[["这样子", 2]]} out={v - 4} /><Warp at={t(82.452)} out={v - 4} pixel={8} ink={RED} path={[[110, 720], [330, 610], [540, 580], [750, 610], [970, 720]]} k={[1.05, 1, 1.05]}>一个人他</Warp>
    <Say x={40} y={210} size={128} words={[["非常", v]]} /><Warp at={l} pixel={11} ink={RED} path={[[110, 700], [540, 570], [970, 700]]} k={[1.08, 0.97, 1.08]}>有限</Warp></>}
  front={<><Say x={92} y={1300} size={112} words={[["一周", t(82.892)], ["能够", t(83.2), 6, 10]]} /><Warp at={t(83.532)} ink={PAPER} path={[[115, 1580], [540, 1540], [965, 1580]]} k={[1.04, 0.97, 1.04]} depth={0.03}>跟的客户</Warp></>} />; };

export const Build: React.FC<{ c: Clip }> = ({ c }) => <Film c={c} bg="#0E0908" hits={[[67.532, "click"], [81.812, "click"]]}>
  <Scene a={64.3} b={67.532} name="句子绕着人搭起来"><One /></Scene><Scene a={67.532} b={69.902} name="词从远处冲过来"><Two /></Scene>
  <Scene a={69.902} b={73.512} name="一条线串起来"><Three /></Scene><Scene a={73.512} b={76.522} name="弧线箭头"><Four /></Scene>
  <Scene a={76.522} b={79.242} name="字块甩进来"><Five /></Scene><Scene a={79.242} b={81.812} name="小字大字"><Six /></Scene><Scene a={81.812} name="收尾"><Seven /></Scene>
  <BlockWipe at={cutFrame(c, 67.532)} /><BlockWipe at={cutFrame(c, 81.812)} seed="e" />
</Film>;
