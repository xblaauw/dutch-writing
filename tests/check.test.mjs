// Checks what can be checked without AI: the skill, the texts, the page, the Worker and the links.
// node --test tests/check.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const game = JSON.parse(read('tests/game-texts.json'));

test('the skill can be installed: name, description and the file it points to', () => {
  const [, head] = read('skills/dutch-writing/SKILL.md').match(/^---\n([\s\S]*?)\n---\n/);
  assert.match(head, /^name: dutch-writing$/m);
  const description = head.match(/^description: (.*)$/m)[1];
  assert.ok(description.length > 50 && description.length <= 1024, `${description.length} characters`);
  assert.ok(existsSync(new URL('skills/dutch-writing/schrijver.md', root)));
});

test('the plugin files say the same as the skill', () => {
  const [version] = read('skills/dutch-writing/SKILL.md').match(/(?<=^  version: ")[^"]+/m);
  const [open, claude] = ['plugin.json', '.claude-plugin/plugin.json'].map((f) => JSON.parse(read(f)));
  for (const p of [open, claude]) assert.deepEqual([p.name, p.version, p.description, p.keywords], ['dutch-writing', version, open.description, open.keywords]);
  assert.deepEqual(JSON.parse(read('.claude-plugin/marketplace.json')).plugins, [{ name: 'dutch-writing', source: './' }]);
});

test('every text of the test page has both versions, without remarks of the model', () => {
  assert.equal(new Set(game.texts.map((t) => t.id)).size, game.texts.length);
  game.categories.forEach((name, i) => assert.equal(game.texts.filter((t) => t.id.startsWith(`${i + 1}-`)).length, 30, name));
  for (const t of game.texts) for (const k of ['waar', 'en', 'careful', 'skill']) {
    assert.ok(t[k]?.trim(), `${t.id} ${k}`);
    assert.doesNotMatch(t[k], /^Lijst:|<\/?(nl|text|item)\b/im, `${t.id} ${k}`);
  }
});

test('the page is made from the newest texts', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('tests/game.mjs', root)), '--check']);
});

test('the page, the Worker and the results are about the same test', () => {
  assert.ok(read('worker/wrangler.jsonc').includes(`"TEST": "${game.made}"`));
  assert.ok(read('worker/results.sql').includes(`test = '${game.made}'`));
  for (const f of ['README.md', 'README.nl.md']) game.categories.forEach((_, i) => assert.match(read(f), new RegExp(`category%3D${i + 1}(%26|\\))`), `${f} ${i + 1}`));
});

test('links to files in this repo work', () => {
  for (const f of ['README.md', 'README.nl.md']) assert.ok(existsSync(new URL(read(f).match(/^!\[[^\]]+\]\(([^)]+)\)/)[1], root)), f);
  for (const f of ['logo.svg', 'social.png']) assert.ok(read('docs/index.html').includes(f) && existsSync(new URL(`docs/${f}`, root)), f);
  for (const f of ['README.md', 'README.nl.md', 'CONTRIBUTING.md', 'SECURITY.md', 'worker/README.md'])
    for (const [, to] of read(f).matchAll(/\]\((?!https?:|#|mailto:)([^)#]+)[^)]*\)/g)) assert.ok(existsSync(new URL(to, new URL(f, root))), `${f}: ${to}`);
});

const SITE = 'https://xblaauw.github.io', PLAYER = '11111111-1111-4111-8111-111111111111';
const { default: worker } = await import(`data:text/javascript,${encodeURIComponent(read('worker/index.js'))}`);
/** Runs the Worker with a database that only remembers what it was asked. */
async function ask(path, { body, origin = SITE, method = body === undefined ? 'GET' : 'POST', totals = {}, busy = false } = {}) {
  const asked = [];
  const DB = { prepare: (sql) => ({ bind: (...values) => ({ run: async () => asked.push({ sql, values }), first: async () => { asked.push({ sql, values }); return totals; } }) }) };
  const request = new Request(`https://worker.test${path}`, { method, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });
  // Origin may not be set on a Request by hand in Node.
  const headers = new Map([['origin', origin]]);
  const r = await worker.fetch({ url: request.url, method, text: () => request.text(), headers: { get: (k) => headers.get(k.toLowerCase()) ?? null } }, { DB, TEST: game.made, LIMIT: { limit: async () => ({ success: !busy }) } });
  return { status: r.status, body: r.headers.get('content-type')?.includes('json') ? await r.json() : null, asked };
}
const choice = { test: game.made, text: '3-4', player: PLAYER, pick: 'skill', left: 'careful', own: '', peeked: false };

test('the Worker keeps a choice and feedback', async () => {
  const kept = await ask('/', { body: { ...choice, peeked: true } });
  assert.equal(kept.status, 204);
  assert.deepEqual(kept.asked[0].values, [game.made, '3-4', PLAYER, 'skill', 'careful', '', 1]);
  const note = await ask('/feedback', { body: { ...choice, text: 'score', message: ' Goed ' } });
  assert.deepEqual([note.status, note.asked[0].values.at(-1)], [204, 'Goed']);
  const empty = await ask('/feedback', { body: { ...choice, message: '  ' } });
  assert.match(empty.asked[0].sql, /^DELETE FROM feedback WHERE test = \? AND text = \? AND player = \?$/);
});

test('the Worker refuses everything else, and keeps nothing of it', async () => {
  const cases = [
    [403, '/', { body: choice, origin: 'https://example.com' }], [403, '/', {}], [405, '/', { method: 'PUT' }],
    [400, '/', { body: 'null' }], [400, '/', { body: '{' }], [400, '/', { body: { ...choice, pick: 'x' } }],
    [400, '/', { body: { ...choice, player: "' OR 1=1" } }], [400, '/', { body: { ...choice, text: 'score' } }],
    [400, '/feedback', { body: choice }], [413, '/', { body: 'x'.repeat(8001) }], [429, '/', { body: choice, busy: true }],
    [429, '/badge/picks', { busy: true }], [404, '/badge/feedback', {}], [404, '/badge/result?category=1%25', {}],
  ];
  for (const [status, path, how] of cases) {
    const r = await ask(path, { ...how, origin: 'origin' in how ? how.origin : path === '/' && !Object.keys(how).length ? null : SITE });
    assert.equal(r.status, status, `${path} ${JSON.stringify(how).slice(0, 80)}`);
    assert.equal(r.asked.length, 0);
  }
});

test('a badge shows percentages only after enough choices', async () => {
  const message = async (path, picks) => (await ask(path, { totals: { picks, players: 7, skill: picks / 2, careful: picks / 4, geen: picks / 4 } })).body.message;
  assert.equal(await message('/badge/result', 99), 'after 100 choices');
  assert.equal(await message('/badge/result', 100), 'dutch-writing 50%, plain prompt 25%, neither 25%');
  assert.equal(await message('/badge/result?category=3&lang=nl', 29), 'na 30 keuzes');
  assert.equal(await message('/badge/result?category=3', 32), 'dutch-writing 50%, plain prompt 25%, neither 25%');
  assert.equal(await message('/badge/players', 1), '7');
  assert.equal((await ask('/badge/result?category=1', { totals: { picks: 0 } })).asked[0].values[1], '1-%');
});
