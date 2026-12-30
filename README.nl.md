![Een klomp in een tekstballon](docs/logo.svg)

# dutch-writing

Een skill waarmee AI kort, direct en natuurlijk Nederlands schrijft. Gebruik hem om teksten te schrijven, te vertalen of te herschrijven.

[Read this in English](README.md)

[![Aantal keuzes in de test](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fpicks%3Flang%3Dnl)](https://xblaauw.github.io/dutch-writing/) [![Aantal spelers](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fplayers%3Flang%3Dnl)](https://xblaauw.github.io/dutch-writing/) [![Uitslag van de test](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Flang%3Dnl)](https://xblaauw.github.io/dutch-writing/)

| Zo niet | Zo wel |
|---|---|
| Vul in wie vrijwilligers kunnen bellen als er haast bij is. Vul je niets in, dan zien ze jouw nummer. | Telefoonnummer bij spoed |
| Is er niets veranderd, dan staat dat hier, met de datum van de laatste wijziging. | Er is niets veranderd sinds 12 december. |

## Waarom deze skill bestaat

AI schrijft Nederlands dat grammaticaal klopt en toch niet klinkt als een Nederlander. De zinsbouw is Engels, achter een zin hangt nog een kanttekening en de tekst legt uit wat je al ziet.

We maakten dutch-writing nadat een collega de teksten in een app niet begreep. Het uitgangspunt is respect voor de lezer: schrijf kort en kom ter zake.

## Installeren

```sh
npx skills add xblaauw/dutch-writing
```

Of als plugin, in Claude Code:

```
/plugin install dutch-writing --marketplace xblaauw/dutch-writing
```

Of kopieer de map `skills/dutch-writing` naar de map waar je AI-programma skills zoekt. Voor Claude Code is dat `.claude/skills/`.

Vraag daarna bijvoorbeeld:

> Gebruik dutch-writing en maak een Nederlandse versie van deze pagina.

## Hoe het werkt

1. De AI vraagt zich bij elk onderdeel af wat er misgaat als het er niet staat. Gaat er niets mis, dan wordt het geschrapt.
2. Hij schrijft de tekst vanuit de lijst die overblijft en kijkt niet terug naar de Engelse zinnen. De schrijfregels beginnen met de vraag "Wat zou een Nederlander zeggen in het Nederlands?"
3. Hij controleert of de betekenis nog klopt.
4. Je krijgt de tekst met een lijst van wat er geschrapt is.

## Waarom niet een bestaande skill

In december 2026 hebben we eerst gezocht naar een skill die dit al deed. Deze vonden we:

- [dutch-native](https://github.com/brunocous/dutch-native) pakt Nederlands aan dat vertaald klinkt en kwam het dichtst in de buurt. De skill kiest standaard voor Belgisch-Nederlands en raadt aan om vaker woordjes als "even" en "wel" te gebruiken. Wij zochten Nederlands uit Nederland met zo min mogelijk woorden.
- [ontslop](https://github.com/bkogel/ontslop) haalt AI-clichés uit teksten en webdesign. De uitleg over samenstellingen en woordvolgorde is goed.
- [dutch-humanizer](https://github.com/fridzema/claude-skills) herschrijft een tekst en behoudt standaard de hele inhoud. Wij willen juist schrappen.
- [ontslopper](https://github.com/masharawi/ontslopper) haalt AI-clichés uit mails, posts en brieven.
- [dutch-style-guide](https://github.com/lboshuizen/dutch-style-guide) geeft algemene schrijfregels, vooral tegen Engels jargon en lange zinnen.

Deze skills verbeteren vooral zinnen. dutch-writing beslist eerst wat er moet staan.

## Test

We lieten Claude Opus 5.6 van dertien Engelse teksten op drie manieren een Nederlandse versie maken, elk één keer:

| | Woorden | Feiten behouden |
|---|--:|--:|
| "Vertaal de tekst naar het Nederlands" | 462 | 36 van 36 |
| Een prompt die om kort, duidelijk en natuurlijk Nederlands vraagt | 411 | 36 van 36 |
| dutch-writing | 312 | 36 van 36 |

In de meeste eerdere runs liet dutch-writing één feit weg: dat je een collega via het e-mailadres uitnodigt. We hebben een deel van deze teksten ook gebruikt om de skill te verbeteren. Een script telt woorden en zoekt feiten, maar weet niet welke tekst beter leest. Daarvoor is er een [blind formulier](tests/results/2026-12-30/blind.md) voor een Nederlandse lezer. Bekijk [alle teksten](tests/results/2026-12-30/results.md) of draai de test zelf met Claude Code en Node.js 18 of nieuwer:

```sh
node tests/run.mjs
```

### Help mee met testen

[Kies de beste tekst](https://xblaauw.github.io/dutch-writing/): je ziet twee teksten en kiest de tekst die een Nederlander zou schrijven. De ene is gemaakt met de skill, de andere met een korte prompt die om natuurlijk Nederlands vraagt. Eén keuze helpt al en er zijn er ongeveer 300. We bewaren je keuzes zonder je naam.

Er zijn tien soorten teksten. Hieronder staat hoe vaak spelers dutch-writing kiezen boven een gewone prompt, zonder te weten welke tekst van wie is. De cijfers zijn live en een uitslag verschijnt na 30 keuzes. Het totaal bovenaan deze pagina verschijnt na 100 keuzes.

| Soort tekst | Gekozen |
|---|---|
| Websites en reclame | ![Uitslag: Websites en reclame](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D1%26lang%3Dnl) |
| Meldingen en schermen | ![Uitslag: Meldingen en schermen](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D2%26lang%3Dnl) |
| Mail van bedrijven | ![Uitslag: Mail van bedrijven](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D3%26lang%3Dnl) |
| Overheid, zorg en onderwijs | ![Uitslag: Overheid, zorg en onderwijs](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D4%26lang%3Dnl) |
| Voorwaarden en regels | ![Uitslag: Voorwaarden en regels](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D5%26lang%3Dnl) |
| Techniek | ![Uitslag: Techniek](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D6%26lang%3Dnl) |
| Collega's onder elkaar | ![Uitslag: Collega's onder elkaar](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D7%26lang%3Dnl) |
| Nieuws en artikelen | ![Uitslag: Nieuws en artikelen](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D8%26lang%3Dnl) |
| Rapporten en beleid | ![Uitslag: Rapporten en beleid](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D9%26lang%3Dnl) |
| Stroef Nederlands | ![Uitslag: Stroef Nederlands](https://img.shields.io/endpoint?url=https%3A%2F%2Fdutch-writing-picks.xblaauw-cloudflare.workers.dev%2Fbadge%2Fresult%3Fcategory%3D10%26lang%3Dnl) |

Claude Haiku 5.5 schreef deze teksten. In [tests/make-texts.mjs](tests/make-texts.mjs) staat hoe, en [worker/](worker) ontvangt de keuzes.

## Wat je niet moet verwachten

- **Bewijs dat het altijd beter is.** We hebben dutch-writing alleen getest op een klein aantal teksten met één lezer.
- **Een oordeel over begrijpelijkheid.** AI kan niet beoordelen of een mens de tekst begrijpt. Laat een belangrijke tekst dus door iemand lezen.
- **Belgisch-Nederlands.** De skill is gemaakt voor Nederlands uit Nederland.

## Bijdragen

Kwam er een zin uit die geen Nederlander zou zeggen? Meld hem met een betere versie in een [issue](https://github.com/xblaauw/dutch-writing/issues).

## Licentie

[MIT](LICENSE)
