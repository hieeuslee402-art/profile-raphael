import { Component, ElementRef, afterNextRender, viewChild } from '@angular/core';
import { FESTIVAL_THEMES, Festival, currentFestival, festivalFront, festivalLake, festivalSky, paintMoon, paintProps } from './festivals';
import { sideTrees } from './trees';
import { Fireworks } from './fireworks';
type Season = 'spring' | 'summer' | 'autumn' | 'winter' | Festival;
interface Theme { sky: string[]; far: string; mid: string; near: string; pine: string; water: string; ground: string; trunk: string; orb: string; count: number; leaves: string[]; flakes: string[] }
const THEMES: Record<Season, Theme> = {
  spring: { sky: ['#16103a', '#6b3f86', '#f2a1b5'], far: '#6a5a92', mid: '#4a4a7a', near: '#2f5d46', pine: '#1d4032', ground: '#3f8a52', water: '#5a5f9a', trunk: '#3b2430', orb: '#ffe6f0', count: 220, leaves: ['#ffc2d9', '#ff8fb8', '#fff0f5'], flakes: ['#ffc2d9', '#ff9ec4'] },
  summer: { sky: ['#031c33', '#0d6a85', '#ffb56b'], far: '#2f6f86', mid: '#1f5566', near: '#14523a', pine: '#0e3a28', ground: '#23794a', water: '#1b7f8e', trunk: '#2b2018', orb: '#fff1a8', count: 110, leaves: ['#2fbf71', '#1f9d55', '#7be495'], flakes: ['#fff59d', '#d7ff6b'] },
  autumn: { sky: ['#1b0b1c', '#7a2a2a', '#f39a4a'], far: '#7a4150', mid: '#5a2c34', near: '#5e3118', pine: '#3d1f10', ground: '#8a4a1c', water: '#8a4a4a', trunk: '#2e1a12', orb: '#ffd08a', count: 170, leaves: ['#ff7a1a', '#d9431e', '#ffc233'], flakes: ['#ff8c2b', '#e0531f', '#ffb52e'] },
  tet: FESTIVAL_THEMES.tet, noel: FESTIVAL_THEMES.noel, trungthu: FESTIVAL_THEMES.trungthu,
  winter: { sky: ['#020617', '#10254d', '#4a74a8'], far: '#5b77a3', mid: '#3d5680', near: '#b9cce6', pine: '#1b3a52', ground: '#e8f2ff', water: '#27436e', trunk: '#7f93b3', orb: '#eef6ff', count: 320, leaves: [], flakes: ['#ffffff', '#d6e9ff'] },
};
export const currentSeason = (): Season => {
  const forced = new URLSearchParams(location.search).get('season') as Season;
  if (forced && forced in THEMES) return forced;
  const order: Season[] = ['winter', 'spring', 'summer', 'autumn'];
  return currentFestival() ?? order[Math.floor(((new Date().getMonth() + 1) % 12) / 3)];
};
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];
type G = CanvasRenderingContext2D;
const dot = (g: G, x: number, y: number, r: number, color: string) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const oval = (g: G, x: number, y: number, rx: number, ry: number, color: string, angle = 0) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, angle, 0, 7); g.fill(); };
const poly = (g: G, color: string, p: number[]) => { g.fillStyle = color; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.fill(); };
const line = (g: G, color: string, width: number, x: number, y: number, cx: number, cy: number, x2: number, y2: number) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(cx, cy, x2, y2); g.stroke(); };
function sheet(w: number, h: number, paint: (g: G) => void) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  paint(c.getContext('2d')!);
  return c;
}
function ridge(width: number, base: number, amp: number) {
  let pts = [rand(-1, 1), rand(-1, 1)];
  for (let i = 0, r = 1; i < 7; i++, r *= 0.55) {
    const next = [pts[0]];
    for (let j = 1; j < pts.length; j++) next.push((pts[j - 1] + pts[j]) / 2 + rand(-r, r), pts[j]);
    pts = next;
  }
  return (x: number) => base + amp * pts[Math.max(0, Math.min(128, Math.round((x / width) * 128)))];
}
function land(g: G, W: number, H: number, y: (x: number) => number, color: string) {
  const p = [0, H];
  for (let x = 0; x <= W + 8; x += 8) p.push(x, y(x));
  p.push(W, H);
  poly(g, color, p);
}
function pine(g: G, x: number, y: number, s: number, color: string, snow: boolean) {
  g.fillStyle = '#1a1210'; g.fillRect(x - s * 0.04, y - s * 0.12, s * 0.08, s * 0.12);
  for (let i = 0; i < 5; i++) {
    const b = y - s * (0.08 + i * 0.17), half = s * (0.34 - i * 0.055), top = b - s * 0.3;
    poly(g, color, [x, top, x + half * 0.55, b - s * 0.1, x + half * 0.3, b - s * 0.1, x + half, b, x + half * 0.35, b - s * 0.03, x, b + s * 0.02, x - half * 0.35, b - s * 0.03, x - half, b, x - half * 0.3, b - s * 0.1, x - half * 0.55, b - s * 0.1]);
    if (snow) poly(g, '#eef6ff', [x, top, x + half * 0.5, b - s * 0.1, x + half * 0.15, b - s * 0.13, x, b - s * 0.08, x - half * 0.2, b - s * 0.13, x - half * 0.5, b - s * 0.1]);
  }
}
function house(g: G, x: number, y: number, s: number, snow: boolean) {
  g.fillStyle = '#3a2418'; g.fillRect(x, y - s * 0.6, s, s * 0.6); g.fillRect(x + s * 0.72, y - s * 1.05, s * 0.12, s * 0.4);
  poly(g, snow ? '#f4f9ff' : '#7a2f2a', [x - s * 0.12, y - s * 0.56, x + s * 0.5, y - s, x + s * 1.12, y - s * 0.56]);
  g.shadowColor = g.fillStyle = '#ffd36b'; g.shadowBlur = 20;
  for (const wx of [0.14, 0.66]) g.fillRect(x + s * wx, y - s * 0.44, s * 0.2, s * 0.2);
  g.shadowBlur = 0;
  g.fillStyle = '#1d100a'; g.fillRect(x + s * 0.42, y - s * 0.34, s * 0.17, s * 0.34);
  for (let i = -5; i < 14; i++) { g.fillStyle = '#5a3a24'; g.fillRect(x + s * i * 0.16, y - s * 0.1, 3, s * 0.18); }
}
function pumpkin(g: G, x: number, y: number, s: number) {
  for (const d of [-0.5, 0.5, 0]) oval(g, x + d * s, y, s * 0.6, s * 0.7, d ? '#d9621a' : '#f07c22');
  g.fillStyle = '#3f5a1e'; g.fillRect(x - 2, y - s * 0.95, 4, s * 0.35);
}
function snowman(g: G, x: number, y: number, s: number) {
  dot(g, x, y - s * 0.45, s * 0.45, '#fff'); dot(g, x, y - s * 1.1, s * 0.32, '#e6f0fc'); dot(g, x, y - s * 1.6, s * 0.23, '#fff');
  for (const d of [-0.08, 0.08]) dot(g, x + s * d, y - s * 1.66, s * 0.03, '#111');
  for (let i = 0; i < 3; i++) dot(g, x, y - s * (1.22 - i * 0.13), s * 0.035, '#111');
  poly(g, '#f08a24', [x, y - s * 1.6, x + s * 0.28, y - s * 1.55, x, y - s * 1.52]);
  g.fillStyle = '#c4352f'; g.fillRect(x - s * 0.22, y - s * 1.42, s * 0.44, s * 0.09);
  g.fillStyle = '#14171f'; g.fillRect(x - s * 0.24, y - s * 1.84, s * 0.48, s * 0.06); g.fillRect(x - s * 0.15, y - s * 2.08, s * 0.3, s * 0.26);
}
function paintScene(season: Season, theme: Theme, w: number, h: number) {
  const W = w + 200, H = h + 40, snow = season === 'winter' || season === 'noel';
  const sky = sheet(W, H, g => {
    const fill = g.createLinearGradient(0, 0, 0, h * 0.75);
    theme.sky.forEach((color, i) => fill.addColorStop(i / 2, color));
    g.fillStyle = fill; g.fillRect(0, 0, W, H);
    const x = W * 0.8, y = h * 0.17, halo = g.createRadialGradient(x, y, 30, x, y, 260);
    halo.addColorStop(0, theme.orb + '66'); halo.addColorStop(1, theme.orb + '00');
    g.fillStyle = halo; g.fillRect(0, 0, W, H);
    dot(g, x, y, 42, theme.orb);
    if (season === 'trungthu') paintMoon(g, x, y);
    else if (snow || season === 'spring') for (let i = 0; i < 14; i++) dot(g, x + rand(-26, 26), y + rand(-26, 26), rand(2, 9), '#00000012');
  });
  const mountain = (base: number, amp: number, color: string) => sheet(W, H, g => {
    const y = ridge(W, h * base, h * amp);
    land(g, W, H, y, color);
    g.globalCompositeOperation = 'source-atop';
    const cap = g.createLinearGradient(0, h * (base - amp * 1.6), 0, h * (base + amp));
    cap.addColorStop(0, snow ? '#ffffff' : theme.orb + '66'); cap.addColorStop(0.6, theme.orb + '00');
    g.fillStyle = cap; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) { const x = rand(0, W), top = y(x) + rand(4, 40); line(g, '#00000022', 1.5, x, top, x + 6, top + 12, x + rand(4, 22), top + rand(20, 46)); }
  });
  const nearY = ridge(W, h * 0.79, h * 0.022);
  const homes = [W * 0.12, W * 0.83].map(x => ({ x, y: nearY(x + 30) + 8, s: 58 }));
  const near = sheet(W, H, g => {
    land(g, W, H, nearY, theme.near);
    for (let i = 0; i < 260; i++) { const x = rand(0, W); pine(g, x, nearY(x) + rand(0, 16), rand(18, 52), theme.pine, snow); }
    for (const home of homes) house(g, home.x, home.y + 18, home.s, snow);
  });
  const groundY = ridge(W, h * 0.9, h * 0.018);
  const ground = sheet(W, H, g => {
    land(g, W, H, groundY, theme.ground);
    const spot = () => { const x = rand(0, W); return [x, groundY(x) + rand(4, H - groundY(x))]; };
    for (let i = 0; i < 40; i++) { const [x, y] = spot(); oval(g, x, y, rand(5, 18), rand(3, 9), snow ? '#c3d5ee' : '#4d4a52'); }
    for (let i = 0; i < 700; i++) { const [x, y] = spot(); line(g, snow ? '#ffffff' : '#ffffff30', 1.3, x, y, x + rand(-3, 3), y - 6, x + rand(-7, 7), y - rand(4, snow ? 6 : 14)); }
    if (season === 'spring' || season === 'summer') for (let i = 0; i < 260; i++) {
      const [x, y] = spot(), color = pick(['#ffc2d9', '#ffffff', '#c8a8ff', '#ffe27a']);
      for (let a = 0; a < 5; a++) dot(g, x + Math.cos(a * 1.26) * 3, y + Math.sin(a * 1.26) * 3, 2.3, color);
      dot(g, x, y, 1.8, '#ffb000');
    }
    if (season === 'summer') for (let i = 0; i < 34; i++) {
      const x = rand(0, W), y = groundY(x) + rand(8, 40), t = y - rand(28, 58);
      line(g, '#2e6b2a', 3, x, y, x + 5, (y + t) / 2, x, t);
      for (let a = 0; a < 10; a++) oval(g, x + Math.cos(a * 0.63) * 9, t + Math.sin(a * 0.63) * 9, 7, 3, '#ffcc22', a * 0.63);
      dot(g, x, t, 6, '#5a3310');
    }
    if (season === 'autumn') {
      for (let i = 0; i < 600; i++) { const [x, y] = spot(); oval(g, x, y, rand(3, 8), rand(2, 4), pick(theme.leaves), rand(0, 3)); }
      for (let i = 0; i < 16; i++) { const x = rand(0, W); pumpkin(g, x, groundY(x) + rand(14, 44), rand(9, 18)); }
    }
    paintProps(g, season, W, groundY);
    if (snow) {
      for (let i = 0; i < 500; i++) { const [x, y] = spot(); dot(g, x, y, rand(0.5, 2), '#ffffff'); }
      for (const at of [0.2, 0.76]) snowman(g, W * at, groundY(W * at) + 40, 36);
    }
  });
  const cloud = sheet(360, 140, g => { for (let i = 0; i < 45; i++) dot(g, rand(60, 300), rand(55, 90), rand(16, 46), '#ffffff0d'); });
  return { sky, far: mountain(0.54, 0.09, theme.far), mid: mountain(0.65, 0.05, theme.mid), near, ground, cloud, homes, trees: sideTrees(season, theme.trunk) };
}
@Component({ selector: 'app-background', template: '<canvas #c></canvas>' })
export class BackgroundComponent {
  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('c');
  constructor() { afterNextRender(() => this.run()); }
  private run() {
    const c = this.canvas().nativeElement, g = c.getContext('2d')!;
    let w = c.width = innerWidth, h = c.height = innerHeight, mx = 0, my = 0, last = 0, checked = 0, timer = 0;
    let season = currentSeason(), theme = THEMES[season];
    const spawn = () => ({ x: rand(-4, 4), y: rand(-3, 3), z: rand(0.6, 4), a: rand(0, 6), spin: rand(0.4, 1.4), color: pick(theme.flakes) });
    const points = (n: number) => Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), a: rand(0, 6), v: rand(0.5, 1.5) }));
    const build = () => Object.assign(paintScene(season, theme, w, h), { parts: Array.from({ length: Math.round(theme.count * (w < 640 ? 0.4 : 1)) }, () => spawn()) });
    let scene = build();
    const phone = w < 640, stars = points(phone ? 110 : 260), clouds = points(phone ? 4 : 7), shimmer = points(phone ? 45 : 110), flies = points(phone ? 5 : 10), blades = points(phone ? 90 : 260);
    const fireworks = new Fireworks();
    let slow = 0;
    addEventListener('resize', () => { clearTimeout(timer); timer = window.setTimeout(() => { if (innerWidth === w && Math.abs(innerHeight - h) < 150) return; w = c.width = innerWidth; h = c.height = innerHeight; scene = build(); }, 200); });
    addEventListener('pointerdown', e => { if (season === 'tet') fireworks.launch(w, h, e.clientX, e.clientY); });
    addEventListener('pointermove', e => { mx = e.clientX / w - 0.5; my = e.clientY / h - 0.5; });
    const put = (image: HTMLCanvasElement, depth: number) => g.drawImage(image, -100 - mx * depth, -20 - my * depth * 0.4);
    const draw = (t: number) => {
      if (t - last < 10) { requestAnimationFrame(draw); return; }
      const dt = Math.min(50, t - last) / 16.7;
      last = t;
      slow = dt > 1.6 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 60) { scene.parts.length = Math.ceil(scene.parts.length * 0.6); slow = 0; }
      if (t - checked > 60000) {
        checked = t;
        if (currentSeason() !== season) { season = currentSeason(); theme = THEMES[season]; scene = build(); }
      }
      g.globalAlpha = 1;
      put(scene.sky, 8);
      if (season === 'winter') for (let i = 0; i < 3; i++) {
        const glow = g.createLinearGradient(0, 0, 0, 130);
        glow.addColorStop(0, '#00000000'); glow.addColorStop(0.7, ['#3cffa033', '#35c9ff2b', '#a66bff26'][i]); glow.addColorStop(1, '#00000000');
        g.fillStyle = glow;
        for (let x = 0; x < w; x += 8) { g.save(); g.translate(x, h * (0.08 + i * 0.06) + Math.sin(x * 0.006 + t / 2600 + i) * 45 + Math.sin(x * 0.017 - t / 1700) * 15); g.fillRect(0, 0, 8, 130); g.restore(); }
      }
      g.fillStyle = '#fff';
      for (const s of stars) { g.globalAlpha = 0.15 + 0.7 * Math.abs(Math.sin((t / 1400) * s.v + s.a)); g.fillRect(s.x * w, s.y * h * 0.5, s.v * 1.5, s.v * 1.5); }
      const shot = (t % 6500) / 900;
      if (shot < 1) { g.globalAlpha = 1 - shot; const x = w * 0.15 + shot * w * 0.25, y = h * 0.06 + shot * h * 0.14; line(g, '#fff', 2, x, y, x - 40, y - 20, x - 90, y - 45); }
      festivalSky(g, season, t, w, h);
      g.globalAlpha = 0.9;
      for (const cl of clouds) g.drawImage(scene.cloud, ((cl.x * w + t * cl.v * 0.012) % (w + 500)) - 360, cl.y * h * 0.4, 360 * cl.v, 140 * cl.v);
      g.globalAlpha = 1;
      put(scene.far, 18);
      put(scene.mid, 32);
      const lake = h * 0.7;
      g.fillStyle = theme.water; g.fillRect(0, lake, w, h - lake);
      g.fillStyle = theme.orb;
      for (const s of shimmer) { g.globalAlpha = 0.1 + 0.3 * Math.abs(Math.sin(t / 900 + s.a)); g.fillRect(s.x * w + Math.sin(t / 1100 + s.a) * 24, lake + s.y * h * 0.1, 14 + s.v * 26, 1.3); }
      g.globalAlpha = 0.35;
      for (let i = 0; i < 16; i++) g.fillRect(w * 0.8 + 75 - (34 - i * 1.6) + Math.sin(t / 320 + i) * 8, lake + i * h * 0.006, (34 - i * 1.6) * 2, 2);
      festivalLake(g, season, t, w, h);
      g.globalAlpha = 1;
      put(scene.near, 55);
      for (const home of scene.homes) for (let i = 0; i < 7; i++) {
        const age = (t / 3200 + i / 7) % 1;
        g.globalAlpha = (1 - age) * 0.35;
        dot(g, home.x - 100 - mx * 55 + home.s * 0.78 + Math.sin(age * 7) * 7 + age * 36, home.y - 20 - my * 22 + 18 - home.s * 1.05 - age * 100, 4 + age * 16, '#e8ecf4');
      }
      g.globalAlpha = 0.85;
      if (season === 'spring' || season === 'summer' || season === 'autumn') for (let i = 0; i < 9; i++) {
        const x = ((t * 0.045) % (w + 500)) - 200 - Math.abs(i - 4) * 28, y = h * 0.24 + Math.sin(t / 2000) * 28 + (i - 4) * 15, flap = Math.sin(t / 140 + i) * 7;
        line(g, '#140f1c', 2, x - 11, y + flap, x - 4, y - 5, x, y);
        line(g, '#140f1c', 2, x, y, x + 4, y - 5, x + 11, y + flap);
      }
      g.globalAlpha = 1;
      for (const [i, left] of [-0.04, 0.96].entries()) {
        const size = Math.min(h * 0.72, w * 0.95);
        g.save(); g.translate(w * left + (w < 640 ? 0 : i ? -60 : 110) - mx * 75, h * 0.97); g.rotate(Math.sin(t / 1700 + i * 2) * 0.012);
        g.drawImage(scene.trees[i], -size / 2, -size, size, size); g.restore();
      }
      put(scene.ground, 85);
      if (season !== 'winter' && season !== 'noel') for (const b of blades) {
        const x = b.x * w, tall = 18 + b.y * 46, sway = Math.sin(t / 900 + b.a + b.x * 8) * 9;
        line(g, theme.ground, 2.4, x, h + 4, x, h - tall * 0.6, x + sway, h - tall);
      }
      if (season === 'spring' || season === 'summer') for (const f of flies) {
        const x = f.x * w + Math.sin((t / 2300) * f.v + f.a) * 180, y = h * (0.6 + f.y * 0.35) + Math.sin((t / 700) * f.v) * 30, open = 2 + Math.abs(Math.sin(t / 90 + f.a)) * 7;
        const color = f.v > 1 ? '#ffd23f' : '#7fd4ff';
        oval(g, x - open, y - 3, open, 6, color, 0.4); oval(g, x + open, y - 3, open, 6, color, -0.4); oval(g, x, y, 1.5, 7, '#1c1420');
      }
      for (const p of scene.parts) {
        p.z -= 0.002 * dt;
        p.y += ((season === 'summer' || season === 'trungthu') ? Math.sin(t / 900 + p.a) * 0.003 : 0.006 * p.spin) * dt;
        p.x += Math.sin(t / 1300 + p.a) * 0.003 * dt;
        if (p.z < 0.6 || p.y > 3) Object.assign(p, spawn(), { z: rand(2, 4) }, (season === 'summer' || season === 'trungthu') ? {} : { y: rand(-3, -1) });
        const r = 5 / p.z;
        g.save();
        g.translate(w / 2 + ((p.x - mx * 0.5) / p.z) * w * 0.45, h / 2 + ((p.y - my * 0.4) / p.z) * h * 0.45);
        if ((season === 'summer' || season === 'trungthu')) {
          const pulse = 0.5 + 0.5 * Math.sin((t / 300) * p.spin + p.a);
          g.globalAlpha = pulse * 0.25; dot(g, 0, 0, r * 3, p.color);
          g.globalAlpha = pulse; dot(g, 0, 0, r * 0.6, p.color);
        } else if ((season === 'winter' || season === 'noel')) {
          g.globalAlpha = 0.9; dot(g, 0, 0, r * 0.8, p.color);
        } else {
          const l = r * (season === 'autumn' ? 2.3 : 1.7);
          g.rotate(p.a + (t / 900) * p.spin);
          g.scale(1, 0.25 + 0.75 * Math.abs(Math.cos((t / 500) * p.spin + p.a)));
          g.fillStyle = p.color; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l, l, 0); g.quadraticCurveTo(0, l, -l, 0); g.fill();
        }
        g.restore();
      }
      if (season === 'tet') fireworks.draw(g, w, h, dt, w < 640);
      festivalFront(g, season, t, w, h);
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
}
