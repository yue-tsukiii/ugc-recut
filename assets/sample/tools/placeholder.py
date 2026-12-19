#!/usr/bin/env python3
"""占位素材：没有录像也能先把六条样片跑起来看版式和动效。画一个简单的人，配无声的音轨。
用法 python3 tools/placeholder.py。public/ 里已经有的素材不会被盖掉。要有 ffmpeg、Pillow"""
import json, os, subprocess
from PIL import Image, ImageDraw
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.makedirs('work', exist_ok=True); os.makedirs('public', exist_ok=True)
for k, c in json.load(open('src/more/meta.json')).items():
    if not os.path.exists(f'public/{k}.webm'):
        z = 2; im = Image.new('RGBA', (1620 * z, 1080 * z)); d = ImageDraw.Draw(im); x, t = c['headX'], c['headTop']
        e = lambda x0, y0, x1, y1, f: d.ellipse([v * z for v in (x0, y0, x1, y1)], fill=f)
        d.rounded_rectangle([v * z for v in (x - 520, t + 640, x + 520, 1400)], 230 * z, fill='#F4F1EA')
        d.rounded_rectangle([v * z for v in (x - 85, t + 520, x + 85, t + 740)], 80 * z, fill='#DDA988')
        d.rounded_rectangle([v * z for v in (x - 255, t, x + 255, t + 560)], 235 * z, fill='#4A3328')
        e(x - 195, t + 90, x + 195, t + 600, '#EBBE9E'); d.pieslice([v * z for v in (x - 215, t + 30, x + 215, t + 400)], 180, 360, fill='#4A3328')
        for s in (-1, 1): e(x + s * 80 - 17, t + 330, x + s * 80 + 17, t + 364, '#2A1C16')
        d.arc([v * z for v in (x - 60, t + 400, x + 60, t + 490)], 20, 160, fill='#A0493F', width=13 * z)
        p = f'work/{k}_person.png'; im.resize((1620, 1080), Image.LANCZOS).save(p)
        subprocess.run(f'ffmpeg -v error -y -loop 1 -framerate 30 -i {p} -frames:v {c["n"]} -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 30 -deadline realtime -cpu-used 8 -row-mt 1 -auto-alt-ref 0 public/{k}.webm'.split(), check=True)
    if not os.path.exists(f'public/{k}.wav'): subprocess.run(f'ffmpeg -v error -y -f lavfi -i anullsrc=r=48000:cl=mono -t {c["n"] / 30:.3f} public/{k}.wav'.split(), check=True)
    print(k, '好了', flush=True)
