// The live preview: `npm start`, then edit any file here. Every save redraws the page.
import { execFile, exec } from 'node:child_process';
import { readFileSync, watch } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.env.PORT) || 4322;
const open = new Set();
let error = '';
let busy = false;
let again = false;

// GitHub is asked at the start and every half hour. Without `gh` or a connection, the last saved numbers stay.
const EVERY = 30 * 60e3;
function refresh() {
  execFile(process.execPath, ['build.js', '--fresh'], { cwd: root, env: { ...process.env, GITHUB_TOKEN: '' } }, (e) => {
    console.log(e ? 'Could not reach GitHub, so this shows the last saved numbers.' : 'Fetched the latest numbers and repos from GitHub.');
    if (!e) build();
  });
}
// Drawing happens in a fresh process each time, so edited files are always read again.
function build() {
  if (busy) { again = true; return; }
  busy = true;
  execFile(process.execPath, ['build.js', '--all'], { cwd: root, env: { ...process.env, GITHUB_TOKEN: '' } }, (e, out, err) => {
    busy = false;
    error = e ? err.trim() || String(e) : '';
    console.log(error || out.trim());
    for (const res of open) res.write('data: redraw\n\n');
    if (again) { again = false; build(); }
  });
}
const page = () => readFileSync(root + 'lib/preview.html', 'utf8');
const body = (look) => new Promise((done) => execFile(process.execPath, ['--input-type=module', '-e', `
  import { readdirSync } from 'node:fs';
  import { ME } from './me.js'; import { readme } from './lib/readme.js'; import { markdown } from './lib/markdown.js';
  import { saved } from './lib/github.js'; import { projects } from './lib/projects.js';
  const looks = readdirSync('looks').filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));
  const look = looks.includes(process.argv[1]) ? process.argv[1] : ME.look;
  console.log(JSON.stringify({ look, looks, chosen: ME.look, html: markdown(readme(ME, look, projects(ME, saved()))) }));`, look], { cwd: root, maxBuffer: 1e7 },
  (e, out, err) => done(e ? { error: err.trim() } : JSON.parse(out))));

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/') return res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(page());
  if (url.pathname === '/saves') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }).write('\n');
    open.add(res);
    return req.on('close', () => open.delete(res));
  }
  if (url.pathname === '/readme') return res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ ...(error ? {} : await body(url.searchParams.get('look') ?? '')), ...(error && { error }) }));
  if (/^\/cards\/[\w-]+\/[\w.-]+\.svg$/.test(url.pathname)) {
    try { return res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'no-store' }).end(readFileSync(root + url.pathname.slice(1))); } catch { /* not drawn */ }
  }
  res.writeHead(404).end('Not found');
});
const address = `http://localhost:${PORT}`;
const show = () => { if (process.argv.includes('--open')) exec(process.platform === 'win32' ? `start "" ${address}` : process.platform === 'darwin' ? `open ${address}` : `xdg-open ${address}`); };
server.on('error', (e) => {
  if (e.code !== 'EADDRINUSE') throw e;
  console.log(`Something is already using ${address}, probably this preview in another window.`);
  show();
});
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Preview: ${address}\nEdit a file and save it. Press Ctrl+C to stop.\n`);
  build();
  refresh();
  setInterval(refresh, EVERY);
  show();
  let wait;
  watch(root, { recursive: true }, (_, file) => {
    if (!file || /^(cards|\.git|node_modules)([\\/]|$)|^(README\.md|data\.json)$/.test(file)) return;
    clearTimeout(wait);
    wait = setTimeout(build, 150);
  });
});
