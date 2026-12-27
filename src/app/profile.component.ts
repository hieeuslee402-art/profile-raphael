import { Component, computed, inject, signal } from '@angular/core';
import { DISCORD_ID, Lanyard, activityImage, avatarUrl, badgesOf, clanUrl, decorationUrl } from './discord';
import { MarkdownPipe } from './markdown.pipe';
const CDN = 'https://cdn.discordapp.com';
const LINKS: Record<string, (c: any) => string> = {
  github: c => 'https://github.com/' + c.name,
  steam: c => 'https://steamcommunity.com/profiles/' + c.id,
  twitter: c => 'https://x.com/' + c.name,
  spotify: c => 'https://open.spotify.com/user/' + c.id,
  facebook: c => 'https://facebook.com/' + c.id,
  instagram: c => 'https://instagram.com/' + c.name,
  youtube: c => 'https://youtube.com/channel/' + c.id,
  twitch: c => 'https://twitch.tv/' + c.name,
  tiktok: c => 'https://tiktok.com/@' + c.name,
  paypal: () => '',
};
const ICONS: Record<string, string> = { github: 'github/white', steam: 'steam/white', twitter: 'x/1d9bf0', tiktok: 'tiktok/white', roblox: 'roblox/white', epicgames: 'epicgames/white', battlenet: 'battledotnet', 'amazon-music': 'amazonmusic' };
Object.assign(LINKS, {
  reddit: (c: any) => 'https://reddit.com/u/' + c.name,
  bluesky: (c: any) => 'https://bsky.app/profile/' + c.name,
  domain: (c: any) => 'https://' + c.name,
  ebay: (c: any) => 'https://ebay.com/usr/' + c.name,
  roblox: (c: any) => 'https://roblox.com/users/' + c.id + '/profile',
});
@Component({
  selector: 'app-profile',
  imports: [MarkdownPipe],
  template: `
<section class="card">
  <div class="banner" [style.backgroundImage]="banner()"></div>
  <div class="inner">
    <div class="top">
      <div class="avatar"><img [src]="avatar()" alt="Avatar">@if (decoration(); as d) { <img class="deco" [src]="d" alt=""> }</div>
      <span class="status"><i [class]="status()"></i>{{ labels[status()] }}</span>
    </div>
    <h1>{{ user()?.global_name || user()?.username || 'RAPHAEL' }}
      @if (user()?.primary_guild; as g) { @if (g.tag) { <span class="chip"><img [src]="clan(g)" alt="">{{ g.tag }}</span> } }</h1>
    @if (user(); as u) { <p class="handle">&#64;{{ u.username }} <b>•</b> {{ u.global_name || u.username }}
      @if (lanyard.data()?.active_on_discord_desktop) { <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 4h18v12H3zM8 21h8M12 16v5"/></svg> }
      @if (lanyard.data()?.active_on_discord_mobile) { <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M7 3h10v18H7zM11 18h2"/></svg> }</p> }
    <div class="badges">@for (b of badges(); track b.src) { <img [src]="b.src" [title]="b.name" [alt]="b.name"> }</div>
    <p class="note">{{ note() }}</p>
    <h2 class="label">About me</h2>
    <div class="md" [innerHTML]="about() | md"></div>
    @for (a of activities(); track $index) {
      <div class="activity">@if (a.image) { <img [src]="a.image" alt=""> }<div><p><b>{{ a.name }}</b></p><p>{{ a.details }}</p><p>{{ a.state }}</p></div></div>
    }
    <h2 class="label">Connections</h2>
    <div class="conns">@for (c of connections(); track c.key) { <a [attr.href]="c.url || null" [title]="c.name" target="_blank" rel="noopener"><img [src]="c.icon" [alt]="c.type[0]"></a> }</div>
    @if (!connections().length) { <p class="md">Chưa có liên kết công khai.</p> }
    @if (lanyard.missing()) { <p class="note">Chưa lấy được trạng thái. Hãy vào discord.gg/lanyard.</p> }
    <a class="message" [href]="profileUrl" target="_blank" rel="noopener">Send a message</a>
  </div>
</section>`,
})
export class ProfileComponent {
  lanyard = inject(Lanyard);
  profileUrl = 'https://discord.com/users/' + DISCORD_ID;
  clan = clanUrl;
  labels: Record<string, string> = { online: 'Online', idle: 'Idle', dnd: 'Do Not Disturb', offline: 'Offline' };
  private extra = signal<any>(null);
  constructor() {
    fetch('https://dcdn.dstn.to/profile/' + DISCORD_ID)
      .then(r => (r.ok ? r.json() : null)).then(d => this.extra.set(d)).catch(() => {});
  }
  user = computed(() => this.lanyard.data()?.discord_user ?? this.extra()?.user);
  status = computed(() => this.lanyard.data()?.discord_status ?? 'offline');
  avatar = computed(() => avatarUrl(this.user()));
  decoration = computed(() => decorationUrl(this.user()));
  banner = computed(() => {
    const u = this.extra()?.user;
    return u?.banner ? `url(${CDN}/banners/${u.id}/${u.banner}.${u.banner.startsWith('a_') ? 'gif' : 'png'}?size=600)` : 'url(/cover.jpg)';
  });
  badges = computed<{ name: string; src: string }[]>(() =>
    this.extra()?.badges?.map((b: any) => ({ name: b.description, src: `${CDN}/badge-icons/${b.icon}.png` })) ?? badgesOf(this.user()?.public_flags));
  connections = computed(() => ((this.extra()?.connected_accounts ?? []) as any[])
    .map(c => ({ key: c.type + c.id, type: c.type, name: c.name, url: LINKS[c.type]?.(c) ?? '', icon: 'https://cdn.simpleicons.org/' + (ICONS[c.type] ?? c.type) })));
  note = computed(() => this.lanyard.data()?.activities.find(a => a.type === 4)?.state || this.user()?.global_name || 'RAPHAEL');
  activities = computed(() => (this.lanyard.data()?.activities ?? []).filter(a => a.type !== 4)
    .map(a => ({ name: a.name, details: a.details, state: a.state, image: activityImage(a) })));
  about = computed(() => this.lanyard.data()?.kv?.['about'] || this.extra()?.user_profile?.bio || this.extra()?.user?.bio || this.profileUrl);
}
