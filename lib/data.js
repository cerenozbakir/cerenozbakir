// Boil GitHub's answer down to the few numbers the cards show.
export function boil(user) {
  const cal = user.contributionsCollection.contributionCalendar;
  const days = cal.weeks.flatMap((w) => w.contributionDays).slice(-365).map((d) => [d.date, d.contributionCount]);
  const on = days.filter(([, c]) => c);
  // the profile repo only holds the code that draws these cards, so it does not count
  const size = {};
  for (const r of user.repositories.nodes) if (r.name !== user.login) for (const { size: s, node } of r.languages.edges) size[node.name] = (size[node.name] ?? 0) + s;
  const all = Object.values(size).reduce((a, b) => a + b, 0) || 1;
  const langs = Object.entries(size).sort((a, b) => b[1] - a[1]).map(([name, s]) => ({ name, pct: (100 * s) / all }));
  const last = on.at(-1)?.[0];
  return {
    repos: user.repositories.totalCount, total: on.reduce((a, [, c]) => a + c, 0), days, active: on.length, busiest: Math.max(1, ...on.map(([, c]) => c)), langs,
    last: last ? new Date(last + 'T00:00Z').toLocaleString('en', { day: 'numeric', month: 'short', timeZone: 'UTC' }) : 'never',
  };
}
export const svg = ({ w, h, body, defs = '', css = '' }, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>${title}</title>${css ? `<style>${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>` : ''}<defs>${defs}<clipPath id="card"><rect width="${w}" height="${h}" rx="6"/></clipPath></defs><g clip-path="url(#card)">${body}</g></svg>`;
