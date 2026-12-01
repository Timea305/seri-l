# Pokyny pre agenta

Appka na sledovanie seriálov. Požiadavky: `SPEC.md` (čo), `DESIGN.md` (ako), `docs/PLAN.md` (poradie krokov).

## Agenti
`/implement <číslo kroku>` spustí krok z `docs/PLAN.md`: agent `implementer` ho urobí a agent `verifier` ho skontroluje. Definície sú v `.claude/`.

## Príkazy
| Príkaz | Čo robí |
|---|---|
| `npm ci` | inštalácia |
| `npx playwright install chromium` | raz, prehliadač pre testy |
| `npm start` | vývojový server na http://localhost:4200 |
| `npm run typecheck` | kontrola typov |
| `npm test` | testy pravidiel |
| `npm run check:ac` | každé kritérium má test |
| `npm run build` | build do `www/` |
| `npm run e2e` | testy v prehliadači (najprv `npm run build`) |
| `npm run verify` | všetky kontroly naraz |
| `npm run screenshots` | obrázky hlavných obrazoviek do `screenshots/` (najprv `npm run build`) |

## Prostredie a obmedzenia Windowsu
- Príkazy z tabuľky fungujú v PowerShell aj v Git Bash. Spúšťaj ich po jednom: staršie PowerShell 5.1 nepozná `&&`.
- Hodnotu `-g` s `|` daj do úvodzoviek.
- V skriptoch `package.json` nepoužívaj príkazy len pre Unix (`rm -rf`, `export`).
- Mac ani iOS simulátor nie sú k dispozícii. Safari na iPhone overuje človek podľa „Ručná kontrola“ v `SPEC.md`.
- Port 4321 musí byť pri `npm run e2e` voľný.

## Postup pri každej zmene
1. Doplň kritérium do `SPEC.md` (a rozhodnutie do „Rozhodnuté otázky“).
2. Napíš test s ID kritéria a over, že **zlyhá**.
3. Napíš kód, kým test neprejde.
4. Ak sa mení štruktúra alebo dáta, uprav `DESIGN.md`.
5. `npm run verify`
6. `npm run screenshots` a obrázky si **pozri**, vo svetlom aj tmavom režime.
7. Pridaj nový krok na koniec `docs/PLAN.md`. Hotové kroky neprepisuj.

## Pravidlá
- Texty v UI po slovensky, kód a komentáre po anglicky.
- TVmaze sa volá len z `tvmaze.service.ts`, dáta sa ukladajú len v `library.service.ts`.
- Testy nesmú volať skutočnú sieť.
- Nepridávaj backend ani nové knižnice bez dohody.
- Dokumenty opisujú platný stav. Nepíš do nich históriu opráv, denník práce ani dočasné priority.
