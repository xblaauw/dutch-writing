# Contributing

Thank you for wanting to help. You can write in Dutch or English.

- **Play the test:** [choose the best text](https://xblaauw.github.io/dutch-writing/). This helps the most, and one choice already counts.
- **A text that does not sound Dutch, or an idea:** open an issue. The source, what the skill wrote and what you would write are enough.
- **A security problem:** see [SECURITY.md](SECURITY.md), and do not open an issue.
- **A change:** fork the repo, make a branch, and open a pull request.

The skill is about language, for any kind of text. Rules for one company, file format or tool belong in your own instructions. Write a rule as what to do, with an example.

## Check your work

```sh
node --test tests/check.test.mjs   # quick, needs only Node.js 18 or later
node tests/run.mjs                 # writes the test texts with and without the skill, needs Claude Code
```

`docs/index.html` is made by `node tests/game.mjs` from `tests/game.html` and `tests/game-texts.json`. Change those, and not the page itself.

What you contribute falls under the [MIT license](LICENSE).
