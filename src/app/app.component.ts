import { Component, computed, signal, viewChild } from '@angular/core';
import { BackgroundComponent } from './background.component';
import { TiltDirective } from './tilt.directive';
import { IntroComponent } from './intro.component';
import { ClockComponent } from './clock.component';
import { PlayerComponent } from './player.component';
import { ProfileComponent } from './profile.component';
@Component({
  selector: 'app-root',
  imports: [IntroComponent, BackgroundComponent, ClockComponent, PlayerComponent, ProfileComponent, TiltDirective],
  template: `
<app-background />
<app-intro [progress]="progress()" (start)="enter()" />
<main class="layout" [class.on]="entered()" [attr.inert]="entered() ? null : ''"><div class="wrap">
  <app-profile tilt />
  <div class="col">
    <app-clock tilt />
    <app-player tilt (ready)="step()" />
    <nav tilt class="glass connect"><h2 class="wave">@for (c of heading; track $index) {<i [style.--i]="$index">{{ c }}</i>}</h2><div>
      @for (l of links; track l.name) {
        <a class="tile" [style.--c]="l.color" [attr.href]="l.url || null" [attr.aria-label]="l.name">
          @if (l.icon) { <img [src]="'https://cdn.simpleicons.org/' + l.icon + '/white'" alt=""> } @else { <b>&lt;/&gt;</b> }
          <span class="wave">@for (c of l.name.split(''); track $index) {<i [style.--i]="$index">{{ c }}</i>}</span>
        </a>
      }
    </div></nav>
  </div>
</div></main>`,
})
export class AppComponent {
  heading = 'CONNECT'.split('');
  entered = signal(false);
  private done = signal(0);
  private timedOut = signal(false);
  progress = computed(() => (this.timedOut() ? 100 : this.done() * 20));
  private player = viewChild.required(PlayerComponent);
  constructor() {
    const image = (src: string) => new Promise(ok => { const i = new Image(); i.onload = i.onerror = ok; i.src = src; });
    const tasks: Promise<unknown>[] = [image('/clock.webp'), image('/music.webp'), document.fonts.ready, new Promise(ok => setTimeout(ok, 1500))];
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
