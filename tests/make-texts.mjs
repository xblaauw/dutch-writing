// Makes the texts for the game: English sources, and a Dutch version with and without the skill, ten at a time.
// Needs Node 18+ and the Claude Code command `claude`. Goes on where it stopped.
// node tests/make-texts.mjs [model]
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';

const here = new URL('.', import.meta.url);
const read = (p) => readFileSync(new URL(p, here), 'utf8');
const model = process.argv[2] || 'claude-haiku-5-5';
const EACH = 30, SIZE = 10, AT_ONCE = 20;
const file = new URL('game-texts.json', here);
const save = () => writeFileSync(file, JSON.stringify(all, null, 1) + '\n');
const today = new Date().toISOString().slice(0, 10);
// `made` names the test. Make it another one when the texts change, so that old and new choices stay apart.
const all = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { made: today, model, texts: [] };

const POLITE = `Write them as many companies really do: one to three concrete facts, conditions, amounts or steps, wrapped in politeness, enthusiasm, reassurance and explanation of what the reader already knows. Two examples of that style:
- Collaboration is better together! Invite your teammates to join your workspace by entering their email address below. They will receive an invitation link that is valid for 7 days.
- In order to keep improving our services, we will be performing scheduled maintenance on Sunday 14 March between 2:00 AM and 6:00 AM. During this time, the portal will be temporarily unavailable. We apologise for any inconvenience this may cause.`;
const PLAIN = 'Write them as such texts really are when nobody is selling anything: matter-of-fact, by somebody who knows the subject, each with its own details. No slogans, no enthusiasm, no thanks for reading.';
const STIFF = 'Write all of them in Dutch, as AI assistants often do: grammatically correct, but stiff and wordy, with English sentence structure, translated expressions, afterthoughts and explanation that nobody needs. Do not exaggerate: it has to look like text that somebody really published.';

// Each category has three kinds of place, with ten texts for each.
const CATEGORIES = [
  { name: 'Websites en reclame', style: POLITE, places: ['a web shop: product pages, cart and checkout', 'a hotel, campsite or holiday home', 'About pages and home pages of small local companies'] },
  { name: 'Meldingen en schermen', style: POLITE, places: ['error messages in apps', 'sign-up, login and password screens', 'a data dashboard or business software: labels, empty states and help texts'] },
  { name: 'Mail van bedrijven', style: POLITE, places: ['invoices, reminders and payment messages', 'emails from a small company to a customer', 'job vacancies and messages to applicants'] },
  { name: 'Overheid, zorg en onderwijs', style: POLITE, places: ['the website of a municipality', 'a hospital, dentist or general practitioner', 'a school or university'] },
  { name: 'Voorwaarden en regels', style: POLITE, places: ['a web shop: delivery, returns and warranty', 'subscription, trial and cancellation pages', 'community rules, moderation and frequently asked questions'] },
  { name: 'Techniek', style: PLAIN, places: ['documentation and README files of software projects', 'release notes, bug reports and pull request descriptions', 'procedures and incident reports of system administrators'] },
  { name: 'Collega\'s onder elkaar', style: PLAIN, places: ['chat messages between colleagues at work', 'emails between colleagues about planning, decisions and problems', 'minutes and action points of meetings'] },
  { name: 'Nieuws en artikelen', style: PLAIN, places: ['short news items in a regional newspaper', 'paragraphs from articles about science, nature and history', 'paragraphs from background articles about economy, work and housing'] },
  { name: 'Rapporten en beleid', style: PLAIN, places: ['paragraphs from a research or advisory report', 'paragraphs from a policy document of a municipality or company', 'summaries, conclusions and project proposals'] },
  { name: 'Stroef Nederlands', style: STIFF, dutch: true, places: ['pages and help texts of websites and apps', 'emails and letters', 'paragraphs from articles, reports and manuals'] },
];

function ask(system, prompt) {
  return new Promise((resolve, reject) => {
    const p = spawn('claude', ['-p', '--model', model, '--system-prompt', system, '--tools', '', '--no-session-persistence'], { cwd: tmpdir(), timeout: 120000 });
    let out = '', err = '';
    p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (err += d));
    p.on('error', reject);
    p.on('close', (c) => (c === 0 ? resolve(out) : reject(new Error((err || out || `exit ${c}`).slice(0, 200)))));
    p.stdin.end(prompt);
  });
}
async function pool(jobs) {
  let failed = 0;
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let j; (j = jobs.shift()); ) try { await j(); save(); } catch (e) { failed++; console.log('failed:', e.message); }
  }));
  return failed;
}
const tag = (s, name) => s.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`))?.[1].trim();

// 1. The sources, one kind of place per call, so that they differ.
await pool(CATEGORIES.flatMap((c, ci) => c.places.map((place, pi) => ({ c, ci, place, pi }))).filter(({ place }) => !all.texts.some((t) => t.place === place)).map(({ c, ci, place, pi }) => async () => {
  const out = await ask('You write realistic texts, as companies, organisations and people write them.', `Write ${SIZE + 2} short ${c.dutch ? 'Dutch' : 'English'} texts for: ${place}.

Make them as different as possible: other subjects, situations and kinds of text. Each has 20 to 70 words. Use made-up names for companies and people.

${c.style}

Give each text like this, and nothing else:
<item><where>a description of the place where the text appears, in English, at most 12 words, such as: banner on top of a customer portal</where><waar>that description in Dutch, such as: Balk bovenaan een klantportaal</waar><en>the text</en></item>`);
  const items = [...out.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => ({ place, where: tag(m[1], 'where'), waar: tag(m[1], 'waar'), en: tag(m[1], 'en') })).filter((t) => t.where && t.waar && t.en && t.waar.split(/\s+/).length <= 14 && !/[.!?]\s/.test(t.waar));
  if (items.length < SIZE) throw new Error(`${place}: ${items.length} texts`);
  // The number of the category comes first: worker/ counts by it.
  items.slice(0, SIZE).forEach((t, i) => all.texts.push({ id: `${ci + 1}-${pi * SIZE + i + 1}`, ...t }));
}));

// 2. Both Dutch versions, with the same question. Only the system prompt differs.
const skill = read('../skills/dutch-writing/SKILL.md') + '\n\n--- schrijver.md ---\n' + read('../skills/dutch-writing/schrijver.md');
const careful = (what) => `${what} short, clear and natural Dutch, as a native speaker from the Netherlands would write it. Keep all important information.`;
const jobs = [];
for (const how of ['careful', 'skill']) for (const c of CATEGORIES) for (const place of c.places) {
  const todo = all.texts.filter((t) => t.place === place && !t[how]);
  const system = how === 'skill' ? skill : careful(c.dutch ? 'Rewrite the text in' : 'Translate the text into');
  if (todo.length) jobs.push(async () => {
    const out = await ask(system, `${c.dutch ? 'Rewrite each Dutch text below, so that it is good Dutch.' : 'Make a Dutch version of each text below.'} They have nothing to do with each other. Address the reader, if there is one, as "je".

${todo.map((t, i) => `<text n="${i + 1}" place="${t.where.replace(/"/g, "'")}">\n${t.en}\n</text>`).join('\n\n')}

The place is only for you to know. Work through the texts one by one, in the way you were told. You can write down whatever you need for that. Put the final Dutch text of each between <nl n="1"> and </nl>, with its own number.`);
    for (const [, n, nl] of out.matchAll(/<nl n="(\d+)">([\s\S]*?)<\/nl>/g)) if (todo[n - 1] && nl.trim() && !/^(waar|plaats|plek|locatie|place)\b[^\n]*:/i.test(nl.trim())) todo[n - 1][how] = nl.trim();
    if (todo.some((t) => !t[how])) throw new Error(`${place}/${how}: not all texts came back`);
  });
}
await pool(jobs);
all.categories = CATEGORIES.map((c) => c.name);
all.texts.sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
save();
const words = (k, list) => list.reduce((n, t) => n + (t[k]?.split(/\s+/).length ?? 0), 0);
console.log(`${all.texts.length} of ${CATEGORIES.length * EACH} texts, ${all.texts.filter((t) => t.skill && t.careful).length} complete. Words: source, careful, skill`);
CATEGORIES.forEach((c, i) => { const l = all.texts.filter((t) => t.id.startsWith(`${i + 1}-`)); console.log(`${c.name}: ${words('en', l)}, ${words('careful', l)}, ${words('skill', l)}`); });
