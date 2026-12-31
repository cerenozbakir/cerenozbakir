// Draws the cards and writes README.md.
//   node build.js           the look chosen in me.js
//   node build.js --all     every look in looks/, for the preview
//   node build.js --fresh   ask GitHub first (through `gh`), and remember the answer in data.json
// With GITHUB_TOKEN set, as in the GitHub Action, it always asks GitHub.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { boil, svg } from './lib/data.js';
import { live, saved } from './lib/github.js';
import { esc } from './lib/kit.js';
import { projects } from './lib/projects.js';
import { readme } from './lib/readme.js';
import { ME } from './me.js';

const here = (p) => new URL(p, import.meta.url);
const user = process.env.GITHUB_TOKEN || process.argv.includes('--fresh') ? await live(ME.login) : saved();
const d = boil(user);
const list = projects(ME, user);

const looks = readdirSync(here('looks')).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));
if (!looks.includes(ME.look)) throw new Error(`me.js asks for the look "${ME.look}", but looks/ only has: ${looks.join(', ')}`);
for (const name of process.argv.includes('--all') ? looks : [ME.look]) {
  const look = await import(`./looks/${name}.js`);
  const drawn = new Map();
  const draw = (file, card, title) => drawn.set(`${file}.svg`, svg(card, esc(title)));
  list.forEach((p, i) => draw(`project-${p.id}`, look.project(p, i), `${p.id} (${p.status}): ${p.text}`));
  draw('profile', look.profile(ME, d), `${ME.first} ${ME.last}: ${ME.role}`);
  draw('year', look.year(d), `${d.total} contributions on ${d.active} days this year`);
  draw('languages', look.languages(d), d.langs.slice(0, 6).map((l) => `${l.name} ${Math.round(l.pct)}%`).join(', '));
  mkdirSync(here(`cards/${name}`), { recursive: true });
  for (const [file, picture] of drawn) writeFileSync(here(`cards/${name}/${file}`), picture);
  // cards of projects that are gone
  for (const file of readdirSync(here(`cards/${name}`))) if (file.endsWith('.svg') && !drawn.has(file)) rmSync(here(`cards/${name}/${file}`));
}
writeFileSync(here('README.md'), readme(ME, ME.look, list));
console.log(`README.md uses ${ME.look}: ${d.total} contributions, ${d.active} days, ${d.langs.length} languages, projects: ${list.map((p) => p.id).join(', ')}`);
