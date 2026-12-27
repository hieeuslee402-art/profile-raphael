const rand = (a: number, b: number) => a + Math.random() * (b - a);
const COLORS = ['#ffd23f', '#ff4d6d', '#5ee7ff', '#a6ff5e', '#ff8af0', '#ffffff', '#ff9a2e'];
const color = () => COLORS[Math.floor(Math.random() * COLORS.length)];
interface Spark { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; flash?: boolean }
export class Fireworks {
  private sparks: Spark[] = [];
  private rockets: { x: number; y: number; vx: number; vy: number; top: number }[] = [];
  private wait = 0;
  private turn = 0;
  launch(w: number, h: number, x?: number, y?: number) {
    this.turn++;
    const at = x ?? w * (this.turn % 3 === 0 ? rand(0.25, 0.75) : this.turn % 2 ? rand(0.05, 0.22) : rand(0.78, 0.95));
    const top = y ?? h * rand(0.1, 0.42);
    this.rockets.push({ x: at, y: h, vx: rand(-0.5, 0.5), vy: -Math.sqrt(0.36 * Math.max(40, h - top)), top });
  }
  private burst(x: number, y: number, small: boolean) {
    const kind = Math.floor(rand(0, 3)), first = color(), second = color(), count = small ? 48 : 110;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + rand(-0.05, 0.05);
      const speed = (kind === 1 ? (i % 2 ? 7 : 4) : rand(1.5, kind === 2 ? 5 : 8)) * (small ? 0.7 : 1);
      const life = kind === 2 ? rand(100, 140) : rand(65, 100);
      this.sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life, max: life, color: kind === 2 ? '#ffc94d' : kind === 1 && i % 2 ? second : first });
    }
    this.sparks.push({ x, y, vx: 0, vy: 0, life: 14, max: 14, color: first, flash: true });
  }
  draw(g: CanvasRenderingContext2D, w: number, h: number, dt: number, small: boolean) {
    this.wait -= dt;
    if (this.wait <= 0 && this.sparks.length < (small ? 260 : 900)) {
      this.launch(w, h);
      this.wait = small ? rand(32, 60) : rand(12, 32);
    }
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    const trail = (x: number, y: number, tx: number, ty: number, stroke: string, width: number) => {
      g.strokeStyle = stroke; g.lineWidth = width; g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke();
    };
    this.rockets = this.rockets.filter(r => {
      r.x += r.vx * dt; r.y += r.vy * dt; r.vy += 0.18 * dt;
      trail(r.x, r.y, r.x - r.vx * 4, r.y - r.vy * 4, '#ffe9a8', 3);
      if (r.vy < -1 && r.y > r.top) return true;
      this.burst(r.x, r.y, small);
      return false;
    });
    const drag = Math.pow(0.955, dt);
    this.sparks = this.sparks.filter(s => {
      s.life -= dt;
      if (s.life <= 0) return false;
      const left = s.life / s.max;
      if (s.flash) {
        g.globalAlpha = left * 0.22; g.fillStyle = s.color;
        g.beginPath(); g.arc(s.x, s.y, (small ? 60 : 120) * (1.2 - left), 0, 7); g.fill();
        g.globalAlpha = 1;
        return true;
      }
      s.vx *= drag; s.vy = s.vy * drag + 0.07 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      g.globalAlpha = Math.min(1, left * 1.8);
      trail(s.x, s.y, s.x - s.vx * 7, s.y - s.vy * 7 - 3, s.color, small ? 2.6 : 3.6);
      g.globalAlpha = 1;
      return true;
    });
    g.restore();
  }
}
