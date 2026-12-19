// 样片里的界面。名字和公司都是编的。
import React from "react";
import { useCurrentFrame } from "remotion";
import { ease, pop } from "./kit/kit";
export const BLUE = "#3D6BFF", INK = "#15171C", SUB = "#7A808C", LINE = "#E8EAEE";
const font = "'Inter Variable', Inter, 'PingFang SC', sans-serif";
const Box: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => <div style={{ position: "absolute", fontFamily: font, color: INK, boxSizing: "border-box", ...style }}>{children}</div>;
export const Panel: React.FC<{ x: number; y: number; w: number; h: number; at?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, at = -99, style, children }) => {
  const k = pop(useCurrentFrame(), at); return k === 0 ? null : <Box style={{ left: x, top: y, width: w, height: h, background: "#fff", borderRadius: 34, boxShadow: "0 24px 60px rgba(10,16,34,.16), 0 0 0 1.5px rgba(10,16,34,.06)", transform: `scale(${k})`, overflow: "hidden", ...style }}>{children}</Box>;
};
const Avatar: React.FC<{ t: string; c: string; s?: number }> = ({ t, c, s = 72 }) => <div style={{ width: s, height: s, borderRadius: s, background: c, color: "#fff", display: "grid", placeItems: "center", fontSize: s * 0.44, fontWeight: 700, flex: "none" }}>{t}</div>;

/** 客户表：新的一行从最上面挤进来 */
export const LeadTable: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame(), k = ease(f, at, at + 7);
  const rows = [["林", "林可", "禾木设计", "#8D97A8", "聊过两次"], ["周", "周远", "青禾餐饮", "#A49A8C", "等报价"], ["许", "许宁", "南岸健身", "#8FA396", "已成交"]];
  const row = (a: string[], i: number, y: number, o = 1, hot = false) => <div key={a[1]} style={{ position: "absolute", left: 0, right: 0, top: y, height: 128, display: "flex", alignItems: "center", gap: 26, padding: "0 40px", borderTop: `2px solid ${LINE}`, background: hot ? "#EEF3FF" : "#fff", opacity: o }}><Avatar t={a[0]} c={a[3]} /><div style={{ flex: 1 }}><div style={{ fontSize: 42, fontWeight: 700 }}>{a[1]}</div><div style={{ fontSize: 32, color: SUB, marginTop: 4 }}>{a[2]}</div></div><div style={{ fontSize: 32, fontWeight: 600, color: hot ? "#fff" : SUB, background: hot ? BLUE : "transparent", borderRadius: 14, padding: hot ? "10px 20px" : 0 }}>{a[4]}</div></div>;
  return <Panel x={80} y={110} w={920} h={640}><div style={{ padding: "34px 40px", fontSize: 46, fontWeight: 800 }}>客户</div>
    {rows.map((a, i) => row(a, i, 124 + i * 128 + k * 128))}{f >= at ? row(["陈", "陈晓", "北辰咖啡", BLUE, "新线索"], 9, 124, k, true) : null}</Panel>;
};

/** 一条线索的资料，一项一项填上 */
export const LeadCard: React.FC<{ at: number; fill: number }> = ({ at, fill }) => {
  const f = useCurrentFrame();
  const L = [["公司", "北辰咖啡，6 家门店"], ["职位", "运营负责人"], ["最近动态", "上个月在新城市开了店"], ["可能需要", "门店排班、会员提醒"]];
  return <Panel x={80} y={110} w={920} h={640} at={at}><div style={{ display: "flex", gap: 28, alignItems: "center", padding: "36px 44px 30px" }}><Avatar t="陈" c={BLUE} s={104} /><div><div style={{ fontSize: 54, fontWeight: 800 }}>陈晓</div><div style={{ fontSize: 32, color: f >= fill ? BLUE : SUB, fontWeight: 600, marginTop: 4 }}>{f >= fill + 15 ? "资料查好了" : f >= fill ? "正在查资料…" : "刚从官网留的联系方式"}</div></div></div>
    {L.map(([a, b], i) => { const s = fill + i * 5, k = ease(f, s, s + 5); return <div key={a} style={{ position: "absolute", left: 44, right: 44, top: 178 + i * 112, height: 112, borderTop: `2px solid ${LINE}`, display: "flex", alignItems: "center", fontSize: 38 }}><div style={{ width: 220, color: SUB, flex: "none" }}>{a}</div>{f < s ? <div style={{ height: 26, width: [430, 260, 500, 400][i], borderRadius: 13, background: "#EEF0F3" }} /> : <div style={{ fontWeight: 650, opacity: 0.35 + 0.65 * k, transform: `translateX(${(1 - k) * 18}px)` }}>{b}</div>}</div>; })}</Panel>;
};

/** 邮件草稿，边说边打字 */
export const Email: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const f = useCurrentFrame(), body = "陈晓你好，\n\n看到北辰咖啡上个月在新城市开了店，恭喜。\n\n门店一多，排班和会员提醒会很花时间。我们给几家连锁店做过类似的，发你一份例子？", n = Math.max(0, Math.round(((f - from) / (to - from)) * body.length)), T = body.slice(0, n);
  const line = (a: string, b: string) => <div style={{ display: "flex", fontSize: 38, padding: "26px 0", borderBottom: `2px solid ${LINE}` }}><div style={{ width: 150, color: SUB }}>{a}</div><div style={{ fontWeight: 650 }}>{b}</div></div>;
  return <Box style={{ left: 76, top: 150, width: 928 }}><div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}><div style={{ fontSize: 60, fontWeight: 800 }}>第一封邮件</div><div style={{ fontSize: 32, fontWeight: 700, color: BLUE, background: "#EAF0FF", padding: "12px 22px", borderRadius: 14 }}>草稿</div></div>{line("收件人", "陈晓")}{line("主题", "门店排班的一个例子")}<div style={{ fontSize: 46, lineHeight: 1.55, marginTop: 34, whiteSpace: "pre-wrap" }}>{T}<span style={{ display: "inline-block", width: 5, height: 50, background: BLUE, verticalAlign: "-9px", marginLeft: 4 }} /></div></Box>;
};

/** 会议 → 纪要 → CRM，光沿着线跑 */
export const Flow: React.FC<{ a: number; run1: [number, number]; b: number; run2: [number, number]; c: number }> = ({ a, run1, b, run2, c }) => {
  const f = useCurrentFrame(), P = [[290, 350], [790, 350], [540, 720]];
  const path = ["M470 350 C560 350 520 350 610 350", "M790 490 C790 640 900 720 730 720"], len = [140, 330];
  const pulse = (d: string, L: number, [s, e]: [number, number], key: string) => { if (f < s || f > e + 3) return null; const k = (f - s) / (e - s); return <path key={key} d={d} fill="none" stroke="#7FA2FF" strokeWidth={14} strokeLinecap="round" strokeDasharray={`${L * 0.3} ${L * 3}`} strokeDashoffset={L * 0.3 - k * L * 1.15} style={{ filter: "drop-shadow(0 0 16px #3D6BFF)" }} />; };
  const node = (i: number, on: boolean, w: number, h: number, kids: React.ReactNode) => <Box key={i} style={{ left: P[i][0] - w / 2, top: P[i][1] - h / 2, width: w, height: h, borderRadius: 30, background: on ? "#fff" : "#232A30", color: on ? INK : "#8B949E", boxShadow: on ? "0 0 0 5px #3D6BFF, 0 0 60px rgba(61,107,255,.45)" : "0 0 0 2px #38414A", padding: "30px 32px", overflow: "hidden" }}>{kids}</Box>;
  const mm = Math.min(42, 38 + Math.floor(Math.max(0, f - a) / 5)), done = f >= run1[0] - 10;
  return <><svg width={1080} height={1000} style={{ position: "absolute" }}>{path.map((d, i) => <path key={i} d={d} fill="none" stroke="#56606A" strokeWidth={6} />)}{pulse(path[0], len[0], run1, "p1")}{pulse(path[1], len[1], run2, "p2")}</svg>
    {node(0, f >= a, 360, 280, <><div style={{ fontSize: 44, fontWeight: 800 }}>客户会议</div><div style={{ fontSize: 66, fontWeight: 800, marginTop: 26, fontVariantNumeric: "tabular-nums", color: f >= a ? (done ? INK : BLUE) : undefined }}>{mm}:00</div><div style={{ fontSize: 30, marginTop: 8, color: SUB }}>{done ? "已结束" : "进行中"}</div></>)}
    {node(1, f >= b, 360, 280, <><div style={{ fontSize: 44, fontWeight: 800 }}>会议纪要</div>{[0.92, 0.7, 0.84, 0.5].map((w, i) => <div key={i} style={{ height: 18, borderRadius: 9, marginTop: i ? 18 : 32, background: f >= b ? (i === 2 ? "#B9CBFF" : "#D9DDE4") : "#343D46", width: `${w * 100 * (f >= b ? ease(f, b + i * 4, b + i * 4 + 6) : 1)}%` }} />)}</>)}
    {node(2, f >= c, 380, 200, <><div style={{ fontSize: 44, fontWeight: 800 }}>CRM</div><div style={{ fontSize: 34, marginTop: 24, fontWeight: 650, color: f >= c ? BLUE : undefined }}>{f >= c ? "陈晓 · 已更新 ✓" : "陈晓"}</div></>)}</>;
};

/** 夹在人和墙之间的进展卡 */
export const Progress: React.FC<{ tick: [number, number]; latest: number }> = ({ tick, latest }) => {
  const f = useCurrentFrame(), d = Math.min(6, Math.floor(Math.max(0, (f - tick[0]) / (tick[1] - tick[0])) * 7)), days = ["一", "二", "三", "四", "五", "六", "日"];
  const log = [["周一", "打开了报价单", 6], ["周三", "回了邮件：下周再聊", 24], ["今天", "又看了一次报价单", latest]] as const;
  return <Panel x={80} y={210} w={920} h={720} at={0}><div style={{ padding: "38px 44px 0", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><div style={{ fontSize: 50, fontWeight: 800 }}>陈晓的进展</div><div style={{ fontSize: 32, color: SUB }}>每两天看一次</div></div>
    <div style={{ display: "flex", gap: 14, padding: "30px 44px 26px" }}>{days.map((t, i) => { const on = i <= d, chk = on && i % 2 === 0; return <div key={t} style={{ flex: 1, height: 96, borderRadius: 20, display: "grid", placeItems: "center", fontSize: 38, fontWeight: 700, background: chk ? BLUE : "#F1F3F6", color: chk ? "#fff" : on ? INK : "#B3B8C1" }}>{t}</div>; })}</div>
    {log.map(([a, b, s], i) => f >= s ? <div key={a} style={{ display: "flex", alignItems: "center", margin: "0 28px", padding: "0 16px", height: 106, fontSize: 40, borderRadius: 20, background: i === 2 ? "#EAF0FF" : "transparent", transform: `translateY(${(1 - ease(f, s, s + 5)) * 22}px)`, opacity: ease(f, s, s + 4) }}><div style={{ width: 130, color: i === 2 ? BLUE : SUB, fontWeight: 650 }}>{a}</div><div style={{ fontWeight: i === 2 ? 750 : 550 }}>{b}</div></div> : null)}</Panel>;
};

/** 从上面落下来的提醒，按钮会被按一下 */
export const Notice: React.FC<{ at: number; press: number }> = ({ at, press }) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = ease(f, at, at + 6), hit = f >= press && f < press + 4, done = f >= press + 4;
  return <Box style={{ left: 50, top: 170 - (1 - k) * 260, width: 980, height: 190, borderRadius: 44, background: "#fff", boxShadow: "0 30px 80px rgba(4,8,20,.42), 0 0 0 2px rgba(10,16,34,.05)", display: "flex", alignItems: "center", gap: 28, padding: "0 34px" }}><div style={{ width: 104, height: 104, borderRadius: 28, background: BLUE, display: "grid", placeItems: "center", flex: "none" }}><svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" /></svg></div><div style={{ flex: 1 }}><div style={{ fontSize: 44, fontWeight: 800 }}>今天联系陈晓</div><div style={{ fontSize: 33, color: SUB, marginTop: 6 }}>刚又看了一次报价单</div></div><div style={{ fontSize: 38, fontWeight: 750, color: "#fff", background: done ? "#15171C" : BLUE, borderRadius: 24, padding: "24px 34px", transform: `scale(${hit ? 0.92 : 1})` }}>{done ? "已发送" : "发消息"}</div></Box>;
};

/** 三个阶段：三块立在人后面 */
export const Three: React.FC<{ at: number }> = ({ at }) => { const f = useCurrentFrame(); return <>{[1, 2, 3].map((n, i) => { const s = at + i * 10, k = ease(f, s, s + 7); return f < s ? null : <Box key={n} style={{ left: 60 + i * 330, top: 300 - i * 50 + (1 - k) * 160, width: 300, height: 950 + i * 50, borderRadius: 40, opacity: Math.min(1, k * 1.6), background: i === 2 ? BLUE : i ? "#DCE5FF" : "#fff", color: i === 2 ? "#fff" : INK, textAlign: "center", paddingTop: 30, fontSize: 340, fontWeight: 800, letterSpacing: "-0.06em", lineHeight: 1.1 }}>{n}</Box>; })}</>; };
