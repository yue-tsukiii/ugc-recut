import { loadFat } from "./kit/kit";
import React from "react";
import { Composition, registerRoot } from "remotion";
import "@fontsource-variable/inter"; import "@fontsource-variable/geist-mono";
import { Film, FRAMES } from "./Film";
import { A1 } from "./more/A1"; import { A2 } from "./more/A2"; import { A3 } from "./more/A3"; import { A4 } from "./more/A4"; import { A5 } from "./more/A5"; import { Moves } from "./more/Moves"; import { Bar, Lists, LISTS_LEN } from "./more/Lists"; import { Scenes, SCENES_LEN } from "./more/Scenes";
import { Build } from "./more/Build"; import { Explain, EXPLAIN } from "./more/Explain"; import { Mood, MOOD } from "./more/Mood"; import { Tutorial, TUTORIAL } from "./more/Tutorial"; import "@fontsource-variable/newsreader/wght-italic.css";
import meta from "./more/meta.json";
import type { Clip } from "./more/parts";
const M = meta as unknown as Record<string, Clip>, C = { a1: ["#6BE36B", "#0C1410"], a2: ["#FFD93D", "#141414"], a3: ["#7CF46A", "#0C1410"], a4: ["#F2B82E", "#17130A"], a5: ["#2445C4", "#FFFFFF"] } as Record<string, string[]>;
const F = { a1: A1, a2: A2, a3: A3, a4: A4, a5: A5 } as Record<string, React.FC<{ c: Clip }>>;
const MC = { ...M.a4, accent: "#FAF738", keyInk: "#14161C" }, MW: React.FC = () => <Moves c={MC} />;
loadFat();
const BC = { ...M.a2, accent: "#F42A1E", keyInk: "#fff" }, BW: React.FC = () => <Build c={BC} />;
const EC = { ...M.a3, accent: "#2FE36B", keyInk: "#0A160E" }, EW: React.FC = () => <Explain c={EC} />, OC = { ...M.a5, accent: "#FFC21A", keyInk: "#17130A" }, OW: React.FC = () => <Mood c={OC} />, TC = { ...M.a5, accent: "#D2F53C", keyInk: "#101215" }, TW: React.FC = () => <Tutorial c={TC} />;
registerRoot(() => <><Composition id="explain" component={EW} durationInFrames={EXPLAIN(EC)[1]} fps={30} width={1080} height={1920} /><Composition id="mood" component={OW} durationInFrames={MOOD(OC)} fps={30} width={1080} height={1920} /><Composition id="tutorial" component={TW} durationInFrames={TUTORIAL(TC)[1]} fps={30} width={1080} height={1920} /><Composition id="build" component={BW} durationInFrames={BC.n} fps={30} width={1080} height={1920} /><Composition id="scenes" component={Scenes} durationInFrames={SCENES_LEN} fps={30} width={1080} height={1920} /><Composition id="bar" component={Bar} durationInFrames={40} fps={30} width={1080} height={1920} /><Composition id="lists" component={Lists} durationInFrames={LISTS_LEN} fps={30} width={1080} height={1920} /><Composition id="moves" component={MW} durationInFrames={MC.n} fps={30} width={1080} height={1920} /><Composition id="sample" component={Film} durationInFrames={FRAMES} fps={30} width={1080} height={1920} />
  {Object.keys(F).map(k => { const c = { ...M[k], accent: C[k][0], keyInk: C[k][1] }, X = F[k], W: React.FC = () => <X c={c} />; return <Composition key={k} id={k} component={W} durationInFrames={c.n} fps={30} width={1080} height={1920} />; })}</>);
