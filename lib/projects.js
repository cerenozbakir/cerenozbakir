// Which projects the README shows. GitHub decides, and me.js can add to it or overrule it.
//   - A new public repo appears by itself as soon as it has a description.
//   - A repo that is deleted, made private or renamed takes its old card with it.
//   - The text is the repo's description, unless me.js gives its own.
//   - The status is a topic such as `status-training`, then me.js, then the date of the last push.
const ART = [
  ['stars', /galax|astro|space|planet|cosmo|redshift|telescope/],
  ['scales', /\blaw|legal|legislation|court|policy/],
  ['feather', /poe(m|t)|rhyme|verse|literature|novel|writing/],
  ['letter', /document|invoice|extraction|pdf|ocr|\bform\b/],
  ['wave', /speech|audio|voice|music|sound/],
  ['chart', /evaluat|benchmark|factual|faithful|statistic|dataset|forecast|dashboard/],
  ['moon', /turkish|türk|translat|multilingual|language/],
];
export const artFor = (words) => ART.find(([, like]) => like.test(words.toLowerCase()))?.[0] ?? 'code';
const day = (iso) => new Date(iso).toLocaleString('en', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export function projects(ME, user) {
  const repos = new Map(user.repositories.nodes.map((r) => [r.name.toLowerCase(), r]));
  const hidden = new Set([ME.login, ...(ME.hide ?? [])].map((s) => s.toLowerCase()));
  const fromRepo = (r, mine = {}) => {
    const topics = r.repositoryTopics.nodes.map((n) => n.topic.name);
    const topic = topics.find((t) => t.startsWith('status-'))?.slice(7).replace(/-/g, ' ');
    const typed = mine.status === 'planned' ? '' : mine.status;
    return {
      id: r.name, url: r.url, text: (mine.status === 'planned' ? r.description || mine.text : mine.text || r.description) || '',
      art: mine.art || artFor([r.name, r.description, ...topics].join(' ')),
      status: r.isArchived ? 'archived' : topic || typed || `updated ${day(r.pushedAt ?? r.createdAt)}`,
    };
  };
  const listed = [], planned = [], named = new Set();
  for (const p of ME.projects) {
    const r = repos.get(p.id.toLowerCase());
    named.add(p.id.toLowerCase());
    if (hidden.has(p.id.toLowerCase())) continue;
    if (r) listed.push(fromRepo(r, p));
    else if (p.status === 'planned') planned.push({ ...p, art: p.art || artFor(`${p.id} ${p.text}`), url: '' });
  }
  const fresh = [...repos.values()].filter((r) => r.description && !r.isArchived && !named.has(r.name.toLowerCase()) && !hidden.has(r.name.toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((r) => fromRepo(r));
  return [...listed, ...fresh, ...planned];
}
