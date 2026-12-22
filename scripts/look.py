#!/usr/bin/env python3
"""查一条成片：字有没有压到脸、出画、碰在一起。报第几秒、哪句话，再把有问题的画面拼成一张图。
只看成片，不管是用什么软件剪的。要 macOS（用系统自带的识别），第一次会先编译一下。

  python3 look.py 成片.mp4 [--out 问题.jpg] [--lang zh-Hans,en-US] [--fps 4]

日语加 --lang ja-JP,en-US。压在头后面的大字不算，正在飞进来飞出去的字不算。
它看不出好不好看，也会有看错的时候：报出来的地方打开图看一眼再改。没有报的，也还是要自己看一遍。"""
import argparse, os, shutil, subprocess, sys, tempfile, numpy as np
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent

def tool():
    """编译好的 look，放在 ~/.cache/ugc-recut"""
    b, s = Path.home() / '.cache/ugc-recut/look', HERE / 'look.swift'
    if sys.platform != 'darwin' or not shutil.which('swiftc'): return None
    if not b.exists() or b.stat().st_mtime < s.stat().st_mtime: b.parent.mkdir(parents=True, exist_ok=True); subprocess.run(['swiftc', '-O', str(s), '-o', str(b)], check=True)
    return str(b)

def see(files, mode='all', lang='zh-Hans,en-US'):
    """{图名: {'face': (左, 右, 眉毛, 嘴下沿, 下巴) 或 None, 'text': [(左, 上, 右, 下, 字, 脸前面这几个字的上沿)]}}，都是占画面的比例"""
    b = tool(); files = [str(f) for f in files]; out = {os.path.basename(f): {'face': None, 'text': []} for f in files}
    with ThreadPoolExecutor(4) as ex: R = ex.map(lambda q: subprocess.run([b, mode, lang, *files[q::4]], capture_output=True, text=True).stdout if files[q::4] else '', range(4))
    for l in ''.join(R).splitlines():
        p = l.split(' ', 7)
        if len(p) < 7: continue
        if p[1] == 'FACE': out[p[0]]['face'] = tuple(map(float, p[2:7]))
        elif p[1] == 'TEXT': out[p[0]]['text'].append((*map(float, p[2:6]), p[7], float(p[6])))
    return out

def sharp(im, t):
    """这几个字清不清楚（虚掉的背景大字、正在糊着进来的字不算），再看左右两边有没有笔画真的碰到画面边"""
    h, w = im.shape; q = im[max(0, int(t[1] * h)):int(t[3] * h) + 1, max(0, int(t[0] * w)):int(t[2] * w) + 1]
    if min(q.shape) < 8: return False, False
    span = np.percentile(q, 98) - np.percentile(q, 2); edge = q[:, :3] if t[0] < .012 else q[:, -3:]
    return np.percentile(np.abs(np.diff(q, axis=1)), 99) > .16 * span, np.ptp(edge.mean(1)) > .45 * span

def problems(seen, fps, folder):
    """[(种类, 开始秒, 结束秒, [字], 最严重的那张图)]"""
    N = sorted(seen); hits = []                                                    # (第几张, 种类, 字, 多严重)
    still = lambda i, t: any(0 <= j < len(N) and any(u[4] == t[4] and max(abs(u[k] - t[k]) for k in range(4)) < .006 for u in seen[N[j]]['text']) for j in (i - 1, i + 1))
    for i, n in enumerate(N):
        f, T = seen[n]['face'], [t for t in seen[n]['text'] if t[3] - t[1] > .018]
        if not T: continue
        im = np.asarray(Image.open(os.path.join(folder, n)).convert('L'), float); S = {t: sharp(im, t) for t in T}; T = [t for t in T if S[t][0]]
        for a, t in enumerate(T):
            x0, y0, x1, y1, s, top = t; h = y1 - y0
            if f and f[1] - f[0] > .12 and h > .022:
                l, r, brow, lip, chin = f; m = (r - l) * .14; wide = min(x1, r - m) - max(x0, l + m)
                if wide > .03 and (y0 + y1) / 2 > brow and top < chin:
                    deep = (chin - top) / max(.004, chin - lip)                   # 0 = 刚碰到下巴，1 = 到嘴唇。弯着的字量不准，放宽一点
                    if deep > (1 if top - y0 > .012 else .6): hits.append((i, '压到脸', s, deep))
            if h > .03 and (x0 < .012 or x1 > .988) and S[t][1] and still(i, t): hits.append((i, '碰到画面边，或者出画了', s, 1))
            for u in T[a + 1:]:
                k = min(h, u[3] - u[1])
                if k > .018 and min(x1, u[2]) - max(x0, u[0]) > .03 and min(y1, u[3]) - max(y0, u[1]) > .3 * k and still(i, t) and still(i, u): hits.append((i, '两行字碰在一起', f'{s} / {u[4]}', 1))
    G = []
    for kind in dict.fromkeys(h[1] for h in hits):
        for i, _, s, d in [h for h in hits if h[1] == kind]:
            if G and G[-1][0] == kind and i - G[-1][2] <= max(2, fps * .6): g = G[-1]; g[2] = i; g[3] += [s] if s not in g[3] else []; g[4] = max(g[4], (d, i))
            else: G.append([kind, i, i, [s], (d, i)])
    return sorted(((k + ('（到嘴了）' if d[0] > .95 else '（下巴）') if k == '压到脸' else k), a / fps, (b + 1) / fps, S, N[d[1]]) for k, a, b, S, d in G if b > a or d[0] > .7), N

if __name__ == '__main__':
    A = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); A.add_argument('film'); A.add_argument('--out'); A.add_argument('--lang', default='zh-Hans,en-US'); A.add_argument('--fps', type=float, default=4); A = A.parse_args()
    if not tool(): sys.exit('这一步要 macOS 和苹果的命令行开发工具（xcode-select --install）。别的系统请看每秒一帧的拼图，自己对一遍')
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', A.film, '-vf', f'fps={A.fps},scale=720:-2', '-q:v', '3', f'{d}/%05d.jpg'], check=True)
        P, N = problems(see(sorted(Path(d).glob('*.jpg')), lang=A.lang), A.fps, d); P.sort(key=lambda p: p[1])
        print(f'{os.path.basename(A.film)}：查了 {len(N)} 帧，', f'{len(P)} 处要看' if P else '没有查到问题', sep='')
        for k, a, b, S, n in P: print(f'  {a:5.1f}–{b:.1f} 秒  {k}：' + '、'.join(f'「{s}」' for s in S[:5]) + (' 等' if len(S) > 5 else ''))
        if P:
            I = [Image.open(f'{d}/{p[4]}').convert('RGB') for p in P[:24]]; w = 320; h = max(i.height * w // i.width for i in I); c = min(8, len(I)); o = Image.new('RGB', (c * (w + 8) - 8, -(-len(I) // c) * (h + 8) - 8), 'white')
            for k, i in enumerate(I): o.paste(i.resize((w, i.height * w // i.width)), (k % c * (w + 8), k // c * (h + 8)))
            q = A.out or os.path.splitext(A.film)[0] + '-问题.jpg'; o.save(q, quality=88); print('  图：', q, sep='')
