#!/usr/bin/env python3
"""把抠好的人压成透明视频。录像本身是黑底时顺手去掉黑边；录像后面是真实的房间时加 --plain。

黑底上的边缘像素 = 人的颜色 × 透明度。边上 12 像素以内，用里面一点的颜色当「人的颜色」，反算出透明度，
黑边就变成半透明的软边，放在浅色底上也看不到一圈黑。

  python3 edge.py <原帧文件夹> <matte 抠出来的 png 文件夹> <第一帧:最后一帧+1[,再一段]> out.webm [--hold 多定住几帧]
  python3 edge.py <原帧文件夹> <png 文件夹> --still <帧号> out.png <底色>      只出一帧，看边上干不干净
  --drop x0,y0,x1,y1:R,G,B[;再一块]   这一小块里，颜色接近 R,G,B 的东西不是人（身后的纸袋、椅背），去掉
  --body x0,y0,x1,y1[;再一块]   录像已经是黑底时用：这几块里（一般是胸前、举手的那一侧）不是黑的就算人。
                             抠像软件常把挥到胸前的手、手里的东西漏掉，透明视频上就会闪出一个洞
  --plain   录像不是黑底：不反算边上的透明度，只把抠像的边往里收 1 像素。可以和 --drop 一起用，不要和 --body 一起用
需要 numpy、Pillow、ffmpeg。"""
import sys, subprocess, numpy as np
from multiprocessing import Pool
from PIL import Image, ImageFilter

DROP, BODY, PLAIN = [], [], False

def own(im, m):
    """把抠漏的手补回来：框里不是黑的、比轮廓缩进去一点的地方，都算人。轮廓边还是用原来抠的"""
    blur = lambda x, q: np.asarray(Image.fromarray((np.asarray(x) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(q)), np.float32) / 255
    W, H = im.size; h = np.asarray(im.filter(ImageFilter.GaussianBlur(1.5))).max(-1) > 48
    h = h | (blur(blur(h, 9) > .16, 9) > .84); h = np.clip((blur(h, 5) - .80) / .18, 0, 1)      # 填黑指甲，再往里缩约 5 像素
    z = np.zeros((H, W), np.float32)
    for x0, y0, x1, y1 in BODY: z[y0:y1, x0:x1] = 1
    return Image.fromarray(np.maximum(np.asarray(m), h * blur(z, 10) * 255).astype(np.uint8))

def stray(im, m, D):
    """把小框里颜色像 DROP 的那片找出来，连同它的边一起从透明度里扣掉"""
    (x0, y0, x1, y1), (R, G, B) = D; box = (x0, y0, x1, y1)
    blur = lambda x, q: np.asarray(Image.fromarray(np.clip(x * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(q)), np.float32) / 255
    step = lambda x, lo, hi: np.clip((x - lo) / (hi - lo), 0, 1)      # 用模糊加门槛代替方块膨胀，边是圆的，不会咬出方口
    c = np.asarray(im.crop(box).filter(ImageFilter.GaussianBlur(4)), np.float32); r = np.maximum(c[..., 0], 1)
    hit = (np.abs(c[..., 1] / r - G / R) < .075) & (np.abs(c[..., 2] / r - B / R) < .11) & (r > R * .82)
    safe = ((c[..., 2] / r > B / R + .13) & (r > 110)) | ((c[..., 1] / r < G / R - .085) & (r > 135))    # 比它白的（衣服）、比它红的（皮肤）不动
    safe = step(blur((blur(safe.astype(np.float32), 3) > .5).astype(np.float32), 3), .3, .7)
    k = (1 - safe) * step(blur((blur(hit.astype(np.float32), 5) > .45).astype(np.float32), 7), .1, .32)
    a = np.asarray(m, np.float32).copy(); sub = a[y0:y1, x0:x1] * (1 - k)
    body = (blur(np.maximum(sub > 150, safe > .5).astype(np.float32), 9) > .6).astype(np.float32)         # 剩下的细边、碎片比这个窄，一起去掉
    solid = np.maximum(step(blur(body, 9), .12, .42), safe) * 255
    g = np.asarray(solid, np.float32) / 255; e = np.ones_like(g); n = 24; ramp = np.linspace(0, 1, n)
    e[:, :n] *= ramp; e[:, -n:] *= ramp[::-1]; e[:n] *= ramp[:, None]; e[-n:] *= ramp[::-1][:, None]    # 框边上慢慢放开，不留方印
    a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - e) + sub * g * e
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def setup(d, b=None, plain=False):
    global DROP, BODY, PLAIN
    PLAIN = plain
    BODY = [tuple(map(int, q.split(','))) for q in b.split(';')] if b else []
    DROP = [tuple(tuple(map(float if k else int, p.split(','))) for k, p in enumerate(q.split(':'))) for q in d.split(';')] if d else []

def frame(a):
    src, pp, i = a
    im = Image.open(f'{src}/{i:05d}.jpg').convert('RGB'); m = Image.open(f'{pp}/{i:05d}.png').getchannel('A')
    if BODY: m = own(im, m)
    for D in DROP: m = stray(im, m, D)
    if PLAIN: return np.dstack([np.asarray(im), np.asarray(m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8)))])
    W, H = im.size; small = (W // 4, H // 4)
    ms = m.resize(small, Image.BOX); inn = ms.filter(ImageFilter.MinFilter(7)).point(lambda v: 255 if v > 250 else 0)
    rgb = np.asarray(im.resize(small, Image.BOX), np.float32); iw = np.asarray(inn, np.float32) / 255
    pre = Image.fromarray((rgb * iw[..., None]).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)); w = np.asarray(inn.filter(ImageFilter.GaussianBlur(3)), np.float32) / 255
    F = np.asarray(pre, np.float32) / np.maximum(w, 0.04)[..., None]
    F = np.asarray(Image.fromarray(np.clip(F, 0, 255).astype(np.uint8)).resize((W, H), Image.BILINEAR), np.float32)
    core = np.asarray(inn.resize((W, H), Image.BILINEAR).filter(ImageFilter.GaussianBlur(2)), np.float32) / 255
    p = np.asarray(im, np.float32); A = np.asarray(m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8)), np.float32) / 255
    lum = lambda x: x[..., 0] * .299 + x[..., 1] * .587 + x[..., 2] * .114; r = np.clip(lum(p) / np.maximum(lum(F), 12) / 0.72, 0, 1)
    r = r * r * (3 - 2 * r)                       # 中间过渡收紧一点
    soft = core + (1 - core) * r; alpha = A * soft  # 里面不动，只改边上
    col = np.where((soft < 0.98)[..., None], np.clip(p / np.maximum(soft, 0.4)[..., None], 0, 255) * soft[..., None] + F * (1 - soft[..., None]), p)
    return np.dstack([np.clip(col, 0, 255), alpha * 255]).astype(np.uint8)

if __name__ == '__main__':
    v = sys.argv[1:]; d, b = [v[v.index(k) + 1] if k in v else None for k in ('--drop', '--body')]; plain = '--plain' in v; setup(d, b, plain)
    if '--still' in v:
        src, pp, i, out, bg = v[0], v[1], int(v[3]), v[4], v[5]
        a = Image.fromarray(frame((src, pp, i))); b = Image.new('RGBA', a.size, bg); b.alpha_composite(a); b.convert('RGB').save(out); sys.exit()
    src, pp, out = v[0], v[1], v[3]; R = [tuple(map(int, r.split(':'))) for r in v[2].split(',')]; s = R[0][0]; hold = int(v[v.index('--hold') + 1]) if '--hold' in v else 0
    W, H = Image.open(f'{src}/{s:05d}.jpg').size
    ff = subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgba -s {W}x{H} -r 30 -i - -vf format=yuva420p -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 20 -deadline good -cpu-used 5 -row-mt 1 -threads 4 -auto-alt-ref 0 -color_range tv -colorspace bt709'.split() + [out], stdin=subprocess.PIPE)
    with Pool(5, setup, (d, b, plain)) as pool:
        for a in pool.imap(frame, [(src, pp, i) for p, q in R for i in range(p, q)], chunksize=4): ff.stdin.write(a.tobytes())
        for _ in range(hold): ff.stdin.write(a.tobytes())
    ff.stdin.close(); sys.exit(ff.wait())
