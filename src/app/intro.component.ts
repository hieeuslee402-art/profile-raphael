import { Component, OnDestroy, computed, inject, input, output, signal } from '@angular/core';
import { currentSeason } from './background.component';
import { Lanyard, avatarUrl } from './discord';
const SEASONS: Record<string, string[]> = {
  spring: ['#ff9ec4', 'Chào mùa xuân'], summer: ['#5ee6c8', 'Chào mùa hạ'], autumn: ['#ff9a3c', 'Chào mùa thu'], winter: ['#9fd4ff', 'Chào mùa đông'],
  tet: ['#ffd23f', 'Chúc mừng năm mới'], noel: ['#ff5a5a', 'Giáng sinh an lành'], trungthu: ['#ffd76a', 'Trung thu vui vẻ'],
};
@Component({
  selector: 'app-intro',
  template: `
@if (!gone()) {
  <div class="veil" [class.leaving]="leaving()" [style.--accent]="season[0]">
    <div>
      <div class="orbit">
        <svg viewBox="0 0 200 200"><circle class="rail" cx="100" cy="100" r="96"/><circle class="fill" cx="100" cy="100" r="96" pathLength="100" [attr.stroke-dasharray]="shown() + ' 100'"/></svg>
        <i></i>
        <img [src]="avatar()" alt="Avatar">
      </div>
      <h1>@for (c of name; track $index) {<b [style.--i]="$index">{{ c }}</b>}</h1>
      <p class="greet">{{ season[1] }}</p>
      <div class="status">
        @if (shown() < 100) {
          <p class="pct">{{ shown() }}<small>%</small></p>
          <p class="msg">{{ message() }}</p>
        } @else {
          <button class="go" (click)="go()">Xem profile</button>
          <p class="msg">Bật âm thanh để nghe nhạc</p>
        }
      </div>
    </div>
  </div>
}`,
  styles: `
.veil { position: fixed; inset: 0; z-index: 10; display: grid; place-items: center; text-align: center; background: radial-gradient(circle, #000000b3, #000000f0 75%); }
.leaving { animation: leave .9s ease-in-out forwards; pointer-events: none; }
.orbit { position: relative; width: 210px; height: 210px; margin: 0 auto 30px; }
svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
circle { fill: none; stroke-width: 4; }
.rail { stroke: #ffffff1f; }
.fill { stroke: var(--accent); stroke-linecap: round; filter: drop-shadow(0 0 6px var(--accent)); }
.orbit i { position: absolute; inset: -16px; border-radius: 50%; border: 1px dashed #ffffff40; animation: spin 9s linear infinite; }
.orbit i::after { content: ''; position: absolute; top: -5px; left: 50%; width: 10px; height: 10px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 16px 5px var(--accent); }
.orbit img { position: absolute; top: 20px; left: 20px; width: 170px; height: 170px; border-radius: 50%; object-fit: cover; animation: breathe 3s ease-in-out infinite; }
h1 { font: italic 800 46px 'Playfair Display', serif; letter-spacing: .18em; }
h1 b { display: inline-block; animation: rise .7s both, glow 2.4s ease-in-out infinite; animation-delay: calc(var(--i) * .1s); }
.greet { margin-top: 4px; color: var(--accent); font-size: 13px; font-weight: 600; letter-spacing: .3em; text-transform: uppercase; }
.status { height: 100px; margin-top: 24px; }
.pct { font: 700 42px Roboto, sans-serif; font-variant-numeric: tabular-nums; }
.pct small { font-size: 18px; }
.msg { margin-top: 10px; font-size: 13px; color: #ffffff99; }
.go { padding: 15px 52px; border-radius: 999px; background: #fff; color: #000; font-weight: 800; animation: pulse 1.6s infinite; transition: background .2s; }
.go:hover { background: var(--accent); }
@media (max-width: 640px) { .orbit { width: 170px; height: 170px; } .orbit img { top: 16px; left: 16px; width: 138px; height: 138px; } h1 { font-size: 36px; } }
@keyframes leave { from { clip-path: circle(150% at 50% 50%); } to { clip-path: circle(0% at 50% 50%); } }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes breathe { 50% { transform: scale(1.05); } }
@keyframes rise { from { opacity: 0; transform: translateY(20px); } }
@keyframes glow { 50% { text-shadow: 0 0 20px var(--accent); } }
@keyframes pulse { from { box-shadow: 0 0 0 0 var(--accent); } to { box-shadow: 0 0 0 22px transparent; } }`,
})
export class IntroComponent implements OnDestroy {
  progress = input.required<number>();
  start = output<void>();
  shown = signal(0); leaving = signal(false); gone = signal(false);
  name = 'RAPHAEL'.split('');
  season = SEASONS[currentSeason()];
  private lanyard = inject(Lanyard);
  avatar = computed(() => avatarUrl(this.lanyard.data()?.discord_user));
  message = computed(() => this.shown() < 40 ? 'Đang vẽ khung cảnh' : this.shown() < 75 ? 'Đang tải hình ảnh' : 'Đang chuẩn bị nhạc');
  private timer = setInterval(() => { if (this.shown() < this.progress()) this.shown.update(v => v + 1); }, 20);
  go() { this.leaving.set(true); this.start.emit(); setTimeout(() => this.gone.set(true), 900); }
  ngOnDestroy() { clearInterval(this.timer); }
}
