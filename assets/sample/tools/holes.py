#!/usr/bin/env python3
"""录像本身是黑底时用：body 那几块里不是黑的就是人，数一数抠像漏掉了多少帧（手挥过胸前时最容易漏）。
用法 python3 tools/holes.py [编号 ...]。先跑过 build.py"""
import json, os, sys, numpy as np
from PIL import Image, ImageFilter
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); C = json.load(open('tools/clips.json'))
B = [tuple(int(v) // 4 for v in q.split(',')) for q in C['body'].split(';')]
def miss(i):
    im = Image.open(f'work/src/{i:05d}.jpg').convert('L'); s = (im.width // 4, im.height // 4); l = np.asarray(im.resize(s, Image.BOX)).astype(int); a = np.asarray(Image.open(f'work/pp/{i:05d}.png').getchannel('A').resize(s, Image.BOX)).astype(int)
    z = np.zeros_like(l, bool)
    for x0, y0, x1, y1 in B: z[y0:y1, x0:x1] = True
    m = Image.fromarray((((l > 45) & (a < 110) & z) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5))      # 人边上一圈细线不算，够宽的才是洞
    return (np.asarray(m) > 0).sum()
for k in sys.argv[1:] or C['clips']:
    J = [i for a, b in C['clips'][k]['frames'] for i in range(a, b)]
    with ThreadPoolExecutor(8) as ex: M = np.array(list(ex.map(miss, J)))
    b = np.where(M > 25)[0]; print(k, len(J), '帧里漏了', len(b), '帧，最多的在第', int(M.argmax()), '帧；', b[:30].tolist())
