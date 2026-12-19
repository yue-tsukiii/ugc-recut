import React from "react";
import { Composition, registerRoot } from "remotion";
import "@fontsource-variable/inter"; import "@fontsource-variable/geist-mono";
import { Film, FRAMES } from "./Film";
import { A1 } from "./more/A1"; import { A2 } from "./more/A2"; import { A3 } from "./more/A3"; import { A4 } from "./more/A4"; import { A5 } from "./more/A5";
import meta from "./more/meta.json";
import type { Clip } from "./more/parts";
const M = meta as unknown as Record<string, Clip>, C = { a1: ["#6BE36B", "#0C1410"], a2: ["#FFD93D", "#141414"], a3: ["#7CF46A", "#0C1410"], a4: ["#F2B82E", "#17130A"], a5: ["#2445C4", "#FFFFFF"] } as Record<string, string[]>;
const F = { a1: A1, a2: A2, a3: A3, a4: A4, a5: A5 } as Record<string, React.FC<{ c: Clip }>>;
registerRoot(() => <><Composition id="sample" component={Film} durationInFrames={FRAMES} fps={30} width={1080} height={1920} />
  {Object.keys(F).map(k => { const c = { ...M[k], accent: C[k][0], keyInk: C[k][1] }, X = F[k], W: React.FC = () => <X c={c} />; return <Composition key={k} id={k} component={W} durationInFrames={c.n} fps={30} width={1080} height={1920} />; })}</>);
