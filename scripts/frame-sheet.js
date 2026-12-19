// 在浏览器里把正在看的一条视频拆开看，不用下载：抽帧拼图、看某几秒怎么动、取主色。
// 打开有 <video> 的页面，把整个文件贴进控制台（或浏览器工具的执行脚本）跑一次，然后：
//   await window.__init()                          选中离画面中间最近的那个视频，返回「时长 宽 高」
//   await window.__over(20, 10, 157)               全片抽 20 帧，10 列，每格 157 px 宽，画在页面左上角
//   await window.__over(20, 10, 157, 5.0, 6.0)     只看 5–6 秒，逐帧看动效用
//   await window.__dom([2, 10])                    这几秒里占面积最大的两种颜色
// 换一条视频要重新贴。只用来学版式和配色：别人的画面不要存进仓库，也不要放进自己的片子。
window.__sheet = async (times, crop, cols, cw) => {
  const v = window.__v; v.pause();
  const [cx, cy, cwd, chh] = crop || [0, 0, v.videoWidth, v.videoHeight], ch = Math.round(cw * chh / cwd), rows = Math.ceil(times.length / cols);
  let c = document.getElementById('__sheet'); if (!c) { c = document.createElement('canvas'); c.id = '__sheet'; document.body.appendChild(c); }
  c.width = cols * cw; c.height = rows * (ch + 16);
  Object.assign(c.style, { position: 'fixed', left: '0px', top: '0px', zIndex: '2147483647', background: '#000', width: c.width + 'px', height: c.height + 'px' });
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < times.length; i++) {
    v.currentTime = times[i];
    await new Promise(r => { v.addEventListener('seeked', r, { once: true }); setTimeout(r, 2500); });
    await Promise.race([new Promise(r => v.requestVideoFrameCallback ? v.requestVideoFrameCallback(() => r()) : r()), new Promise(r => setTimeout(r, 250))]);
    const x = (i % cols) * cw, y = Math.floor(i / cols) * (ch + 16);
    g.drawImage(v, cx, cy, cwd, chh, x, y + 16, cw, ch); g.fillStyle = '#ff0'; g.font = '12px monospace'; g.fillText(times[i].toFixed(2), x + 3, y + 12);
  }
  return c.width + 'x' + c.height;
};
window.__init = async () => {
  await new Promise(r => setTimeout(r, 500));
  const d = e => { const b = e.getBoundingClientRect(); return Math.hypot(b.left + b.width / 2 - innerWidth / 2, b.top + b.height / 2 - innerHeight / 2); };
  const v = [...document.querySelectorAll('video')].sort((a, b) => d(a) - d(b))[0]; window.__v = v; v.muted = true;
  await v.play().catch(() => 0); await new Promise(r => setTimeout(r, 2500)); v.pause();
  return [v.duration.toFixed(2), v.videoWidth, v.videoHeight].join(' ');
};
window.__over = async (n, cols, cw, a, b) => { const d = window.__v.duration; a = a ?? 0.2; b = b ?? d - 0.3; return await window.__sheet(Array.from({ length: n }, (_, i) => +(a + (b - a) * i / (n - 1)).toFixed(2)), null, cols, cw); };
window.__dom = async (times) => {
  const v = window.__v, c = document.createElement('canvas'); c.width = 54; c.height = 96; const g = c.getContext('2d', { willReadFrequently: true }), out = [];
  for (const t of times) {
    v.currentTime = t; await new Promise(r => { v.addEventListener('seeked', r, { once: true }); setTimeout(r, 2000); }); await new Promise(r => setTimeout(r, 120));
    g.drawImage(v, 0, 0, 54, 96); const d = g.getImageData(0, 0, 54, 96).data, m = {};
    for (let i = 0; i < d.length; i += 4) { const k = (d[i] >> 3) + ',' + (d[i + 1] >> 3) + ',' + (d[i + 2] >> 3); const q = (m[k] = m[k] || [0, 0, 0, 0]); q[0]++; q[1] += d[i]; q[2] += d[i + 1]; q[3] += d[i + 2]; }
    out.push(t.toFixed(1) + ': ' + Object.values(m).sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => '#' + [1, 2, 3].map(j => Math.round(x[j] / x[0]).toString(16).padStart(2, '0')).join('') + ' ' + Math.round(x[0] / 51.84) + '%').join(' / '));
  }
  return out.join('\n');
};
'ok';
