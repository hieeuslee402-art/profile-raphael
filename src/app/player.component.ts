import { Component, ElementRef, afterNextRender, computed, output, signal, viewChild } from '@angular/core';
declare const SC: any;
const TRACKS = [
  'https://soundcloud.com/htingale-nigarc/i-really-want-to-stay-at-your',
  'https://soundcloud.com/htingale-nigarc/m-ng-c',
  'https://soundcloud.com/pham-chi-698367095/mono-em-la-kirimi-remix',
];
@Component({
  selector: 'app-player',
  template: `<section class="glass player">
  <iframe #sc class="sc-hidden" title="SoundCloud" allow="autoplay" src="https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Fhtingale-nigarc%2Fi-really-want-to-stay-at-your&auto_play=false"></iframe>
  <div class="now">
    <div class="art" [style.backgroundImage]="art()"></div>
    <div class="meta"><p class="song">{{ title() }}</p><p>{{ artist() }}</p>
      <a [href]="url()" target="_blank" rel="noopener">SoundCloud</a></div>
    <button (click)="liked.set(!liked())" [class.active]="liked()" aria-label="Yêu thích">{{ liked() ? '♥' : '♡' }}</button>
  </div>
  <div class="buttons">
    <div>
      <button (click)="previous()" aria-label="Bài trước"><svg viewBox="0 0 16 16"><path d="M3 2h2v5l8-5v12l-8-5v5H3z"/></svg></button>
      <button class="play" (click)="toggle()" [attr.aria-label]="playing() ? 'Tạm dừng' : 'Phát'"><svg viewBox="0 0 16 16"><path [attr.d]="playing() ? 'M4 2h3v12H4zM9 2h3v12H9z' : 'M4 2l10 6-10 6z'"/></svg></button>
      <button (click)="skip(1)" aria-label="Bài tiếp"><svg viewBox="0 0 16 16"><path d="M13 2h-2v5L3 2v12l8-5v5h2z"/></svg></button>
    </div>
    <input type="range" aria-label="Âm lượng" min="0" max="100" [value]="volume()" [style.--p]="volume() + '%'" (input)="setVolume($event)">
  </div>
  <div class="seek"><span>{{ format(position()) }}</span>
    <input type="range" aria-label="Tua nhạc" min="0" [max]="length()" [value]="position()" [style.--p]="(position() / (length() || 1)) * 100 + '%'" (input)="seek($event)">
    <span>{{ format(length()) }}</span></div>
</section>`,
})
export class PlayerComponent {
  ready = output<void>();
  private frame = viewChild.required<ElementRef<HTMLIFrameElement>>('sc');
  private widget: any;
  private loaded = false;
  private pending = false;
  index = signal(0);
  url = computed(() => TRACKS[this.index()]);
  title = signal('I Really Want to Stay at Your House'); artist = signal('');
  playing = signal(false); liked = signal(false);
  position = signal(0); length = signal(0); volume = signal(60); art = signal('url(/music.gif)');
  constructor() {
    afterNextRender(() => {
      if (typeof SC === 'undefined') { this.ready.emit(); return; }
      const w = (this.widget = SC.Widget(this.frame().nativeElement)), E = SC.Widget.Events;
      w.bind(E.READY, () => {
        this.loaded = true;
        this.refresh();
        if (this.pending) w.play();
        this.ready.emit();
      });
      w.bind(E.PLAY, () => this.playing.set(true));
      w.bind(E.PAUSE, () => this.playing.set(false));
      w.bind(E.PLAY_PROGRESS, (e: any) => this.position.set(e.currentPosition));
      w.bind(E.FINISH, () => this.skip(1));
    });
  }
  private refresh() {
    this.widget.setVolume(this.volume());
    this.widget.getDuration((d: number) => this.length.set(d));
    this.widget.getCurrentSound((s: any) => {
      if (!s) return;
      this.title.set(s.title);
      this.artist.set(s.user?.username ?? '');
      const image = s.artwork_url || s.user?.avatar_url;
      this.art.set(image ? `url(${image.replace('-large', '-t500x500')})` : 'url(/music.gif)');
    });
  }
  skip(step: number) {
    if (!this.loaded) return;
    this.index.set((this.index() + step + TRACKS.length) % TRACKS.length);
    this.playing.set(false); this.liked.set(false); this.position.set(0); this.length.set(0);
    this.title.set('Đang tải'); this.artist.set('');
    this.widget.load(this.url(), { auto_play: true, callback: () => { this.refresh(); this.widget.play(); } });
  }
  previous() { if (this.position() > 3000) this.jump(0); else this.skip(-1); }
  play() { this.pending = true; if (this.loaded) this.widget.play(); }
  toggle() { this.widget?.toggle(); }
  jump(ms: number) { this.widget?.seekTo(ms); }
  seek(e: Event) { this.jump(+(e.target as HTMLInputElement).value); }
  setVolume(e: Event) { const v = +(e.target as HTMLInputElement).value; this.volume.set(v); this.widget?.setVolume(v); }
  format(ms: number) { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
}
