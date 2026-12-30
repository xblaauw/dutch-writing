// Receives one choice or one message at a time from the test page, and keeps it.
// The only thing that can be read here are the totals, for the badges in the README.
const SITE = 'https://xblaauw.github.io';
const WHO = {
  test: (v) => /^\d{4}-\d\d-\d\d[a-z]?$/.test(v),
  text: (v) => /^\d{1,2}-\d{1,2}$/.test(v),
  player: (v) => /^[0-9a-f-]{36}$/.test(v),
};
// Feedback is about the text on the screen, or was written at the score.
const NOTE = { ...WHO, text: (v) => v === 'score' || WHO.text(v), message: () => true };
const CHOICE = {
  ...WHO,
  pick: (v) => ['skill', 'careful', 'geen'].includes(v),
  left: (v) => ['skill', 'careful'].includes(v),
};

// A percentage of a few choices says nothing, and would steer the people who still have to choose.
const ENOUGH = 100, ENOUGH_IN_CATEGORY = 30;
const WORDS = {
  en: { picks: 'choices', players: 'players', result: 'result', wait: (n) => `after ${n} choices`, skill: 'dutch-writing', careful: 'plain prompt', geen: 'neither' },
  nl: { picks: 'keuzes', players: 'spelers', result: 'uitslag', wait: (n) => `na ${n} keuzes`, skill: 'dutch-writing', careful: 'gewone prompt', geen: 'geen van beide' },
};

/** Totals of the current test, or of one category in it, in the form that shields.io makes a badge of: https://shields.io/badges/endpoint-badge */
async function badge(url, env) {
  const name = url.pathname.slice('/badge/'.length), w = WORDS[url.searchParams.get('lang') === 'nl' ? 'nl' : 'en'];
  const category = url.searchParams.get('category') ?? '', enough = category ? ENOUGH_IN_CATEGORY : ENOUGH;
  if (!['picks', 'players', 'result'].includes(name) || !/^\d{0,2}$/.test(category)) return new Response(null, { status: 404 });
  const n = await env.DB.prepare(`SELECT COUNT(*) AS picks, COUNT(DISTINCT player) AS players, SUM(pick = 'skill') AS skill, SUM(pick = 'careful') AS careful, SUM(pick = 'geen') AS geen
    FROM picks WHERE test = ? AND peeked = 0 AND text LIKE ?`).bind(env.TEST, category ? `${category}-%` : '%').first();
  const message = name !== 'result' ? String(n[name])
    : n.picks < enough ? w.wait(enough) : ['skill', 'careful', 'geen'].map((k) => `${w[k]} ${Math.round((100 * n[k]) / n.picks)}%`).join(', ');
  return Response.json({ schemaVersion: 1, label: category && name === 'result' ? `${n.picks} ${w.picks}` : w[name], message, color: '2f6f73' }, { headers: { 'Cache-Control': 'public, max-age=300' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), ip = request.headers.get('CF-Connecting-IP') ?? 'none';
    if (request.method === 'GET' && url.pathname.startsWith('/badge/')) {
      const { success } = await env.LIMIT.limit({ key: `badge ${ip}` });
      return success ? badge(url, env) : new Response(null, { status: 429 });
    }
    const site = env.SITE ?? SITE;
    const headers = { 'Access-Control-Allow-Origin': site, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
    const reply = (status) => new Response(null, { status, headers });
    if (request.headers.get('Origin') !== site) return reply(403);
    if (request.method === 'OPTIONS') return reply(204);
    if (request.method !== 'POST') return reply(405);
    // The address is only used to count, and is not kept.
    const { success } = await env.LIMIT.limit({ key: ip });
    if (!success) return reply(429);

    const raw = await request.text();
    if (raw.length > 8000) return reply(413);
    let c;
    try { c = JSON.parse(raw); } catch { return reply(400); }
    const has = (fields) => c && typeof c === 'object' && Object.entries(fields).every(([k, ok]) => typeof c[k] === 'string' && ok(c[k]));

    if (url.pathname === '/feedback') {
      if (!has(NOTE)) return reply(400);
      const message = c.message.trim().slice(0, 2000);
      // It comes in while somebody types: the last one counts, and what they take out is gone here too.
      await (message
        ? env.DB.prepare(`INSERT INTO feedback (test, text, player, message) VALUES (?, ?, ?, ?)
            ON CONFLICT (test, text, player) DO UPDATE SET message = excluded.message, at = CURRENT_TIMESTAMP`).bind(c.test, c.text, c.player, message)
        : env.DB.prepare('DELETE FROM feedback WHERE test = ? AND text = ? AND player = ?').bind(c.test, c.text, c.player)).run();
      return reply(204);
    }

    if (!has(CHOICE)) return reply(400);
    const own = typeof c.own === 'string' ? c.own.trim().slice(0, 600) : '';

    // Who changes their mind has one answer: the last.
    await env.DB.prepare(`INSERT INTO picks (test, text, player, pick, left_side, own, peeked) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (test, text, player) DO UPDATE SET pick = excluded.pick, own = excluded.own`)
      .bind(c.test, c.text, c.player, c.pick, c.left, own, c.peeked === true ? 1 : 0).run();
    return reply(204);
  },
};
