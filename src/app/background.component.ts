import { Component, ElementRef, afterNextRender, viewChild } from '@angular/core';
@Component({ selector: 'app-background', template: '<canvas #c></canvas>' })
export class BackgroundComponent {
  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('c');
  constructor() {
    afterNextRender(() => {
      const c = this.canvas().nativeElement, g = c.getContext('2d')!;
      let w = 0, h = 0, mx = 0, my = 0;
      const stars = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), z: 0.3 + Math.random() }));
      const resize = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
      addEventListener('resize', resize);
      addEventListener('pointermove', e => { mx = e.clientX / w - 0.5; my = e.clientY / h - 0.5; });
      resize();
      const draw = (t: number) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = '#fff';
        for (const s of stars) {
          g.globalAlpha = 0.15 + 0.6 * Math.abs(Math.sin(t / 1500 + s.x * 40));
          g.fillRect(s.x * w - mx * s.z * 30, s.y * h * 0.7 - my * s.z * 20, s.z * 1.6, s.z * 1.6);
        }
        for (let z = 1; z <= 30; z++) {
          const k = 1 / (z * 0.12 + 0.4);
          g.globalAlpha = Math.min(0.8, k * 0.6);
          for (let x = -40; x <= 40; x++) {
            const wave = Math.sin(x * 0.25 + t / 1100) + Math.cos(z * 0.35 + t / 900);
            g.fillRect(w / 2 + (x * 90 - mx * 250) * k, h * 0.55 + (220 + wave * 45) * k, 2.4 * k, 2.4 * k);
          }
        }
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    });
  }
}
