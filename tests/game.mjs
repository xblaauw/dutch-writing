// Puts the texts of make-texts.mjs in the page that people play: docs/index.html.
// node tests/game.mjs          makes the page
// node tests/game.mjs --check  only says whether the page is up to date
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const here = new URL('.', import.meta.url);
const read = (p) => readFileSync(new URL(p, here), 'utf8');
const { made, texts } = JSON.parse(read('game-texts.json'));
// Two versions that only differ in a comma are no choice.
const bare = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const rounds = texts.filter((t) => t.skill && t.careful && bare(t.skill) !== bare(t.careful)).map(({ id, waar, skill, careful }) => ({ id, waar, skill, careful }));
const data = JSON.stringify({ test: made, rounds }).replace(/</g, '\\u003c');
const page = new URL('../docs/index.html', here), html = read('game.html').replace('/*DATA*/null', () => data);
if (process.argv.includes('--check')) {
  if (readFileSync(page, 'utf8') !== html) { console.error('docs/index.html is old. Run: node tests/game.mjs'); process.exit(1); }
} else {
  mkdirSync(new URL('./', page), { recursive: true });
  writeFileSync(page, html);
}
console.log(`docs/index.html: ${rounds.length} of ${texts.length} texts`);
