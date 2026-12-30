// Puts the texts of make-texts.mjs in the page that people play: docs/index.html.
// node tests/game.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const here = new URL('.', import.meta.url);
const read = (p) => readFileSync(new URL(p, here), 'utf8');
const { made, texts } = JSON.parse(read('game-texts.json'));
// Two versions that only differ in a comma are no choice.
const bare = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const rounds = texts.filter((t) => t.skill && t.careful && bare(t.skill) !== bare(t.careful)).map(({ id, waar, skill, careful }) => ({ id, waar, skill, careful }));
const data = JSON.stringify({ test: made, rounds }).replace(/</g, '\\u003c');
mkdirSync(new URL('../docs/', here), { recursive: true });
writeFileSync(new URL('../docs/index.html', here), read('game.html').replace('/*DATA*/null', () => data));
console.log(`docs/index.html: ${rounds.length} of ${texts.length} texts`);
