#!/usr/bin/env python3
"""查一条成片：每秒一帧的拼图、每个切点前后各 2 帧、时长、声音大小，再查字有没有压到脸、出画、碰在一起（要 macOS）。图放在 work/。
用法 UGC_RECUT=<skill> python3 tools/check.py a1 [成片路径，默认 out/a1.mp4] [语言，默认 zh-Hans,en-US，日语写 ja-JP,en-US]"""
import sys, os, json, re, math, subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.makedirs('work', exist_ok=True)
k = sys.argv[1]; f = sys.argv[2] if len(sys.argv) > 2 else f'out/{k}.mp4'; c = json.load(open('src/more/meta.json'))[k]
def cut(s):
    off = i = 0; x = s * 30
    while i < len(c['frames']) - 1 and x >= c['frames'][i][1]: off += c['frames'][i][1] - c['frames'][i][0]; i += 1
    return max(off, math.ceil(off + max(0, x - c['frames'][i][0]) - 2 - 1e-6))
src = open('src/Film.tsx' if k == 'sample' else f'src/more/{k.upper()}.tsx', encoding='utf8').read(); A = re.findall(r'<Scene a=\{([\d.]+)\}', src)[1:]
P = [int(x) if k == 'sample' else cut(float(x)) for x in A]
def sheet(F, out, w, n):
    e = '+'.join(f'eq(n\\,{p})' for p in F); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-vf', f"select='{e}',scale={w}:-1,tile={n}x{math.ceil(len(F) / n)}", '-fps_mode', 'vfr', '-frames:v', '1', out], check=True)
sheet(list(range(15, c['n'], 30)), f'work/{k}_每秒.png', 196, 12); sheet([q for p in P for q in (p - 2, p - 1, p, p + 1)], f'work/{k}_切点.png', 122, 16)
d = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,nb_frames,duration,color_space', '-of', 'compact', f], capture_output=True, text=True).stdout
l = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print(k, '切点', P); print(d.strip()); print([x.strip() for x in l.splitlines() if re.search(r'^\s+(I|Peak):', x)][-2:])
L = os.path.join(os.environ.get('UGC_RECUT') or os.path.join('..', '..'), 'scripts', 'look.py')
if os.path.exists(L): sys.stdout.flush(); subprocess.run([sys.executable, L, f, '--out', f'work/{k}_问题.jpg', '--lang', sys.argv[3] if len(sys.argv) > 3 else 'zh-Hans,en-US'])
else: print('没找到 scripts/look.py：设 UGC_RECUT=<skill 所在的文件夹>，才会查字有没有压到脸')
