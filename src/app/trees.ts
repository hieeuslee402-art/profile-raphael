type G = CanvasRenderingContext2D;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const dot = (g: G, x: number, y: number, r: number, color: string) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const oval = (g: G, x: number, y: number, rx: number, ry: number, color: string, angle = 0) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, angle, 0, 7); g.fill(); };
const SHADES: Record<string, string[]> = {
  spring: ['#b8457c', '#ff93bd', '#ffe3f0'], tet: ['#b8457c', '#ff93bd', '#ffe3f0'], gold: ['#c88600', '#ffd21f', '#fff4ad'],
  summer: ['#0f5c33', '#23a15a', '#8fe392'], autumn: ['#9c2611', '#ee5f17', '#ffc436'], trungthu: ['#153f2b', '#2d7048', '#63b374'],
};
function needles(g: G, side: number, y0: number, reach: number, drop: number, color: string, snow: boolean) {
  g.strokeStyle = color; g.lineWidth = 2.4; g.beginPath();
  for (let k = 0; k <= 1; k += 0.03) {
    const x = 350 + side * reach * k, y = y0 + drop * k * k;
    for (let n = 0; n < 4; n++) { g.moveTo(x, y); g.lineTo(x + side * rand(-6, 20), y + rand(-6, 32 * (1 - k * 0.6))); }
  }
  g.stroke();
  if (snow) for (let k = 0.12; k <= 1; k += 0.085) {
    const x = 350 + side * reach * k + rand(-7, 7), y = y0 + drop * k * k, r = rand(11, 21) * (1 - k * 0.45);
    oval(g, x, y + 2, r, r * 0.42, '#a9c2e6', side * 0.35);
    oval(g, x, y - 2, r * 0.9, r * 0.33, '#f6faff', side * 0.35);
  }
}
function pineTree(g: G, decorated: boolean) {
  g.fillStyle = '#3b2416'; g.fillRect(330, 600, 40, 100);
  for (let i = 0; i < 17; i++) {
    const t = i / 16, y = 600 - t * 500, half = 235 * (1 - t) + 26;
    g.fillStyle = '#0d2a22'; g.beginPath(); g.moveTo(350, y - 66); g.lineTo(350 + half * 0.28, y + 6); g.lineTo(350 - half * 0.28, y + 6); g.fill();
    for (const side of [-1, 1]) {
      needles(g, side, y - 26, half * 0.5, 40, '#123a2d', false);
      needles(g, side, y - 34, half * rand(0.86, 1.08), rand(34, 56), ['#14402f', '#1d5340', '#2a6b52'][i % 3], true);
      needles(g, side, y - 40, half * 0.66, 26, '#32765c', i % 2 === 0);
    }
  }
  oval(g, 350, 72, 7, 24, '#1d5340'); oval(g, 350, 54, 7, 6, '#f6faff');
  if (!decorated) return;
  for (let i = 0; i < 6; i++) {
    const y = 545 - i * 76, half = 215 - i * 33;
    g.strokeStyle = '#ffd76a'; g.lineWidth = 3; g.beginPath(); g.moveTo(350 - half, y); g.quadraticCurveTo(350, y + 50, 350 + half, y - 22); g.stroke();
  }
  for (let i = 0; i < 85; i++) {
    const t = Math.random(), half = 210 * (1 - t) + 8, color = ['#ff4d4d', '#ffd23f', '#4dc3ff', '#ff8ad8'][i % 4];
    g.shadowColor = color; g.shadowBlur = 16;
    dot(g, 350 + rand(-half, half), 600 - t * 500, rand(5, 9), color);
    g.shadowBlur = 0;
  }
  g.shadowColor = g.fillStyle = '#ffd23f'; g.shadowBlur = 30; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 17 : 40; g.lineTo(350 + Math.cos(a) * r, 48 + Math.sin(a) * r); }
  g.fill(); g.shadowBlur = 0;
}
function limb(g: G, p: number[], w0: number, w1: number, color: string) {
  const [x0, y0, cx, cy, x1, y1] = p;
  for (let k = 0; k <= 1; k += 0.012) {
    const a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c = k * k;
    dot(g, x0 * a + cx * b + x1 * c, y0 * a + cy * b + y1 * c, (w0 + (w1 - w0) * k) / 2, color);
  }
}
function broadTree(g: G, trunk: string, shades: string[], flowers: boolean) {
  const tips: number[][] = [];
  for (const d of [-1, 1]) limb(g, [350 + d * 58, 705, 350 + d * 10, 680, 350, 610], 8, 26, trunk);
  limb(g, [350, 705, 312, 560, 350, 440], 62, 36, trunk);
  limb(g, [336, 690, 308, 560, 338, 455], 9, 4, '#ffffff1c');
  for (const [ex, ey] of [[160, 370], [200, 250], [300, 180], [420, 170], [510, 260], [540, 380], [260, 330], [440, 320], [350, 260]]) {
    const x = ex + rand(-25, 25), y = ey + rand(-20, 20), mx = (350 + x) / 2, my = (455 + y) / 2;
    limb(g, [350, 460, mx + rand(-20, 20), my + rand(10, 60), x, y], 23, 6, trunk);
    tips.push([x, y]);
    for (let j = 0; j < 2; j++) {
      const tx = x + rand(-85, 85), ty = y + rand(-65, 50);
      limb(g, [mx, my + 20, (mx + tx) / 2, ty + 25, tx, ty], 8, 2, trunk);
      tips.push([tx, ty]);
    }
  }
  shades.forEach((color, layer) => {
    for (const [x, y] of tips) for (let i = 0; i < 46 - layer * 12; i++) {
      const a = rand(0, 6.3), r = Math.sqrt(Math.random()) * (62 - layer * 10);
      const px = x + Math.cos(a) * r - layer * 6, py = y + Math.sin(a) * r * 0.75 - layer * 9;
      if (flowers) {
        const s = rand(3, 5);
        for (let k = 0; k < 5; k++) dot(g, px + Math.cos(k * 1.26 + a) * s, py + Math.sin(k * 1.26 + a) * s, s * 0.8, color);
        dot(g, px, py, s * 0.45, '#ffa426');
      } else oval(g, px, py, rand(7, 11), rand(3.5, 5.5), color, a);
    }
  });
}
export function sideTrees(season: string, trunk: string) {
  return [0, 1].map(side => {
    const c = document.createElement('canvas');
    c.width = c.height = 700;
    const g = c.getContext('2d')!;
    if (season === 'winter' || season === 'noel') {
      for (const [dx, scale] of [[side ? -205 : 205, 0.58], [side ? 150 : -150, 0.44], [0, 1]]) {
        g.save(); g.translate(350 + dx, 700); g.scale(scale, scale); g.translate(-350, -700);
        pineTree(g, season === 'noel' && scale === 1);
        g.restore();
      }
    } else broadTree(g, trunk, SHADES[season === 'tet' && side ? 'gold' : season], season === 'spring' || season === 'tet');
    return c;
  });
}
