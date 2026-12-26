import { Pipe, PipeTransform } from '@angular/core';
@Pipe({ name: 'md' })
export class MarkdownPipe implements PipeTransform {
  transform(src: string): string {
    const kept: string[] = [];
    const keep = (html: string) => `\u0000${kept.push(html) - 1}\u0000`;
    const link = (url: string, text = url) => keep(`<a href="${url}" target="_blank" rel="noopener">${text}</a>`);
    return src.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
      .replace(/`([^`\n]+)`/g, (_, c) => keep(`<code>${c}</code>`))
      .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, t, u) => link(u, t))
      .replace(/&#60;(a?):\w+:(\d+)&#62;/g, (_, a, id) => keep(`<img class="emoji" alt="" src="https://cdn.discordapp.com/emojis/${id}.${a ? 'gif' : 'png'}">`))
      .replace(/https?:\/\/[^\s<*]+/g, u => link(u))
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/__(.+?)__/g, '<u>$1</u>')
      .replace(/~~(.+?)~~/g, '<s>$1</s>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>')
      .replace(/\u0000(\d+)\u0000/g, (_, i) => kept[+i]);
  }
}
