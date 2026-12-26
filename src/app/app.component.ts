import { Component, computed, signal, viewChild } from '@angular/core';
import { BackgroundComponent } from './background.component';
import { TiltDirective } from './tilt.directive';
import { ClockComponent } from './clock.component';
import { PlayerComponent } from './player.component';
import { ProfileComponent } from './profile.component';
@Component({
  selector: 'app-root',
  imports: [BackgroundComponent, ClockComponent, PlayerComponent, ProfileComponent, TiltDirective],
  template: `
<app-background />
@if (!entered()) {
  <div class="intro">
    @if (progress() < 100) {
      <div class="loader"><div class="spinner"></div><p>Đang tải {{ progress() }}%</p><div class="track"><i [style.width.%]="progress()"></i></div></div>
    } @else { <button class="enter" (click)="enter()">Xem profile</button> }
  </div>
}
<main class="layout" [class.on]="entered()" [attr.inert]="entered() ? null : ''"><div class="wrap">
  <app-profile tilt />
  <div class="col">
    <app-clock tilt />
    <app-player tilt (ready)="step()" />
    <nav tilt class="glass connect"><h2>CONNECT</h2><div>
      @for (l of links; track l.name) {
        <a class="tile" [style.--c]="l.color" [attr.href]="l.url || null">
          @if (l.icon) { <img [src]="'https://cdn.simpleicons.org/' + l.icon + '/white'" alt=""> } @else { <b>&lt;/&gt;</b> }
          {{ l.name }}
        </a>
      }
    </div></nav>
  </div>
</div></main>`,
})
export class AppComponent {
  entered = signal(false);
  private done = signal(0);
  private timedOut = signal(false);
  progress = computed(() => (this.timedOut() ? 100 : this.done() * 20));
  private player = viewChild.required(PlayerComponent);
  constructor() {
    const image = (src: string) => new Promise(ok => { const i = new Image(); i.onload = i.onerror = ok; i.src = src; });
    const tasks: Promise<unknown>[] = [image('/clock.gif'), image('/music.gif'), document.fonts.ready, new Promise(ok => setTimeout(ok, 1500))];
    tasks.forEach(task => task.then(() => this.step()));
    setTimeout(() => this.timedOut.set(true), 10000);
  }
  step() { this.done.update(n => n + 1); }
  enter() { this.player().play(); this.entered.set(true); }
  links = [
    { name: 'Facebook', icon: 'facebook', color: '#ffffff', url: '' },
    { name: 'Discord', icon: 'discord', color: '#ffffff', url: '' },
    { name: 'Zalo', icon: 'zalo', color: '#ffffff', url: '' },
    { name: 'Project', icon: '', color: '#ffffff', url: '' },
  ];
}
