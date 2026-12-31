// Your public repos and contributions, asked from GitHub or read from the last saved answer.
import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const root = fileURLToPath(new URL('..', import.meta.url));
const FILE = root + 'data.json';
const QUERY = 'lib/query.graphql';
const check = (answer) => {
  if (!answer.data?.user || answer.errors) throw new Error('GitHub sent no numbers: ' + JSON.stringify(answer.errors ?? answer).slice(0, 400));
  return answer.data.user;
};
export const saved = () => check(JSON.parse(readFileSync(FILE, 'utf8')));

async function withToken(login) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'user-agent': 'readme-cards' },
    body: JSON.stringify({ query: readFileSync(root + QUERY, 'utf8'), variables: { login } }),
    signal: AbortSignal.timeout(20000),
  });
  return res.json();
}
// On your own computer: the `gh` command you are already signed in to.
async function withGh(login) {
  const { stdout } = await promisify(execFile)('gh', ['api', 'graphql', '-f', `login=${login}`, '-F', `query=@${QUERY}`], { cwd: root, maxBuffer: 1e7, timeout: 20000 });
  return JSON.parse(stdout);
}
export async function live(login) {
  if (process.env.GITHUB_TOKEN) {
    for (let left = 2; ; left--) {
      try { return check(await withToken(login)); } catch (e) { if (!left) throw e; await new Promise((r) => setTimeout(r, 4000)); }
    }
  }
  const answer = await withGh(login);
  const user = check(answer);
  writeFileSync(FILE, JSON.stringify(answer));
  return user;
}
