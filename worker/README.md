# Where the choices go

A Cloudflare Worker that keeps the choices from [the test page](../docs/index.html) in a D1 database. It needs a Cloudflare account. Run this in this folder:

```sh
npx wrangler login
npx wrangler d1 create dutch-writing-picks
```

Put the `database_id` that you get in `wrangler.jsonc`. Then:

```sh
npx wrangler d1 execute dutch-writing-picks --remote --file=schema.sql
npx wrangler deploy
```

Put the address of the Worker in `API` in `tests/game.html`, and run `node tests/game.mjs`.

When you make new texts, give them another `made` in `tests/game-texts.json`, and put it in `TEST` in `wrangler.jsonc` and in `results.sql`. Then old and new choices stay apart.

Everybody can read the totals, at `/badge/picks`, `/badge/players` and `/badge/result`, and of one category with `?category=3`. The rest can only be read with access to the Cloudflare account. To see the results:

```sh
npx wrangler d1 execute dutch-writing-picks --remote --command "$(cat results.sql)"
```

It keeps the choice, the text and feedback somebody wrote, a random number per browser and the time. No name and no IP address.
