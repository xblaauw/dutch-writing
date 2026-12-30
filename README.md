![A clog in a speech bubble](docs/logo.svg)

# dutch-writing

An agent skill that makes AI write short, direct and natural Dutch. Use it to translate English to Dutch, to write new Dutch text, or as a humanizer for Dutch that sounds like AI.

[Lees dit in het Nederlands](README.nl.md)

[![Number of choices in the test](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fpicks)](https://xblaauw.github.io/dutch-writing/) [![Number of players](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fplayers)](https://xblaauw.github.io/dutch-writing/) [![Result of the test](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult)](https://xblaauw.github.io/dutch-writing/)

## Why this exists

AI writes Dutch that is grammatically correct and still does not sound Dutch. The sentence structure is English, there is an afterthought stuck to the end of each sentence, and the text explains what the reader can already see.

We made this skill after a colleague could not understand the Dutch texts in an app. It starts from respect for the reader: be brief and get to the point. Dutch readers see that as polite.

| | Dutch | In English |
|---|---|---|
| Not this | Vul in wie vrijwilligers kunnen bellen als er haast bij is. Vul je niets in, dan zien ze jouw nummer. | Enter who volunteers can call when it is urgent. If you leave this empty, they will see your number. |
| But this | Telefoonnummer bij spoed | Emergency phone number |

## Install

```sh
npx skills add xblaauw/dutch-writing
```

Or as a plugin, in Claude Code:

```
/plugin install dutch-writing --marketplace xblaauw/dutch-writing
```

Or copy the folder `skills/dutch-writing` to where your agent looks for skills. For Claude Code that is `.claude/skills/`.

Then ask, in any language:

> Use dutch-writing to make a Dutch version of this page.

## How it works

1. The agent asks of every fact: does something go wrong if this is not there? If not, it is cut.
2. It writes the text from the list that is left, without looking back at the English sentences. The writing rules are in Dutch and open with "What would a Dutch person say in Dutch?"
3. It checks that the meaning is still right.
4. You get the text and a list of what was cut, in your own language.

The Dutch version is often much shorter than the original. That is on purpose.

## Why not an existing skill

We looked for one first, in December 2026:

- [dutch-native](https://github.com/brunocous/dutch-native) came closest. It targets Dutch that reads like a translation. It defaults to Belgian Dutch and recommends more particles such as "even" and "wel". We wanted Dutch from the Netherlands in as few words as possible.
- [ontslop](https://github.com/bkogel/ontslop) removes AI clichés from text and web design. It is good on compound words and word order.
- [dutch-humanizer](https://github.com/fridzema/claude-skills) rewrites a text and keeps all of its content by default. We wanted to cut.
- [ontslopper](https://github.com/masharawi/ontslopper) removes AI clichés from emails, posts and letters.
- [dutch-style-guide](https://github.com/lboshuizen/dutch-style-guide) gives general writing rules, mostly against English jargon and long sentences.

These skills mainly improve sentences. dutch-writing first decides what needs to be said.

## Test

We made Dutch versions of thirteen English texts in three ways, once each, with Claude Opus 5.6:

| | Words | Facts kept |
|---|--:|--:|
| "Translate the text into Dutch" | 462 | 36 of 36 |
| A prompt that asks for short, clear and natural Dutch | 411 | 36 of 36 |
| dutch-writing | 312 | 36 of 36 |

In most earlier runs, dutch-writing left out one fact: that you invite a colleague by email address. We also used some of these texts to improve the skill. A script counts words and looks for facts. It cannot tell which text reads better, so there is also a [blind form](tests/results/2026-12-30/blind.md) for a Dutch reader. See [all texts](tests/results/2026-12-30/results.md), or run it yourself with Claude Code and Node.js 18 or later:

```sh
node tests/run.mjs
```

### Do you speak Dutch? Help us test

[Choose the best text](https://xblaauw.github.io/dutch-writing/): you see two Dutch texts and choose the one a Dutch person would write. One is made with the skill, the other with a short prompt that asks for natural Dutch. One choice already helps, and there are about 300. The page is in Dutch, and keeps your choices without your name.

The texts come in ten kinds. This is how often players choose dutch-writing over a plain prompt, without knowing which text is which. The numbers are live, and a result appears after 30 choices. The total, at the top of this page, appears after 100.

| Kind of text | Chosen |
|---|---|
| Websites and advertising | ![Result: Websites and advertising](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D1) |
| Messages and screens | ![Result: Messages and screens](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D2) |
| Email from companies | ![Result: Email from companies](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D3) |
| Government, health care and education | ![Result: Government, health care and education](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D4) |
| Terms and rules | ![Result: Terms and rules](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D5) |
| Technical texts | ![Result: Technical texts](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D6) |
| Between colleagues | ![Result: Between colleagues](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D7) |
| News and articles | ![Result: News and articles](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D8) |
| Reports and policy | ![Result: Reports and policy](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D9) |
| Stiff Dutch that needs a rewrite | ![Result: Stiff Dutch that needs a rewrite](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D10) |

Claude Haiku 5.5 wrote these texts. [tests/make-texts.mjs](tests/make-texts.mjs) shows how, and [worker/](worker) is what receives the choices.

## What not to expect

- **Proof that it is always better.** We tested it on a small number of texts, with one reader.
- **A replacement for a Dutch reader.** AI cannot judge whether people will understand a text. If you do not speak Dutch, have somebody who does read anything important.
- **Belgian Dutch.** The skill is made for Dutch as used in the Netherlands.

## Contributing

Did it write something no Dutch person would say? Open an [issue](https://github.com/xblaauw/dutch-writing/issues) with the sentence and a better version.

## License

[MIT](LICENSE)
