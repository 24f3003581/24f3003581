// Generates REPOSITORIES.md from public GitHub repositories for @24f3003581.
import { writeFileSync } from 'node:fs';

const USER = '24f3003581';
const headers = { 'User-Agent': '24f3003581-catalog', Accept: 'application/vnd.github+json' };
if (process.env.GH_TOKEN) headers.Authorization = `Bearer ${process.env.GH_TOKEN}`;

const res = await fetch(`https://api.github.com/users/${USER}/repos?type=owner&per_page=100&sort=pushed`, { headers });
if (!res.ok) throw Error(`GitHub API returned HTTP ${res.status}`);
const repos = await res.json();

const own = repos.filter(r => !r.fork && r.name !== USER && r.name !== 'researcherankit');
const forks = repos.filter(r => r.fork);
const row = r => `| [${r.name}](${r.html_url}) | ${r.language || '—'} | ${r.stargazers_count} | ${r.pushed_at.slice(0, 10)} | ${(r.description || '—').replaceAll('|', '\\|')} |`;

const md = [
  '# Repository Directory',
  `Public repositories for [@${USER}](https://github.com/${USER}), refreshed automatically on ${new Date().toISOString().slice(0, 10)} UTC.`,
  '## Original repositories',
  '| Repository | Language | Stars | Updated | Description |',
  '| --- | --- | ---: | --- | --- |',
  ...own.map(row),
  '## Forks',
  '| Repository | Language | Stars | Updated | Description |',
  '| --- | --- | ---: | --- | --- |',
  ...(forks.length ? forks.map(row) : ['| None yet | — | — | — | — |']),
  '',
  '[Back to profile](./README.md) · [Text profile](./PROFILE.md)',
  '',
].join('\n');

writeFileSync('REPOSITORIES.md', md);
console.log(`Wrote REPOSITORIES.md (${own.length} original, ${forks.length} forks)`);
