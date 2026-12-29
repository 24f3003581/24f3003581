// Run from repository root. Offline by default. Node.js 22+ required.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { refresh } from './data.mjs';
import { about, bio, card, projectHeading, contactButton, labHeading, labSection, labCard } from './cards.mjs';
import { stats, contributions, runs } from './charts.mjs';
import { esc } from './draw.mjs';
import { stack, stackAlt } from './motion.mjs';
import { hero, footer } from './sequence.mjs';

const read = f => readFileSync(f, 'utf8').replaceAll('\r\n', '\n');
const projects = JSON.parse(read('scripts/projects.json'));
const groups = JSON.parse(read('scripts/labs.json'));
const labs = groups.flatMap(g => g.items);
const snapshot = 'scripts/snapshot.json';
const d = process.argv.includes('--refresh') ? await refresh() : JSON.parse(read(snapshot));
const files = new Map();
const root = 'assets/grid/';
const gh = 'https://github.com/24f3003581/';

const contacts = [
  ['Live App', 'https://24f3003581.github.io/hetc-front-page-generator/', 'live-app'],
  ['LinkedIn', 'https://linkedin.com/in/ankitguptacse', 'linkedin'],
  ['Unstop', 'https://unstop.com/u/ankitgup20500', 'unstop'],
];

const buttons = contacts
  .map(([label, url, slug], i) => {
    const base = root + slug;
    for (const small of [false, true]) {
      files.set(base + (small ? '-small' : '') + '.svg', contactButton(label, i, small));
    }
    return `<a href="${url}"><picture><source media="(max-width: 640px)" srcset="./${base}-small.svg"><img src="./${base}.svg" width="${i === 1 ? 34 : 33}%" alt="${label}"></picture></a>`;
  })
  .join('');

const identity = 'Ankit Gupta · Computer Science & Data Science undergraduate at HETC & IIT Madras · @24f3003581';

const wide = new Set(['hero', 'about', 'stack', 'stats', 'contributions', 'projects', 'apfs', 'labs', 'footer']);
const animated = new Set([...wide, ...projects.map(p => p.id)]);
animated.delete('hero');
for (const group of groups) wide.add('labs-' + group.id);

function picture(id, alt, width = '100%') {
  const mobile = wide.has(id);
  const ext = id === 'hero' ? 'png' : 'svg';
  const motion = id === 'hero' ? '' : animated.has(id) ? '-motion' : null;
  const parts = ['<picture>'];
  const source = (query, file) => parts.push(`  <source media="${query}" srcset="./${root}${id}${file}">`);
  const narrow = '(max-width: 640px)';
  const play = '(prefers-reduced-motion: no-preference)';
  if (mobile) {
    if (motion !== null) source(narrow + ' and ' + play, motion + '-small.svg');
    source(narrow, '-small.' + ext);
  }
  if (motion !== null) source(play, motion + '.svg');
  parts.push(`  <img src="./${root}${id}.${ext}" width="${width}" alt="${esc(alt)}">`, '</picture>');
  return mobile ? parts.join('\n') : parts.map(part => part.trim()).join('');
}

const linked = (url, body) => `<a href="${url}">${body}</a>`;
const pAlt = p => `${p.name} — ${p.description} ${p.stack.join(', ')}. Open repository.`;
const pair = (group, render) => '<p align="center">\n' + group.map(item => render(item)).join('') + '\n</p>';

const catalog = [
  '<a href="./PROFILE.md#research-and-prototypes">' +
    picture('labs', `Research & labs · ${labs.length} highlights. Open details and documentation.`) +
    '</a>',
];

for (const [index, group] of groups.entries()) {
  const id = 'labs-' + group.id;
  for (const small of [false, true]) {
    files.set(root + id + (small ? '-small' : '') + '.svg', labSection(group.title, index, groups.length, small));
  }
  catalog.push(picture(id, group.title));
  for (const item of group.items) {
    files.set(root + 'lab-' + item.id + '.svg', labCard(item));
  }
  for (let i = 0; i < group.items.length; i += 2) {
    catalog.push(
      pair(group.items.slice(i, i + 2), item =>
        linked(item.url, picture('lab-' + item.id, `${item.name} (${item.status}) — ${item.summary}`, '420'))
      )
    );
  }
}

const { best, active } = runs(d);
const languages = Object.entries(d.languages)
  .sort((a, b) => b[1] - a[1])
  .map(([k, v]) => k + ' ' + v)
  .join(', ');
const statsAlt = `${d.count} public non-fork repositories on ${d.asOf}. Primary language counts: ${languages}.`;
const calendarAlt = `${d.start} to ${d.end} · ${d.total} contributions on ${active} days. Longest streak within this calendar: ${best} ${best === 1 ? 'day' : 'days'}.`;

const md = [
  '<!-- Edit scripts/projects.json, scripts/labs.json and scripts/build.mjs, then run node scripts/build.mjs -->',
  picture('hero', identity),
  buttons,
  picture('about', bio.map(([k, v]) => k + ' — ' + v).join(' ')),
  picture('stack', stackAlt),
  picture('stats', statsAlt),
  picture('contributions', calendarAlt),
  picture('projects', 'Selected projects. Each card opens its repository.'),
  linked(gh + projects[0].repo, picture('apfs', pAlt(projects[0]))),
  pair(projects.slice(1, 3), p => linked(gh + p.repo, picture(p.id, pAlt(p), '420'))),
  pair(projects.slice(3, 5), p => linked(gh + p.repo, picture(p.id, pAlt(p), '420'))),
  ...catalog,
  '<a href="./PROFILE.md">' + picture('footer', 'Text version, project links, education and research notes') + '</a>',
]
  .map(block => (block.startsWith('<picture>') || block.startsWith('<a href=') ? '<p align="center">\n' + block + '\n</p>' : block))
  .join('\n\n') + '\n';

const projectDetails = projects
  .map(p => {
    const live = p.id === 'hetc' ? ' · [Live App](https://24f3003581.github.io/hetc-front-page-generator/)' : '';
    return `### [${p.name}](${gh + p.repo})${live}\n\n${p.description}\n\n${p.stack.map(s => '`' + s + '`').join(' ')}`;
  })
  .join('\n\n');

const plain = [
  '# Ankit Gupta',
  'Dual-degree undergraduate pursuing **B.Tech in Computer Science & Engineering** at Hooghly Engineering & Technology College (MAKAUT, 2024–2028 expected) and **BS in Data Science & Applications** at **IIT Madras** (2024–2029 expected; Foundational Level completed Dec 2025). Based in Hooghly, West Bengal, India.',
  'I prefer building systems that are local-first where practical, testable against independent controls, and honest about what the evidence does and does not establish.',
  contacts.map(([label, url]) => `[${label}](${url})`).join(' · ') + ' · [GitHub](https://github.com/24f3003581)',
  stackAlt,
  '## Selected projects',
  projectDetails,
  '## Research and prototypes',
  'Items marked **Research**, **Prototype**, or **Simulation** are documented local/academic works or private repositories, clearly distinguished from shipped production software or public deployments.',
  '### QuantQwen\n\n**Status:** Research (paper-only; no live funds traded)\n\nSix-month evolution of a cost-aware multimodal quantitative research platform comparing deterministic baselines against a compact Qwen 3.5 4B VLM abstention/veto arm. Evaluated 97 fixed asset/strategy/timeframe identities across 1,164 robustness views, 100,373 historical trade rows, 35,405 daily observations, and 5,997 circular block bootstrap replicates. Multiple-testing adjustment shifted the primary 7-day block p-value from `0.020` to `0.445` — transparently establishing no statistically confirmed exploitable edge. Subsequent 10-hour prospective paper runs on Kaggle logged freshness, quote coverage, and abstention decisions.\n\n`Python` `NumPy` `pandas` `scikit-learn` `VectorBT` `Qwen 3.5 4B` `SQLite`',
  '### Multimodal Agentic AI Research RAG\n\n**Status:** Prototype\n\nDocument-grounded research retrieval prototype combining IBM Docling structured PDF/table extraction, LlamaIndex/LangChain orchestration, hybrid dense + BM25 retrieval, and contextual reranking to study token efficiency and source grounding.\n\n`Python` `Docling` `LlamaIndex` `LangChain` `BM25` `Vector Search`',
  '### JeevanNode v4 & ForeverBand\n\n**Status:** Hardware & software prototype (Team ABBOY — Ankit Gupta, Prithwiraj Swarnakar, Soumik Mukherjee)\n\nOffline-first wearable/hub emergency companion built on ESP32-S3 + 38-pin ESP32 hub with MAX30102/MPU6050 bench sensing, BLE/GATT, ESP-NOW, local LAN UDP/TLS escalation, SOS deduplication, and Flutter/SwiftUI apps. Release checks recorded 104 Flutter tests and 8 iOS tests passing plus compiled firmware sketches. Presented ForeverBand at **AURA 2026** (Aliah University, Nov 2026); JeevanNode v4 qualified for **iCONNECT 2027** Round 2. Not a clinically validated medical device.\n\n`ESP32-S3` `C++` `BLE` `ESP-NOW` `Flutter` `Dart` `SwiftUI`',
  '### KrishiShayak\n\n**Status:** Engineering design & cinematic simulation (SFIC East 2026 District shortlist)\n\nProposed narrow-track 4WD ESP32-S3 crop-scouting rover for row-level blight screening in Hooghly farms. Accompanied by a 12-minute, 17,280-frame 24fps Blender Cycles field simulation rendered across multi-session Colab T4 runs with checksum packet recovery.\n\n`ESP32-S3` `Blender` `Python` `PID Control` `Edge CV`',
  '### LLM Agentic Village\n\n**Status:** Prototype (private repo `llm-agentic-village`)\n\nUnity 6/URP 3D town where NavMesh NPCs follow multi-destination routines, board vehicles, and query a Flask + ChromaDB backend with constrained allowed-location validation.\n\n`Unity 6` `C#` `NavMesh` `Flask` `ChromaDB`',
  '### [Bhumisuch KMP](https://github.com/24f3003581/Bhumisuch-KMP)\n\n**Status:** Public repo prototype (Smart India Hackathon 2025)\n\nKotlin Multiplatform & SwiftUI crop-yield prediction prototype pairing Keras/XGBoost regression notebooks with a FastAPI Gemini structured five-field image description endpoint.\n\n`Kotlin` `SwiftUI` `FastAPI` `XGBoost` `Keras`',
  '### Additional coursework & builds\n\n- **Examination Management Portal (IITM MAD2, 2026):** Flask, Vue.js, SQLAlchemy (10 models), Redis/Celery (3 task definitions), JWT RBAC, 6 test definitions.\n- **Trekking Management App (IITM MAD1, 2026):** Flask, SQLAlchemy, SQLite, role-based staff/admin/trekker booking with rollback safeguards.\n- **Cirrus Flight Simulator (Unity/Blender, 2026):** Rigidbody 3-axis flight controller, 6-field avionics HUD, persistent settings.\n- **Udaan Visuals:** React/TypeScript/Vite aerial cinematography portfolio prototype with video lightbox and Cloudflare config.\n- **[Unity2D-Slot-Machine](https://github.com/24f3003581/Unity2D-Slot-Machine):** Public WebGL Unity assignment demonstrating RNG mechanics and prefab animation.',
  '## Recognition, internships & certifications\n\n- **Software Testing Intern** — The Skill Guru Foundation (remote, Jan–Feb 2026; iOS TestFlight QA in a 5-person team).\n- **Selected Intern (Software & Automation Testing)** — Unessa Foundation via Internshala (Jan 2026).\n- **AICTE–EduSkills Certified Virtual Internships:** AI-ML (Google), Cloud GenAI (Google Cloud), Networking (Zscaler), IoT Cloud Engineer (AWS), Cloud Game Dev (AWS), Zero Trust Cloud Security (Zscaler), AI Deployment & Automation (Nov–Dec 2026).\n- **Forage Job Simulations:** HPE, Goldman Sachs, Johnson & Johnson MedTech Robotics, Quantium.\n- **IIT Madras:** Foundational Level in Programming & Data Science (Dec 2025) · Certificate of Excellence — NumPy ML Techniques (Jan 2026).\n- **AWS Academy Graduate:** Cloud Foundations (Jul 2025) · **NPTEL:** Ethics in Engineering Practice (77/100).\n- **Events:** AURA 2026 (ForeverBand demo), SFIC East 2026 (Team ABBOY), iCONNECT 2027 Round 2, Smart India Hackathon 2025, HIT Inter-School Home Automation IoT prize (2023).',
  '## GitHub activity\n\n' + statsAlt + '\n\n' + calendarAlt + '\n\n[Repository directory](./REPOSITORIES.md) · [GitHub contributions](https://github.com/24f3003581#year-list-container)',
  '[Back to the profile](https://github.com/24f3003581)',
].join('\n\n') + '\n';

assert.equal(d.levels.length, (Date.parse(d.end) - Date.parse(d.start)) / 86400000 + 1);
assert(/^[0-4]+$/.test(d.levels) && active <= d.total);
assert.equal(Object.values(d.quarters).reduce((a, b) => a + b, 0), d.count);
assert(Object.values(d.languages).reduce((a, b) => a + b, 0) <= d.count);
assert.equal(projects.length, 5);
assert.equal(new Set(projects.map(p => p.id)).size, projects.length);

for (const small of [false, true]) {
  const suffix = small ? '-small' : '';
  for (const [name, body] of Object.entries({
    about: about(small),
    stack: stack(small),
    stats: stats(d, small),
    contributions: contributions(d, small),
    projects: projectHeading(small),
    apfs: card(projects[0], !small),
    labs: labHeading(labs.length, small),
    footer: footer(small),
  })) {
    files.set(root + name + suffix + '.svg', body);
  }
  const png = readFileSync(root + 'hero' + suffix + '.png');
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.equal(png.readUInt32BE(16), small ? 840 : 1760);
  files.set(root + 'hero' + suffix + '.svg', hero(png, small, identity));
}

for (const [index, p] of projects.entries()) {
  if (index) files.set(root + p.id + '.svg', card(p, false, index));
}

for (const id of animated) {
  for (const suffix of wide.has(id) ? ['', '-small'] : ['']) {
    const key = root + id + suffix + '.svg';
    const art = files.get(key);
    files.set(root + id + '-motion' + suffix + '.svg', art);
    files.set(key, art.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/ style="animation-delay:[^"]*"/g, ''));
  }
}

for (const [, src] of md.matchAll(/(?:src|srcset)="\.\/([^"]+)"/g)) {
  assert(files.has(src) || src.endsWith('.png'), 'Missing referenced asset: ' + src);
}

for (const [pathKey, svgMarkup] of files) {
  if (!pathKey.endsWith('.svg')) continue;
  const clean = svgMarkup.replace(/xlink:href="(?:data:image\/png;base64,[A-Za-z0-9+/=]+|#frame|#active)"/g, '');
  assert(!/<script|foreignObject|href=|@import|url\(|\son\w+=/i.test(clean), 'Unsafe SVG in ' + pathKey);
  assert(!/NaN|undefined/.test(clean), 'NaN/undefined in ' + pathKey);
  if (clean.includes('<style>')) assert(clean.includes('prefers-reduced-motion: no-preference'), 'Missing reduced-motion guard in ' + pathKey);
}

files.set(snapshot, JSON.stringify(d, null, 2) + '\n');
files.set('README.md', md);
files.set('PROFILE.md', plain);
mkdirSync(root, { recursive: true });
for (const [file, body] of files) {
  if (process.argv.includes('--check')) assert.equal(read(file), body, 'Out of date: ' + file);
  else writeFileSync(file, body);
}
console.log(process.argv.includes('--check') ? 'Verified' : 'Built', files.size, 'files and checked both header PNGs.');
console.log(calendarAlt);
