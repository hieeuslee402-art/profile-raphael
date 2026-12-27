export type Festival = 'tet' | 'noel' | 'trungthu';
type G = CanvasRenderingContext2D;
export const FESTIVAL_THEMES = {
  tet: { sky: ['#14040f', '#6e0f1f', '#d9622b'], far: '#6b2238', mid: '#4d1830', near: '#2e4a28', pine: '#1d3a20', ground: '#3f6b2c', water: '#5a1f35', trunk: '#3b2018', orb: '#ffd98a', count: 160, leaves: ['#ff8fb8', '#ffc2d9'], flakes: ['#ff9ec4', '#ffd84d'] },
  noel: { sky: ['#02081a', '#0b2148', '#27507e'], far: '#47648f', mid: '#2f4670', near: '#b9cce6', pine: '#12382c', ground: '#e8f2ff', water: '#1e3860', trunk: '#6f7f9d', orb: '#eef6ff', count: 320, leaves: [] as string[], flakes: ['#ffffff', '#d6e9ff'] },
  trungthu: { sky: ['#070a2a', '#1d2566', '#5a3f7d'], far: '#2f3468', mid: '#232850', near: '#1c3a30', pine: '#112820', ground: '#27503a', water: '#222c66', trunk: '#241a18', orb: '#fff3b0', count: 90, leaves: ['#2c6b45', '#3f8a55'], flakes: ['#ffd36b', '#ffab4a'] },
};
export function currentFestival(now = new Date()): Festival | null {
  const parts = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' }).formatToParts(now);
  const get = (type: string) => parts.find(p => p.type === type)?.value;
  const month = get('month'), day = Number(get('day'));
  if ((month === '12' && day >= 23) || (month === '1' && day <= 10)) return 'tet';
  if (month === '8' && day <= 16) return 'trungthu';
  if (now.getMonth() === 11 && now.getDate() >= 15) return 'noel';
  return null;
}
const hash = (n: number) => { const v = Math.sin(n * 91.7) * 43758.5453; return v - Math.floor(v); };
const disc = (g: G, x: number, y: number, r: number, color: string) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const oval = (g: G, x: number, y: number, rx: number, ry: number, color: string) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
const box = (g: G, x: number, y: number, w: number, h: number, color: string) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
const stroke = (g: G, color: string, width: number, p: number[]) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
function star(g: G, x: number, y: number, r: number, color: string) {
  g.fillStyle = color; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  g.fill();
}
function title(g: G, text: string, w: number, y: number) {
  g.save();
  g.font = `800 ${Math.max(24, w * 0.028)}px 'Playfair Display', serif`;
  g.textAlign = 'center'; g.fillStyle = '#ffe08a'; g.shadowColor = '#ff9d2e'; g.shadowBlur = w < 640 ? 0 : 22;
  g.fillText(text, w / 2, y);
  g.restore();
}
export function paintMoon(g: G, x: number, y: number) {
  disc(g, x, y, 82, '#fff3b0');
  const shade = '#b8913f88';
  stroke(g, shade, 9, [x - 8, y + 58, x - 4, y + 10, x + 14, y - 16]);
  for (let i = 0; i < 22; i++) disc(g, x - 14 + hash(i) * 66, y - 46 + hash(i + 40) * 42, 8 + hash(i + 80) * 9, '#b8913f44');
  disc(g, x - 30, y + 24, 8, shade); oval(g, x - 30, y + 43, 10, 14, shade); oval(g, x - 18, y + 55, 17, 5, shade);
}
export function paintProps(g: G, season: string, W: number, ground: (x: number) => number) {
  const spot = (i: number, depth: number) => { const x = hash(i + 3) * W; return [x, ground(x) + 10 + hash(i + 57) * depth]; };
  if (season === 'tet') {
    for (let i = 0; i < 40; i++) { const [x, y] = spot(i, 60); box(g, x, y, 12, 18, '#d91f26'); disc(g, x + 6, y + 9, 3.5, '#ffd23f'); }
    for (let i = 100; i < 108; i++) { const [x, y] = spot(i, 45); box(g, x, y, 28, 24, '#3f7d2c'); box(g, x + 12, y, 3, 24, '#f1e3b0'); box(g, x, y + 10, 28, 3, '#f1e3b0'); }
    for (const at of [0.19, 0.77]) {
      const x = W * at, y = ground(x) + 46;
      g.fillStyle = '#9c3b1f'; g.beginPath(); g.moveTo(x - 30, y - 30); g.lineTo(x + 30, y - 30); g.lineTo(x + 20, y); g.lineTo(x - 20, y); g.fill();
      for (let i = 0; i < 40; i++) disc(g, x + (hash(i) - 0.5) * 56 * (1 - i / 60), y - 36 - i * 1.7, 13, '#2f7a33');
      for (let i = 0; i < 26; i++) disc(g, x + (hash(i + 9) - 0.5) * 54 * (1 - i / 40), y - 36 - i * 2.6, 4.5, '#ff9a1f');
    }
  }
  if (season === 'noel') for (let i = 0; i < 16; i++) {
    const [x, y] = spot(i, 55), s = 18 + hash(i) * 16;
    box(g, x, y, s, s * 0.8, ['#d62f3a', '#2f9e58', '#2f6fd6'][i % 3]); box(g, x + s * 0.43, y, s * 0.14, s * 0.8, '#ffd23f'); box(g, x, y - 3, s, 5, '#ffd23f');
    disc(g, x + s * 0.38, y - 6, 4, '#ffd23f'); disc(g, x + s * 0.62, y - 6, 4, '#ffd23f');
  }
  if (season === 'trungthu') {
    for (let i = 0; i < 16; i++) { const [x, y] = spot(i, 60); disc(g, x, y, 13, '#c9822e'); disc(g, x, y, 9, '#e3a548'); star(g, x, y, 7, '#a85f1d'); }
    for (let i = 200; i < 208; i++) {
      const [x, y] = spot(i, 40);
      oval(g, x, y, 14, 10, '#f4f1ff'); disc(g, x + 12, y - 9, 7, '#f4f1ff'); oval(g, x + 9, y - 21, 3, 10, '#f4f1ff'); oval(g, x + 17, y - 20, 3, 10, '#e2dcf5'); disc(g, x + 14, y - 10, 1.4, '#c4354f');
    }
  }
}
export function festivalSky(g: G, season: string, t: number, w: number, h: number) {
  g.globalAlpha = 1;
  if (season === 'tet') { title(g, 'Chúc Mừng Năm Mới', w, h * 0.09); }
  if (season === 'noel') {
    g.globalAlpha = 1;
    const x = ((t * 0.09 + w * 0.35) % (w + 600)) - 300, y = h * 0.17 + Math.sin(t / 1200) * 18;
    for (let i = 0; i < 4; i++) {
      const rx = x + i * 52, ry = y - i * 5 + Math.sin(t / 180 + i) * 4;
      oval(g, rx, ry, 17, 8, '#c9a27a'); disc(g, rx + 21, ry - 13, 6, '#c9a27a'); stroke(g, '#c9a27a', 5, [rx + 12, ry - 2, rx + 20, ry - 12]);
      stroke(g, '#c9a27a', 2, [rx - 10, ry + 5, rx - 18, ry + 19]); stroke(g, '#c9a27a', 2, [rx + 10, ry + 5, rx + 18, ry + 18]); stroke(g, '#e8d2ae', 1.5, [rx + 17, ry - 28, rx + 22, ry - 18, rx + 30, ry - 27]);
    }
    stroke(g, '#ffd23f', 1.5, [x - 65, y + 10, x + 165, y - 14]);
    oval(g, x - 82, y + 14, 30, 12, '#c4352f'); stroke(g, '#ffd23f', 3, [x - 116, y + 30, x - 60, y + 32, x - 46, y + 20]);
    disc(g, x - 88, y - 2, 11, '#e0323c'); disc(g, x - 86, y - 17, 7, '#ffd9c0'); oval(g, x - 85, y - 12, 7, 6, '#fff'); disc(g, x - 98, y - 27, 4, '#fff'); stroke(g, '#e0323c', 7, [x - 86, y - 22, x - 97, y - 26]);
  }
  if (season === 'trungthu') {
    g.save(); g.shadowColor = '#ff9d2e'; g.shadowBlur = w < 640 ? 0 : 20;
    for (let i = 0; i < 26; i++) {
      const f = hash(i), size = 6 + f * 10, x = hash(i + 30) * w + Math.sin(t / 1800 + i) * 22;
      const y = h * 0.72 - ((t * 0.012 * (0.6 + f) + hash(i + 60) * h) % (h * 0.72));
      box(g, x - size / 2, y - size, size, size * 1.5, '#ff9a2e'); box(g, x - size * 0.35, y + size * 0.3, size * 0.7, size * 0.3, '#fff0a0');
    }
    g.restore();
    title(g, 'Tết Trung Thu', w, h * 0.09);
  }
}
export function festivalLake(g: G, season: string, t: number, w: number, h: number) {
  if (season !== 'trungthu') return;
  g.save(); g.shadowColor = '#ffb347'; g.shadowBlur = w < 640 ? 0 : 16;
  for (let i = 0; i < 18; i++) {
    const x = (i / 18 * w + t * 0.008 * (i % 3 + 1)) % w, y = h * 0.71 + hash(i) * h * 0.05 + Math.sin(t / 600 + i) * 2;
    oval(g, x - 7, y, 8, 4, '#ff6f91'); oval(g, x + 7, y, 8, 4, '#ff6f91'); oval(g, x, y + 2, 10, 5, '#ff9ab0'); oval(g, x, y - 6, 3, 6, '#ffe27a');
  }
  g.restore();
}
export function festivalFront(g: G, season: string, t: number, w: number, h: number) {
  g.globalAlpha = 1;
  if (season === 'noel') {
    for (let x = 0; x < w; x += 34) {
      const y = 14 + Math.sin((x % 272) / 272 * Math.PI) * 36;
      stroke(g, '#1f5a3c', 2, [x, y, x + 34, 14 + Math.sin(((x + 34) % 272) / 272 * Math.PI) * 36]);
      g.globalAlpha = Math.sin(t / 400 + x) > 0 ? 1 : 0.35;
      oval(g, x, y + 7, 5, 8, ['#ff4d4d', '#ffd23f', '#4dc3ff', '#7dff8a'][(x / 34) % 4]);
      g.globalAlpha = 1;
    }
    title(g, 'Merry Christmas', w, h * 0.11);
  }
  if (season !== 'tet' && season !== 'trungthu') return;
  [0.04, 0.11, 0.18, 0.26, 0.66, 0.72, 0.9, 0.96].forEach((at, i) => {
    const len = 45 + (i % 3) * 34;
    g.save(); g.translate(w * at, 0); g.rotate(Math.sin(t / 900 + i) * 0.11);
    stroke(g, '#e8c774', 1.5, [0, 0, 0, len]);
    g.shadowColor = '#ff8a2e'; g.shadowBlur = w < 640 ? 0 : 24;
    if (season === 'tet') {
      oval(g, 0, len + 24, 24, 26, '#d9202a'); g.shadowBlur = 0;
      for (const rx of [6, 15]) { g.strokeStyle = '#ffb347'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, len + 24, rx, 26, 0, 0, 7); g.stroke(); }
      box(g, -11, len - 4, 22, 7, '#ffd23f'); box(g, -11, len + 46, 22, 7, '#ffd23f');
    } else {
      star(g, 0, len + 28, 30, '#e8303a'); g.shadowBlur = 0; star(g, 0, len + 28, 13, '#ffe04d');
      g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.beginPath(); g.arc(0, len + 28, 32, 0, 7); g.stroke();
    }
    for (let k = -6; k <= 6; k += 3) stroke(g, '#ffd23f', 1.2, [0, len + 54, k, len + 80]);
    g.restore();
  });
}
