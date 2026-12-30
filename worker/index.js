// Receives one choice or one message at a time from the test page, and keeps it. It only writes: nothing can be read here.
const SITE = 'https://xblaauw.github.io';
const WHO = {
  test: (v) => /^\d{4}-\d\d-\d\d$/.test(v),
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

export default {
  async fetch(request, env) {
    const site = env.SITE ?? SITE;
    const headers = { 'Access-Control-Allow-Origin': site, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
    const reply = (status) => new Response(null, { status, headers });
    if (request.headers.get('Origin') !== site) return reply(403);
    if (request.method === 'OPTIONS') return reply(204);
    if (request.method !== 'POST') return reply(405);
    // The address is only used to count, and is not kept.
    const { success } = await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'none' });
    if (!success) return reply(429);

    const raw = await request.text();
    if (raw.length > 8000) return reply(413);
    let c;
    try { c = JSON.parse(raw); } catch { return reply(400); }
    const has = (fields) => c && typeof c === 'object' && Object.entries(fields).every(([k, ok]) => typeof c[k] === 'string' && ok(c[k]));

    if (new URL(request.url).pathname === '/feedback') {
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
