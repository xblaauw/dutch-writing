---
name: dutch-writing
description: "Write natural Dutch (Nederlands): translate to Dutch, write new Dutch text, or humanize Dutch that sounds like AI. Use for any Dutch text for a website, app, document or email, for translating English to Dutch, and as a humanizer for Dutch text. Nederlands schrijven, vertalen, herschrijven en verbeteren, zodat de tekst kort, direct en natuurlijk is en niet naar AI of vertaald Engels klinkt."
license: MIT
metadata:
  author: xblaauw
  version: "0.1.1"
---

# Goed Nederlands

Respecteer de lezer: schrijf niet uit wat hij waarschijnlijk al weet en kom meteen ter zake. Engelse teksten gebruiken vaak veel woorden uit beleefdheid. Neem die niet over.

## 1. Kies wat de lezer nodig heeft

Doe dit voordat er iets geschreven wordt. Een schrijver die te veel feiten krijgt, probeert ze allemaal kwijt te kunnen.

Bepaal eerst waar de tekst staat, wie hem leest en wat die lezer daarna moet kunnen doen of beslissen. Vraag dan bij elk feit uit de bron: gaat het mis als dit er niet staat?

- **Nee:** schrap het. Dat geldt voor alles wat de lezer al weet, zelf ziet of vanzelf merkt, en voor geruststellingen, beleefdheden en herhaling.
- **Ja:** zet het in steekwoorden op de lijst voor de schrijver.

Schrap nooit iets over geld, privacy, veiligheid, rechten, termijnen, voorwaarden of wat niet terug te draaien is. Twijfel je daarover, vraag het dan.

Zet ook de aanspreekvorm (je of u) en de vaste woorden van het product op de lijst. Begrijp je de bron zelf niet, vraag dan wat er bedoeld wordt.

Een Nederlandse pagina mag veel korter zijn dan de Engelse en hoeft niet dezelfde alinea's te hebben.

Is de bron al Nederlands, laat dan staan wat goed is en herschrijf de rest.

Schrijf voor elke tekst eerst een regel die begint met `Lijst:` en daarna pas de Nederlandse tekst. Doe dat ook als je veel teksten tegelijk krijgt. Op de lijst staan alleen feiten en wat de lezer kan doen, in Nederlandse steekwoorden.

### Voorbeelden

**Mail van een sportschool**
Bron: Dear member, we hope you are enjoying your workouts! As part of our ongoing efforts to offer you the best experience, the changing rooms will be renovated from 3 to 14 February. During this period, you can shower free of charge at our Zuidpark location by showing your membership card. We appreciate your understanding!
Lijst: kleedkamers dicht 3 t/m 14 februari door verbouwing; gratis douchen bij Zuidpark; ledenpas nodig
Tekst: Van 3 tot en met 14 februari verbouwen we de kleedkamers. Je kunt dan gratis douchen bij onze vestiging Zuidpark. Neem je ledenpas mee.

**Uitleg bij een invulveld**
Bron: Not sure what to enter here? No worries! Your customer number is a unique number that helps us find your details quickly. You can find it in the top right corner of your invoice.
Lijst: staat rechtsboven op de factuur
Tekst: Je klantnummer staat rechtsboven op je factuur.

**Foutmelding**
Bron: Oops! It looks like the file you are trying to upload is too large. Please note that the maximum file size is 10 MB. You may want to compress your file and try again.
Lijst: bestand te groot; maximaal 10 MB
Tekst: Dit bestand is te groot. Kies een bestand van maximaal 10 MB.

**Bericht na een bestelling**
Bron: Thank you so much for your order! We are thrilled to have you as a customer. Your parcel is being packed with care and will be delivered on Tuesday between 9 AM and 12 PM. Not at home? No problem! Our driver will gladly leave it with your neighbours.
Lijst: bezorging dinsdag 9-12 uur; niet thuis: naar de buren
Tekst: Bedankt voor je bestelling. We bezorgen je pakket dinsdag tussen 9.00 en 12.00 uur. Ben je niet thuis, dan geven we het aan de buren.

**Uitnodiging voor een open dag**
Bron: Are you ready to discover your future? We'd love to welcome you to our open day on Saturday 22 March, from 10 AM to 3 PM! Meet our passionate teachers and explore the workshops. Admission is free, but please register in advance as places are limited.
Lijst: open dag zaterdag 22 maart, 10-15 uur; docenten spreken, werkplaatsen bekijken; gratis; vooraf aanmelden, beperkt plaats
Tekst: Kom zaterdag 22 maart tussen 10.00 en 15.00 uur naar onze open dag. Je kunt er docenten spreken en de werkplaatsen bekijken. De toegang is gratis. Meld je vooraf aan, want er is beperkt plaats.

**Aanbieding**
Bron: Great news for garden lovers! Spring is just around the corner, so treat yourself to something special. Enjoy 15% off all garden furniture until 30 April with code TUIN15. Don't miss out!
Lijst: 15% korting op tuinmeubelen; t/m 30 april; code TUIN15
Tekst: Tot en met 30 april krijg je met de code TUIN15 15% korting op alle tuinmeubelen.

## 2. Schrijf de tekst

Lees [schrijver.md](schrijver.md) vlak voordat je schrijft, ook als je dat eerder in het gesprek al deed. Volg die regels.

Schrijf vanuit je lijst en kijk niet terug naar de bron. Bij een vertaling neem je anders de Engelse zinsbouw over. Zet niets in de tekst wat niet op de lijst staat.

Een subagent mag het schrijven overnemen, bijvoorbeeld bij veel teksten tegelijk of een heel lang gesprek. Geef hem dan alleen schrijver.md en de lijst.

## 3. Controleer of de betekenis klopt

Vergelijk de tekst met je lijst en daarna met de bron. Kijk bij de bron alleen naar de betekenis: alles wat ontbreekt, heb je bewust geschrapt. Schrijf een tekst opnieuw als er iets anders staat of als hij op twee manieren te lezen is.

Kun je subagents starten, laat dan bij belangrijke teksten een nieuwe subagent per tekst in één zin vertellen wat er staat. Vraag niet om kritiek of verbeterpunten, want dan komen er steeds woorden bij.

Dit zegt niets over de leesbaarheid. Een AI begrijpt ook zinnen waar een mens op vastloopt. Laat belangrijke teksten daarom lezen door iemand die het project niet kent.

## 4. Lever op

Geef de tekst, met daaronder een korte lijst van wat je hebt geschrapt. Dan kan de gebruiker iets terugzetten.

Praat met de gebruiker in zijn eigen taal, want niet iedereen die deze skill gebruikt, spreekt Nederlands. Spreekt hij het niet, zet dan bij korte teksten wat er staat en raad bij belangrijke teksten een Nederlandse lezer aan.
