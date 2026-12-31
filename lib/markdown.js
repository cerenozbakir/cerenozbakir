// Just enough GitHub Markdown for the local preview. GitHub does the real rendering.
import { esc } from './kit.js';
const keep = [];
const inline = (s) => {
  const stash = (html) => `\u0000${keep.push(html) - 1}\u0000`;
  return esc(s.replace(/`([^`]+)`/g, (_, c) => stash(`<code>${esc(c)}</code>`)).replace(/<\/?[a-z][^>]*>/gi, stash))
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img alt="$1" src="$2">')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*\n]+)\*/g, '<i>$1</i>')
    .replace(/\u0000(\d+)\u0000/g, (_, i) => keep[i]);
};
export function markdown(src) {
  keep.length = 0;
  return src.trim().split(/\n\s*\n/).map((block) => {
    const rows = block.split('\n');
    const h = block.match(/^(#{1,6}) (.*)$/);
    if (h) return `<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`;
    if (/^(-{3,}|\*{3,})$/.test(block)) return '<hr>';
    if (rows.every((r) => /^[-*] /.test(r))) return `<ul>${rows.map((r) => `<li>${inline(r.slice(2))}</li>`).join('')}</ul>`;
    if (rows.length > 1 && /^\|?[\s:|-]+\|[\s:|-]*$/.test(rows[1])) { const [head, , ...body] = rows.map((r) => r.replace(/^\||\|$/g, '').split('|').map((c) => inline(c.trim()))); return `<table><tr>${head.map((c) => `<th>${c}</th>`).join('')}</tr>${body.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`; }
    if (/^<(p|div|h\d|table|details)\b/i.test(block)) return block;
    return `<p>${rows.map(inline).join('<br>')}</p>`;
  }).join('\n');
}
