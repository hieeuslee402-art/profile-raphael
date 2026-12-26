import { Directive, ElementRef, inject } from '@angular/core';
@Directive({ selector: '[tilt]', host: { '(pointermove)': 'move($event)', '(pointerleave)': 'reset()' } })
export class TiltDirective {
  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  move(e: PointerEvent) {
    if (e.pointerType !== 'mouse') return;
    const r = this.el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    this.el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg) scale(1.015)`;
    this.el.style.setProperty('--mx', x * 100 + '%');
    this.el.style.setProperty('--my', y * 100 + '%');
  }
  reset() { this.el.style.transform = ''; }
}
