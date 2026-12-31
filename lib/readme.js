// Fill README.template.md with one look's cards.
import { readFileSync } from 'node:fs';
import { esc } from './kit.js';
export function readme(ME, look, projects) {
  const pic = (f, alt, w) => `<img src="./cards/${look}/${f}.svg" width="${w}" alt="${esc(alt)}">`;
  const cards = projects.map((p) => {
    const img = pic(`project-${p.id}`, `${p.id} (${p.status}): ${p.text}`, '370');
    return p.url ? `<a href="${p.url}">${img}</a>` : img;
  });
  const rows = [];
  while (cards.length) rows.push(cards.splice(0, 2).join(' '));
  const parts = {
    profile: pic('profile', `${ME.first} ${ME.last}, ${ME.role}, ${ME.degree} at ${ME.place}`, '100%'),
    year: pic('year', 'My GitHub contributions over the last year, one mark per active day', '100%'),
    languages: pic('languages', 'The programming languages across my public repositories', '100%'),
    projects: `<p align="center">\n${rows.join('\n')}\n</p>`,
  };
  const template = readFileSync(new URL('../README.template.md', import.meta.url), 'utf8').replace(/\r/g, '');
  return template.replace(/\{\{(\w+)\}\}/g, (whole, name) => parts[name] ?? whole);
}
