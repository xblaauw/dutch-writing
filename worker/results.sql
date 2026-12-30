SELECT test, pick, COUNT(*) AS picks, COUNT(DISTINCT player) AS players FROM picks WHERE peeked = 0 GROUP BY test, pick;
SELECT text, SUM(pick = 'skill') AS skill, SUM(pick = 'careful') AS careful, SUM(pick = 'geen') AS neither FROM picks WHERE peeked = 0 GROUP BY test, text ORDER BY careful + neither - skill DESC LIMIT 20;
SELECT text, own FROM picks WHERE own <> '' ORDER BY at DESC LIMIT 50;
SELECT at, text, message FROM feedback ORDER BY at DESC LIMIT 50;
