# SlyGo

**Go op een klein bord tegen de computer, in de browser. Met uitleg, zodat je het ook leert.**
Eén HTML-bestand: geen account, geen cookies, geen statistieken, en er wordt niets naar iemand verstuurd. Te installeren als app en werkt offline. Nederlands en Engels.

Live: nog niet (komt op **https://slysolutions.nl/go/** als Sylvester het zegt). Broncode: lokaal, gaat naar `SlySolutions/go` op zijn woord.

*English: see [README.md](README.md). Ontwerpkeuzes: [docs/BESLISSINGEN.md](docs/BESLISSINGEN.md).*

## Wat het doet

- Go op 9 x 9 (standaard), 7 x 7 om te leren en 13 x 13. Tegen de computer in zes niveaus (Atari, Hane, Keima, Tesuji, Sente, Honte), met z'n tweeën op één scherm, of de computer tegen zichzelf (Demo).
- Regels: telling naar gebied (stenen plus omsloten lege punten), komi 7,5 (8,5 op 7 x 7), zelfmoord verboden, geen bordstelling mag terugkomen (dat dekt de ko), einde na twee keer passen. Voorgift: zwart zonder komi, of 2 tot 5 stenen.
- Na twee keer passen stelt de computer voor welke stenen dood zijn; je tikt een groep aan om dat te veranderen. Tegen de computer moet die het met een wijziging in jouw voordeel eens zijn, anders speel je verder en beslist het bord. Opgeven kan; de computer geeft zelf op bij een verloren stand (vanaf niveau 3).
- **Zo werkt Go**: zes korte punten op de pagina (om de beurt, vrijheden, slaan en atari, ko, ogen, gebied en einde).
- **Vrijheden** (knop onder het bord): het aantal vrijheden op elke groep, de vrijheden zelf bij groepen met twee of één, atari rood omrand, en een waarschuwing als een groep van jou in atari staat.
- **Gebied** (knop): wie bezit wat, met vlakjes waarvan de grootte de zekerheid toont, dode stenen gekruist, en de geschatte stand in de statusregel.
- **Hint** in drie stappen achter een schuif: je winstkans en de voorsprong; het gebied waar de beste zet ligt; de drie beste zetten met je kans erna. Een hint telt één keer per stand.
- **Analyse na afloop**: de kans voor zwart per zet als lijn, en de grootste fouten met de betere zet. Tik op een fout en het bord toont de stand met de betere zet erop.
- Bij een verboden zet een uitleg (al een steen, zelfmoord, ko).
- Terug en vooruit door de partij; een klok als optie (5, 10 of 20 minuten elk).
- **Zet bevestigen** (standaard aan op een aanraakscherm): de eerste tik zet een schaduwsteen, de tweede tik op dezelfde plek speelt. Letters en cijfers langs het bord; toetsenbord: pijltjes en Enter op het bord, P is passen, H is hint.
- Delen: een link met het hele spel in het deel na `#` (dat stuurt een browser nooit naar een server), en SGF downloaden, kopiëren, plakken of als bestand inlezen.
- Score per bordmaat en niveau in de browser.
- Thema's: auto, licht, donker en nerd, in de stijl van slysolutions.nl.

### Nerd-modus

Groene lijnen op zwart, zwart als groene steen en wit als oranje ring, en `engine.log`: per zet van de computer het aantal playouts, de tijd, playouts per seconde, de winstkans, waarom hij koos (zoeken, passen omdat alles beslist is, passen omdat het wint) en de lijn die hij verwacht.

## De engine

Alles staat in `src/engine.js`, eigen werk zonder afhankelijkheden, één functie zodat hij in een Worker kan.

- **Bord.** Een rand om het bord, per groep een ring van stenen en drie lopende sommen over de lege buren: aantal, som en som van de kwadraten. Een groep staat in atari als som maal som gelijk is aan aantal maal kwadratensom, en dan is de vrijheid som gedeeld door aantal. Zo is een zet in een playout snel.
- **Stand al gezien.** Elke bordstelling krijgt een sleutel van 53 bits (Zobrist). De getallen komen uit een vermenigvuldigende menging: met een lineaire generator (xorshift) hangen de sleutels van elkaar af en botsen ze.
- **Zoeken.** Monte Carlo-boomzoeken (UCT met RAVE): de boom groeit naar de zetten die in de proefpartijen het vaakst winnen. Elke nieuwe knoop krijgt een eerste schatting per zet: slaan en redden (met een ladder gelezen), bekende vormen van 3 x 3, dichtbij de vorige zet, de derde lijn in een lege hoek, en een straf voor zelf-atari.
- **Playouts.** Tot het einde gespeelde proefpartijen die slaan, redden, dertien bekende vormen van 3 x 3 (met hun spiegelingen) spelen en meestal geen zelf-atari doen; verder willekeurig, nooit in een eigen oog.
- **Niveaus.** 40, 150, 600, 2.500, 8.000 en 25.000 proefpartijen per zet, met een tijdslimiet voor trage telefoons. De lage niveaus kiezen losjes uit de zetten die ze bekeken.
- **Einde.** Wie wat bezit volgt uit de proefpartijen; groepen die daarin meestal sterven zijn dood, behalve in seki (twee groepen met precies dezelfde twee vrijheden). De computer past als alles vastligt en passen even goed is als de beste zet, en beantwoordt een pas met een pas als hij dan wint.

### Hoe sterk

Gemeten met `tests/strength.py`, kleur wisselend per partij, 9 x 9: niveau 1 wint 24 van 30 van een simpele tegenstander (de regels van de playouts), en elk volgend niveau wint van het vorige 19 van 20, 20 van 20, 17 van 20, 14 van 16 en 11 van 12. Op 13 x 13 wint niveau 4 alle zes van niveau 3, met 0,9 seconde per zet. Tegen een mens of programma met een bekende sterkte is niet gemeten; de schatting is dat het hoogste niveau op 9 x 9 ergens tussen een beginnende en een gemiddelde clubspeler zit. De pagina belooft dus geen clubsterkte.

## Privacy by design

- Geen netwerkverkeer: geen lettertypen van buiten, geen analytics, geen CDN. De CSP heeft `default-src 'none'` en geen `connect-src`; de browser dwingt dat af.
- Instellingen, de lopende partij en de score staan in `localStorage` van je eigen browser (sleutel `slygo_v1`; het thema in `bb_theme`, gedeeld met de andere Sly-apps).
- De deellink bevat het spel in het deel na `#`, dat een browser nooit verstuurt.

## Bouwen en testen

```bash
python3 src/make_icon.py --sheet     # pictogrammen en docs/icon-sheet.png
python3 src/make_og.py               # site/go/og-image.png
python3 src/build.py                 # site/go/index.html, sw.js, manifest.webmanifest, .htaccess
python3 src/kit/check.py --shots docs/shots
python3 tests/test_rules.py          # 3000 partijen tegen een tweede uitvoering van de regels, en teststellingen
python3 tests/page_games.py          # twaalf hele partijen via de pagina
python3 tests/strength.py 4 3        # twee niveaus tegen elkaar
python3 tools/design.py              # docs/design.png
```

Nodig: Python 3 met Pillow, en Chrome of Chromium. De pagina is gebouwd met de Sly-bouwdoos (kopie in `src/kit/`, zie `src/kit/SOURCE`).

## Licentie

CC BY-NC-SA 4.0, zie [LICENSE](LICENSE) en [NOTICE](NOTICE); naam en logo uitgezonderd. Lettertypen: Manrope en Space Mono (SIL Open Font License 1.1).
