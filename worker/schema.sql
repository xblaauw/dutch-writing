-- One row for each text that somebody judged. player is a random number from their browser.
-- peeked: they had already seen which texts are from the skill, so do not count these.
CREATE TABLE IF NOT EXISTS picks (
  test TEXT NOT NULL,
  text TEXT NOT NULL,
  player TEXT NOT NULL,
  pick TEXT NOT NULL,
  left_side TEXT NOT NULL,
  own TEXT NOT NULL DEFAULT '',
  peeked INTEGER NOT NULL DEFAULT 0,
  at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (test, text, player)
);
