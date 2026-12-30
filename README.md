<div align="center">

<a href="https://roman-james.github.io/kamelenrace/"><img src="docs/start.png" alt="Startpagina van Kamelenrace" width="100%"></a>

<br><br>

<a href="https://roman-james.github.io/kamelenrace/"><img src="docs/knop-spelen.png" alt="Speel nu" height="74"></a>
&nbsp;
<a href="#spelregels"><img src="docs/knop-regels.png" alt="Spelregels" height="54"></a>
&nbsp;
<a href="#opties"><img src="docs/knop-opties.png" alt="Opties" height="54"></a>

<br>

**De kamelenrace met kaarten, als ouderwetse kermisattractie.**<br>
Eén laptop of telefoon, een groep vrienden en genoeg te drinken. Niemand hoeft meer kaarten te leggen.

</div>

<br>

<img src="docs/race.gif" alt="De finish in slowmotion" width="100%">

## Spelregels

1. **Zet in.** Typ per speler een naam, kies een kameel en vul in hoeveel slokken er op het spel staan.
2. **Draai kaarten om.** Klik of tik op de knop, of druk op de spatiebalk. De kameel met dat symbool galoppeert een vak vooruit.
3. **Pas op voor strafkaarten.** Is iedereen een vak voorbij, dan draait daar een kaart om en gaat die kameel een vak terug. Bij vak 3, 6 en 9 gaat hij helemaal terug naar de laatste kameel.
4. **Wie wint?** De eerste kameel over de finish. Verliezers drinken hun inzet, winnaars delen het dubbele uit.

Heeft een kameel nog maar één vak te gaan, dan klinkt er tromgeroffel. De laatste sprong zie je in slowmotion.

| Eerst schudden en delen | Combo |
| :---: | :---: |
| <img src="docs/schudden.png" alt="Alle 52 kaarten in een waaier"> | <img src="docs/combo.png" alt="Vier harten achter elkaar"> |

De azen worden de kamelen, de strafkaarten vliegen naar het touw en de rest gaat op de stapel. Komt hetzelfde symbool meerdere keren achter elkaar, dan zie je een combo die steeds feller wordt.

| Inzetten | Uitslag |
| :---: | :---: |
| <img src="docs/inzetten.png" alt="Het inzetscherm"> | <img src="docs/uitslag.png" alt="De uitslag met slokken per speler"> |

## Opties

| Optie | Keuzes |
| :--- | :--- |
| Aantal vakken | 6, 8, **10** of 12 |
| Strafkaarten | **aan** of uit |
| Winst uitdelen | 1x, **2x** of 3x de inzet |
| Tempo | rustig, **normaal** of snel |
| Kaarten draaien | **zelf klikken** of vanzelf |
| Geluid en volledig scherm | aan of uit |

Vetgedrukt is de standaard. Tijdens het spel open je met <kbd>Esc</kbd> het menu, waarmee je de race kunt stoppen of opnieuw kunt starten. Met <kbd>spatie</kbd> draai je de volgende kaart.

## Ook op je telefoon

Open dezelfde link op je telefoon. Rechtop krijg je een eigen indeling, op zijn kant zie je dezelfde baan als op de laptop. Op een breed scherm wordt de baan vanzelf breder.

<img src="docs/telefoon.png" alt="Startpagina, race en uitslag op een telefoon" width="100%">

## Goed om te weten

- Er passen 24 spelers op het bord.
- Namen en inzetten blijven in je eigen browser en worden nergens naartoe gestuurd.
- Per ongeluk ververst? De race gaat verder waar je was.

<details>
<summary><b>Zelf draaien</b></summary>
<br>

Er is niets te installeren. Start in deze map een webserver en open <http://localhost:8000>:

```sh
python3 -m http.server
```

| Bestand | Wat het doet |
| :--- | :--- |
| `spel.js` | de spelregels |
| `beeld.js` | de kermisbaan en animaties |
| `pixel.js` | letters, knoppen en kaarten met reliëf en rasterpatroon |
| `geluid.js` | alle geluidseffecten |
| `main.js` | schermen, menu en opties |

De lettertypen Chango en VT323 vallen onder de SIL Open Font License, zie `fonts/`.

</details>
