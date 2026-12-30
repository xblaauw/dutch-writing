// Makes the texts for the game: English sources, and a Dutch version with and without the skill, ten at a time.
// Needs Node 18+ and the Claude Code command `claude`. Goes on where it stopped.
// node tests/make-texts.mjs [model]
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';

const here = new URL('.', import.meta.url);
const read = (p) => readFileSync(new URL(p, here), 'utf8');
const model = process.argv[2] || 'claude-haiku-5-5';
const WANTED = 300, SIZE = 10, AT_ONCE = 20;
const file = new URL('game-texts.json', here);
const save = () => writeFileSync(file, JSON.stringify(all, null, 1) + '\n');
const all = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { made: new Date().toISOString().slice(0, 10), model, texts: [] };

const PLACES = ['a web shop: product pages, cart and checkout', 'a web shop: delivery, returns and warranty', 'error messages in apps', 'sign-up, login and password screens', 'settings and privacy options in an app', 'push notifications and text messages from an app', 'subscription, trial and cancellation pages', 'invoices, reminders and payment messages', 'a tool for software developers: error messages, release notes, short docs', 'a cloud or hosting dashboard for system administrators', 'the website of a municipality', 'a hospital, dentist or general practitioner', 'a school or university', 'a sports club or gym', 'a restaurant, café or bakery', 'a hotel, campsite or holiday home', 'public transport and airlines', 'a housing corporation or landlord', 'an energy or water company', 'a bank or insurance company', 'job vacancies and messages to applicants', 'internal messages to colleagues at an office', 'emails from a small company to a customer', 'manuals and safety instructions for household devices', 'a museum, theatre or festival', 'a charity or volunteer organisation', 'About pages and home pages of small local companies', 'a course or training company', 'a data dashboard or business software: labels, empty states and help texts', 'community rules, moderation and frequently asked questions'];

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
if (all.texts.length < WANTED) await pool(PLACES.filter((p) => !all.texts.some((t) => t.place === p)).map((place) => async () => {
  const out = await ask('You write realistic English texts, as companies and organisations publish them.', `Write ${SIZE + 2} short English texts for: ${place}.

Make them as different as possible: other companies, situations and kinds of text (help text, message, paragraph, notice, email body). Each has 20 to 65 words. Use made-up names for companies and people.

Write them as many websites really do: one to three concrete facts, conditions, amounts or steps, wrapped in politeness, enthusiasm, reassurance and explanation of what the reader already knows. Two examples of that style:
- Collaboration is better together! Invite your teammates to join your workspace by entering their email address below. They will receive an invitation link that is valid for 7 days.
- In order to keep improving our services, we will be performing scheduled maintenance on Sunday 14 March between 2:00 AM and 6:00 AM. During this time, the portal will be temporarily unavailable. We apologise for any inconvenience this may cause.

Give each text like this, and nothing else:
<item><where>a description of the place where the text appears, in English, at most 12 words, such as: banner on top of a customer portal</where><waar>that description in Dutch, such as: Balk bovenaan een klantportaal</waar><en>the text</en></item>`);
  const items = [...out.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => ({ place, where: tag(m[1], 'where'), waar: tag(m[1], 'waar'), en: tag(m[1], 'en') })).filter((t) => t.where && t.waar && t.en && t.waar.split(/\s+/).length <= 14 && !/[.!?]./.test(t.waar));
  if (items.length < SIZE) throw new Error(`${place}: ${items.length} texts`);
  for (const t of items.slice(0, SIZE)) all.texts.push({ id: `${PLACES.indexOf(place) + 1}-${items.indexOf(t) + 1}`, ...t });
}));

// 2. Both Dutch versions, with the same question. Only the system prompt differs.
const systems = {
  careful: 'Translate the text into short, clear and natural Dutch, as a native speaker from the Netherlands would write it. Keep all important information.',
  skill: read('../skills/dutch-writing/SKILL.md') + '\n\n--- schrijver.md ---\n' + read('../skills/dutch-writing/schrijver.md'),
};
const jobs = [];
for (const how of Object.keys(systems)) for (const place of PLACES) {
  const todo = all.texts.filter((t) => t.place === place && !t[how]);
  if (todo.length) jobs.push(async () => {
    const out = await ask(systems[how], `Make a Dutch version of each text below. They have nothing to do with each other. Address the reader as "je".

${todo.map((t, i) => `<text n="${i + 1}" place="${t.where.replace(/"/g, "'")}">\n${t.en}\n</text>`).join('\n\n')}

The place is only for you to know. Work through the texts one by one, in the way you were told. You can write down whatever you need for that. Put the final Dutch text of each between <nl n="1"> and </nl>, with its own number.`);
    for (const [, n, nl] of out.matchAll(/<nl n="(\d+)">([\s\S]*?)<\/nl>/g)) if (todo[n - 1] && nl.trim() && !/^(waar|plaats|plek|locatie|place)\b[^\n]*:/i.test(nl.trim())) todo[n - 1][how] = nl.trim();
    if (todo.some((t) => !t[how])) throw new Error(`${place}/${how}: not all texts came back`);
  });
}
await pool(jobs);
all.texts.sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
save();
const words = (k) => all.texts.reduce((n, t) => n + (t[k]?.split(/\s+/).length ?? 0), 0);
console.log(`${all.texts.length} texts, ${all.texts.filter((t) => t.skill && t.careful).length} complete. Words: English ${words('en')}, careful ${words('careful')}, skill ${words('skill')}. The same twice: ${all.texts.filter((t) => t.skill === t.careful).length}`);
