#!/usr/bin/env python3
"""从一段录像做出每条片子要的素材：public/<编号>.webm（抠好的人，透明）、public/<编号>.wav（人声）、src/more/meta.json（头的中线、头顶、下巴在哪里）。

  python3 tools/build.py 录像.mov [编号 ...]      不写编号就全做

tools/clips.json 里写：
  clips    每条用录像的哪几段。frames 是 30 fps 的帧号，含头不含尾；n 是整条的帧数，比 frames 多出来的部分定住最后一帧
  black    录像本身就是黑底（已经抠过、或者在黑幕前拍的）写 true，会反算边上的透明度去掉黑边。普通房间里拍的写 false 或者不写
  drop / body   传给 edge.py 的 --drop、--body，说明见 edge.py。不需要就删掉；body 只在 black 时有用
  relight  脸忽然变暗的地方按前后画面补光。face / shirt 是脸和衣服在画面里的上下范围（像素）。不需要就删掉
要有 ffmpeg、numpy、Pillow；抠人用 macOS 14 以上自带的 Vision。帧都放在 work/，重跑时已经做过的不再做。"""
import json, os, re, shutil, subprocess, sys, numpy as np
from PIL import Image, ImageFilter
from concurrent.futures import ThreadPoolExecutor
here = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.join(here, '..'))
scripts = os.environ.get('UGC_RECUT', os.path.abspath(os.path.join(here, '../../..'))) + '/scripts'   # 把样片复制到别处用时，设 UGC_RECUT=<skill 目录>
if len(sys.argv) < 2: sys.exit(__doc__)
V = os.path.abspath(os.path.join(os.environ.get('PWD', '.'), sys.argv[1])); C = json.load(open('tools/clips.json')); want = sys.argv[2:] or list(C['clips'])
if not os.path.exists(V): sys.exit(f'找不到录像：{V}')
for d in ('work/src', 'work/pp', 'work/orig', 'public'): os.makedirs(d, exist_ok=True)
MP = 'src/more/meta.json'; meta = json.load(open(MP)) if os.path.exists(MP) else {}
jpg, png = (lambda i: f'work/src/{i:05d}.jpg'), (lambda i: f'work/pp/{i:05d}.png')
run = lambda *a: subprocess.run(list(map(str, a)), check=True)

def extract(a, b):
    if all(os.path.exists(jpg(i)) for i in range(a, b)): return
    t = max(0, a // 30 - 2); k = a - t * 30        # 从整秒开始解码，再按帧号取：直接跳到 a / 30 秒会早一帧，口型就对不上了
    run('ffmpeg', '-v', 'error', '-y', '-ss', t, '-i', V, '-vf', f'fps=30,trim=start_frame={k}:end_frame={k + b - a}', '-fps_mode', 'passthrough', '-start_number', a, '-q:v', 2, 'work/src/%05d.jpg')

def matte(a, b):
    if all(os.path.exists(png(i)) for i in range(a, b)): return
    if not os.path.exists('work/matte'): run('swiftc', '-O', f'{scripts}/matte.swift', '-o', 'work/matte')
    n = b - a; at = [a + n * q // 3 for q in range(4)] if n > 45 else [a, b]                          # 三段同时抠，快一倍；抠出来的结果一样
    P = [subprocess.Popen(['work/matte', 'batch', 'work/src', 'work/pp', str(x), str(y - 1)], stdout=subprocess.PIPE, text=True) for x, y in zip(at, at[1:])]; L = [p.communicate()[0] for p in P]
    if any(p.returncode for p in P): sys.exit('抠像出错：\n' + ''.join(L)[-600:])
    for x, l in list(zip(at, L))[1:]:                                                                 # 一段的开头没找到人，就用上一段的最后一帧
        bare = {int(m) for m in re.findall(r'^0*(\d+): (?:no |cannot)', l, re.M)}
        while x in bare: shutil.copy(png(x - 1), png(x)); x += 1

def relight(k, J, x, c):
    """脸暗 12% 以上、持续 10 帧以上的地方补回去。脸一份倍数、衣服一份倍数；背后灯照亮的头发（偏黄）不动。原帧留在 work/orig"""
    for i in J:
        if os.path.exists(f'work/orig/{i:05d}.jpg'): shutil.copy(f'work/orig/{i:05d}.jpg', jpg(i))       # 重跑时从原帧开始，不会补两次
    (f0, f1), (s0, s1) = c['face'], c['shirt']; mid = (f1 + s0) / 2 - 20
    rd = lambda j: np.asarray(Image.open(jpg(J[j])).convert('RGB')).astype(np.float32)
    def face(i): return np.asarray(Image.open(jpg(i)).convert('RGB').crop((x - 120, f0, x + 120, f1)).resize((24, 23), Image.BOX)).astype(float).mean((0, 1))
    def shirt(j): q = rd(j)[s0:s1:6, x - 260:x + 260:6].reshape(-1, 3); q = q[(q[:, 2] / np.maximum(q[:, 0], 1) > .6) & (q.max(1) > 120)]; return np.median(q, 0) if len(q) > 60 else np.full(3, np.nan)
    with ThreadPoolExecutor(8) as ex: F = np.array(list(ex.map(face, J)))
    l = F[:, 0] * .299 + F[:, 1] * .587 + F[:, 2] * .114; bad = np.where(l / np.median(l) < .88)[0]
    for r in (np.split(bad, np.where(np.diff(bad) > 3)[0] + 1) if len(bad) else []):
        if len(r) < 10: continue
        a, b = int(r[0]), int(r[-1]); out = [j for j in [*range(a - 25, a - 5, 4), *range(b + 6, b + 26, 4)] if 0 <= j < len(J)]; ins = list(range(a + 2, b - 1, 3))
        gf = np.clip(np.median(F[out], 0) / np.median(F[ins], 0), 1, 1.5); gs = np.nan_to_num(np.clip(np.nanmedian([shirt(j) for j in out], 0) / np.nanmedian([shirt(j) for j in ins], 0), 1, 1.5), nan=1)
        lo, hi = l[ins].mean(), l[out].mean(); ky = None
        for j in range(max(0, a - 4), min(len(J), b + 5)):
            w = float(np.clip((hi - l[j]) / (hi - lo), 0, 1))
            if w < .08: continue
            im = rd(j); ky = np.clip((np.arange(len(im)) - mid) / 90, 0, 1)[:, None, None] if ky is None else ky
            br = np.clip((im[..., 2] / np.maximum(im[..., 0], 1) - .40) / .16, 0, 1); m = np.asarray(Image.fromarray((br * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9)), np.float32)[..., None] / 255
            m = m * (1 - ky) + ky; new = im * (1 + ((gf * (1 - ky) + gs * ky) - 1) * m * w); new = np.where(new > 225, 225 + 30 * (1 - np.exp(-(new - 225) / 30)), new)
            o = f'work/orig/{J[j]:05d}.jpg'
            if not os.path.exists(o): shutil.copy(jpg(J[j]), o)
            Image.fromarray(np.clip(new, 0, 255).astype(np.uint8)).save(jpg(J[j]), quality=96, subsampling=0)
        print(k, '补光', a, b, '脸', gf.round(2), '衣服', gs.round(2), flush=True)

def measure(i):
    """头顶、头的中线、人占的面积。只在画面中间那一半找头"""
    a = Image.open(png(i)).getchannel('A'); w, h = a.width // 4, a.height // 4; a = np.asarray(a.resize((w, h))) > 128; x0, x1 = int(w * .25), int(w * .74)
    t = np.where(a[:, x0:x1].sum(1) > 6)[0][0]; xs = np.where(a[t + 10:t + 45, x0:x1].any(0))[0]; return t * 4, (x0 + (xs[0] + xs[-1]) / 2) * 4, a.sum()

def chin(J):
    """下巴在素材的第几行：看 24 帧，取张嘴时偏低的那个数。没有 macOS 的识别就不量"""
    sys.path.insert(0, scripts); import look
    if not look.tool(): return None
    h = Image.open(jpg(J[0])).height; F = [v['face'][4] * h for v in look.see([jpg(i) for i in J[::max(1, len(J) // 24)]], 'face').values() if v['face']]
    return int(np.percentile(F, 80)) if len(F) > 3 else None

for k in want:
    c = C['clips'][k]; J = [i for a, b in c['frames'] for i in range(a, b)]
    for a, b in c['frames']: extract(a, b); matte(a, b)
    with ThreadPoolExecutor(8) as ex: M = np.array(list(ex.map(measure, J)))
    ar = M[:, 2]; jump = [(i, round(float(ar[i] / ar[i - 1] - 1), 2)) for i in range(1, len(ar)) if abs(ar[i] / ar[i - 1] - 1) > .1]
    meta[k] = {'id': k, 'frames': c['frames'], 'n': c['n'], 'headX': int(np.median(M[:, 1])), 'headTop': int(np.median(M[:, 0]))}
    if q := chin(J): meta[k]['chin'] = q
    if C.get('relight'): relight(k, J, meta[k]['headX'], C['relight'])
    run('python3', f'{scripts}/edge.py', 'work/src', 'work/pp', ','.join(f'{a}:{b}' for a, b in c['frames']), f'public/{k}.webm', '--hold', c['n'] - len(J), *([] if C.get('black') else ['--plain']), *[x for o in ('drop', 'body') if C.get(o) and (o == 'drop' or C.get('black')) for x in ('--' + o, C[o])])
    f = ';'.join(f'[0:a]atrim={a / 30:.4f}:{b / 30:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st={(b - a) / 30 - 0.006:.4f}:d=0.006[a{i}]' for i, (a, b) in enumerate(c['frames']))
    f += ';' + ''.join(f'[a{i}]' for i in range(len(c['frames']))) + f"concat=n={len(c['frames'])}:v=0:a=1,loudnorm=I=-15:TP=-1.5:LRA=7[o]"
    run('ffmpeg', '-v', 'error', '-y', '-i', V, '-filter_complex', f, '-map', '[o]', '-ar', 48000, f'public/{k}.wav')
    json.dump(meta, open(MP, 'w'), indent=1); print(k, meta[k], '人的大小突然变的帧（挑出来看一眼）', jump[:12], flush=True)
