import { Component, OnDestroy, computed, signal } from '@angular/core';
@Component({
  selector: 'app-clock',
  template: `<section class="glass clock">
  <div class="time">{{ time()[0] }}<span class="side">{{ seconds() }}<b>{{ time()[1] }}</b></span></div>
  <p class="date">{{ weekday() }} &nbsp;·&nbsp; {{ date() }}</p>
</section>`,
})
export class ClockComponent implements OnDestroy {
  private now = signal(new Date());
  private timer = setInterval(() => this.now.set(new Date()), 1000);
  time = computed(() => this.now().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }).split(/\s/));
  seconds = computed(() => String(this.now().getSeconds()).padStart(2, '0'));
  weekday = computed(() => this.now().toLocaleDateString('en-US', { weekday: 'long' }));
  date = computed(() => this.now().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }));
  ngOnDestroy() { clearInterval(this.timer); }
}
