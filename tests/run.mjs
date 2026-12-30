// Compares Dutch written with and without the skill. Needs Node 18+ and the Claude Code command `claude`.
// node tests/run.mjs [model]
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { randomInt } from 'node:crypto';

const here = new URL('.', import.meta.url);
const read = (p) => readFileSync(new URL(p, here), 'utf8');
const model = process.argv[2] || 'claude-opus-5-6';
const texts = JSON.parse(read('texts.json'));
const systems = {
  plain: 'Translate the text into Dutch.',
  careful: 'Translate the text into short, clear and natural Dutch, as a native speaker from the Netherlands would write it. Keep all important information.',
  skill: read('../skills/dutch-writing/SKILL.md') + '\n\n--- schrijver.md ---\n' + read('../skills/dutch-writing/schrijver.md'),
};

function ask(system, prompt) {
  return new Promise((resolve, reject) => {
    const p = spawn('claude', ['-p', '--model', model, '--system-prompt', system, '--tools', '', '--no-session-persistence'], { cwd: tmpdir(), timeout: 90000 });
    let out = '', err = '';
    p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (err += d));
    p.on('error', reject);
    p.on('close', (c) => (c === 0 ? resolve(out) : reject(new Error(err || out || `exit ${c}`))));
    p.stdin.end(prompt);
  });
}

const jobs = texts.flatMap((t) => Object.keys(systems).map((how) => ({ t, how })));
const rows = [];
async function worker() {
  for (let j; (j = jobs.shift()); ) {
    const prompt = `Make a Dutch version of this text. Address the reader as "je".\nWhere it goes: ${j.t.where}\n\n${j.t.en}\n\nWork in the way you were told. You can write down whatever you need for that. Put the final Dutch text between <nl> and </nl>.`;
    const raw = await ask(systems[j.how], prompt);
    const m = raw.match(/<nl>([\s\S]*?)<\/nl>/);
    if (!m) throw new Error(`${j.t.id}/${j.how}: no <nl> in the answer`);
    const nl = m[1].trim();
    rows.push({ id: j.t.id, how: j.how, words: nl.split(/\s+/).length, missing: j.t.keep.filter((k) => !new RegExp(k, 'i').test(nl)), nl });
  }
}
await Promise.all(Array.from({ length: 10 }, worker));

const get = (id, how) => rows.find((r) => r.id === id && r.how === how);
const facts = texts.reduce((n, t) => n + t.keep.length, 0);
const date = new Date().toISOString().slice(0, 10);
const cell = (s) => s.replace(/\|/g, '\\|').replace(/\s*\n+\s*/g, '<br>');
let md = `# Results\n\nModel: ${model}. Date: ${date}. One run, ${texts.length} texts.\n\n| | Words | Facts kept |\n|---|--:|--:|\n`;
md += `| English source | ${texts.reduce((n, t) => n + t.en.split(/\s+/).length, 0)} | |\n`;
for (const how of Object.keys(systems)) {
  const r = rows.filter((x) => x.how === how);
  md += `| ${how} | ${r.reduce((n, x) => n + x.words, 0)} | ${facts - r.reduce((n, x) => n + x.missing.length, 0)} of ${facts} |\n`;
}
for (const t of texts) {
  md += `\n## ${t.id}\n\n${t.en}\n\n| | Dutch |\n|---|---|\n`;
  for (const how of Object.keys(systems)) { const r = get(t.id, how); md += `| ${how} | ${cell(r.nl)}${r.missing.length ? ` **(not found: ${r.missing.map((x) => '`' + x.split('|')[0] + '`').join(', ')})**` : ''} |\n`; }
}
// The blind form compares the skill with the careful prompt, in random order.
const key = {};
let blind = '# Which one would a Dutch person write?\n\nChoose A, B or neither for each text. Open key.json only when you are done.\n';
texts.forEach((t, i) => {
  const pair = randomInt(2) ? ['skill', 'careful'] : ['careful', 'skill'];
  key[i + 1] = { A: pair[0], B: pair[1] };
  blind += `\n## ${i + 1}. ${t.where}\n\n**A**\n\n${get(t.id, pair[0]).nl}\n\n**B**\n\n${get(t.id, pair[1]).nl}\n`;
});
const dir = new URL(`results/${date}/`, here);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL('results.md', dir), md);
writeFileSync(new URL('blind.md', dir), blind);
writeFileSync(new URL('key.json', dir), JSON.stringify(key, null, 1) + '\n');
console.log(md.split('\n## ')[0]);
console.log('missing:', JSON.stringify(rows.filter((r) => r.missing.length).map(({ id, how, missing }) => ({ id, how, missing }))));
