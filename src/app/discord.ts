import { Injectable, signal } from '@angular/core';
export const DISCORD_ID = '1176455837485649923';
const CDN = 'https://cdn.discordapp.com';
export interface Activity {
  type: number; name: string; details?: string; state?: string; application_id?: string;
  emoji?: { id?: string; name: string; animated?: boolean }; assets?: { large_image?: string };
}
export interface User {
  id: string; username: string; global_name?: string; avatar?: string; public_flags?: number;
  avatar_decoration_data?: { asset: string } | null;
  primary_guild?: { tag?: string; badge?: string; identity_guild_id?: string } | null;
}
export interface Presence {
  discord_status: string; discord_user: User; activities: Activity[]; kv?: Record<string, string>;
  active_on_discord_desktop: boolean; active_on_discord_mobile: boolean; active_on_discord_web: boolean;
}
export const avatarUrl = (u?: User) => u?.avatar
  ? `${CDN}/avatars/${u.id}/${u.avatar}.${u.avatar.startsWith('a_') ? 'gif' : 'webp'}?size=256`
  : `${CDN}/embed/avatars/${Number((BigInt(DISCORD_ID) >> 22n) % 6n)}.png`;
export const decorationUrl = (u?: User) => u?.avatar_decoration_data
  ? `${CDN}/avatar-decoration-presets/${u.avatar_decoration_data.asset}.png?size=256` : null;
export const emojiUrl = (id: string, animated?: boolean) => `${CDN}/emojis/${id}.${animated ? 'gif' : 'png'}`;
export const clanUrl = (g: NonNullable<User['primary_guild']>) => `${CDN}/clan-badges/${g.identity_guild_id}/${g.badge}.png`;
export function activityImage(a: Activity) {
  const img = a.assets?.large_image;
  if (!img) return null;
  if (img.startsWith('mp:')) return `https://media.discordapp.net/${img.slice(3)}`;
  if (img.startsWith('spotify:')) return `https://i.scdn.co/image/${img.slice(8)}`;
  return `${CDN}/app-assets/${a.application_id}/${img}.png`;
}
const BADGES: [number, string, string][] = [
  [64, 'HypeSquad Bravery', '8a88d63823d8a71cd5e390baa45efa02'],
  [128, 'HypeSquad Brilliance', '011940fd013da3f7fb926e4a1cd2e618'],
  [256, 'HypeSquad Balance', '3aa41de486fa12454c3761e8e223442e'],
  [512, 'Early Supporter', '7060786766c9c840eb3019e725d2b358'],
  [4194304, 'Active Developer', '6bdc42827a38498929a4920da12695d9'],
];
export const badgesOf = (flags = 0) => BADGES.filter(b => flags & b[0]).map(b => ({ name: b[1], src: `${CDN}/badge-icons/${b[2]}.png` }));

@Injectable({ providedIn: 'root' })
export class Lanyard {
  readonly data = signal<Presence | null>(null);
  readonly missing = signal(false);
  private retry = 1000;
  constructor() { this.connect(); }
  private connect() {
    const ws = new WebSocket('wss://api.lanyard.rest/socket');
    let beat = 0;
    ws.onmessage = ({ data }) => {
      const msg = JSON.parse(data);
      if (msg.op === 1) {
        ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: DISCORD_ID } }));
        beat = window.setInterval(() => ws.send('{"op":3}'), msg.d.heartbeat_interval);
      } else if (msg.op === 0) {
        const ok = !!msg.d?.discord_user;
        if (ok) { this.data.set(msg.d); this.retry = 1000; }
        this.missing.set(!ok);
      }
    };
    ws.onclose = () => {
      clearInterval(beat);
      if (!this.data()) this.missing.set(true);
      setTimeout(() => this.connect(), this.retry);
      this.retry = Math.min(this.retry * 2, 30000);
    };
  }
}
