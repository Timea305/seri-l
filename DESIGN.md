# Seriály: design

Čo appka robí, je v [SPEC.md](SPEC.md). Tu je, ako je postavená.

## Rozhodnutia

| # | Otázka | Rozhodnutie | Dôvod |
|---|---|---|---|
| D1 | Platforma | PWA pre iPhone na GitHub Pages | netreba Mac ani vývojársky účet |
| D2 | Údaje o seriáloch | TVmaze | zadarmo, bez kľúča, povoľuje volania z prehliadača |
| D3 | Úložisko | Capacitor Preferences, jeden kľúč | málo dát, žiadny server |
| D4 | Routing | s `#` | obnovenie stránky na GitHub Pages neskončí chybou 404 |
| D5 | Pravidlá | čisté funkcie v `progress.ts` | testovateľné v Node bez prehliadača |
| D6 | Dátumy | text `YYYY-MM-DD`, „dnes“ podľa telefónu | TVmaze ich tak vracia, dajú sa porovnávať ako text |
| D7 | Testy UI | Playwright v Chromiu s rozmerom iPhonu a vymyslenými odpoveďami | agent ich vie spustiť sám; Safari sa overuje ručne |

## Pravidlá

**Stav**
- **S1** Nový seriál má stav `chcem`.
- **S2** Po (od)značení častí: všetky odvysielané pozreté → `dopozerane`; inak aspoň jedna pozretá → `pozeram`; inak `chcem`.
- **S3** Ručná zmena stavu platí, kým sa znova (ne)označí časť. `dopozerane` pritom označí všetky odvysielané časti ako pozreté; ostatné voľby pozreté časti nemenia.
- **S4** Ak má `dopozerane` seriál aspoň jednu pozretú časť a po obnovení pribudne nepozretá odvysielaná, stav je `pozeram`.

**Časti**
- **E1** Odvysielaná časť má dátum dnešný alebo starší. Časť bez dátumu nie je odvysielaná. Neodvysielaná sa nedá označiť a neráta sa do súčtu.
- **E2** Ďalšia časť je prvá nepozretá odvysielaná v poradí z TVmaze.
- **E3** Tlačidlo série označí alebo odznačí jej odvysielané časti.

**Hľadanie a knižnica**
- **H1** Hľadá sa po 400 ms od posledného znaku; staršia odpoveď nesmie prepísať novšiu.
- **K1** Seriál je v knižnici najviac raz a uloží sa len spolu so zoznamom častí.
- **K2** Odstránenie vyžaduje druhé ťuknutie.
- **K3** Obľúbené ukazujú seriály so zapnutým srdcom bez ohľadu na stav.
- **K4** Hodnotenie je 1–5; ťuknutie na aktuálnu hodnotu ho zruší.

**Nové časti**
- **N1** Zoznam častí sa obnovuje pri štarte appky a pri otvorení detailu; chyba sa ignoruje.
- **N2** Nová časť je nepozretá časť s najbližším dátumom dnes alebo neskôr. Text: `S01E02 · DD.MM.RRRR (dnes | zajtra | o 2–4 dni | o N dní)`.

**Štatistiky**
- **T1** Čas je súčet dĺžok pozretých častí; neznáma dĺžka sa neráta.
- **T2** Priemer len z ohodnotených seriálov, na jedno desatinné miesto, bez hodnotenia „–“.
- **T3** Počítajú sa len práve uložené seriály.

**Ukladanie a offline**
- **U1** Každá zmena sa hneď uloží.
- **U2** Neplatný JSON alebo hodnota, ktorá nie je pole → prázdne pole.
- **U3** Ak zápis zlyhá, zmena ostane v pamäti a detail ukáže „Zmeny sa nepodarilo uložiť.“
- **U4** Service worker ukladá súbory appky vopred a plagáty po prvom zobrazení. Hľadanie potrebuje internet.

## Technológie
Presné verzie sú v `package.json` a `package-lock.json`: Angular 22.1.7, Ionic 9.0.14 (standalone komponenty), TypeScript 6.0.3, Capacitor Preferences 8.0.1, Angular service worker, Playwright 1.63.0. Node `^22.22.3 || ^24.15.0`.
Žiadny backend, databázový server ani vlastné REST API. Routing je s `#`, aby fungoval na GitHub Pages.

## Súbory
| Súbor | Zodpovednosť |
|---|---|
| `src/main.ts` | štart, routy, service worker |
| `src/app/core/progress.ts` | typy a čisté pravidlá stavu (bez Angularu) |
| `src/app/core/tvmaze.service.ts` | jediné miesto, ktoré volá TVmaze |
| `src/app/core/library.service.ts` | jediné miesto, ktoré číta a zapisuje dáta používateľa |
| `src/app/pages/*.page.ts` | tabs, list (Moje aj Obľúbené), search, detail, stats |

## Routy
`#/tabs/moje`, `#/tabs/hladat`, `#/tabs/oblubene`, `#/tabs/statistiky`, `#/tabs/serial/:id`

## Dáta
Capacitor Preferences, kľúč `shows`, JSON pole `TrackedShow` (na webe `localStorage` kľúč `CapacitorStorage.shows`).

| Pole | Typ | Poznámka |
|---|---|---|
| `id` | number | ID z TVmaze |
| `name`, `year`, `url` | string | `year` môže byť prázdny |
| `image` | string \| null | URL plagátu |
| `status` | `'chcem' \| 'pozeram' \| 'dopozerane'` | |
| `favourite` | boolean | |
| `rating` | number | celé číslo 0–5, 0 = bez hodnotenia |
| `note` | string | |
| `episodes` | `{id, season, number: number; name, airdate: string; runtime?: number \| null}[]` | `airdate` je `YYYY-MM-DD` alebo `''`, `runtime` sú minúty |
| `watched` | number[] | ID pozretých častí |

## TVmaze (https://api.tvmaze.com, bez kľúča, CC BY-SA, uviesť zdroj)
- `GET /search/shows?q=<text>` → `[{show: {id, name, url, premiered, image: {medium} | null}}]`
- `GET /shows/<id>/episodes` → `[{id, season, number, name, airdate, runtime}]`; položky s `number: null` sa zahodia

## Kritérium → test
Testy sú v `e2e/app.spec.ts`, spustenie jedného: `npx playwright test -g AC-08`. `npm run check:ac` zlyhá, ak kritérium nemá test alebo riadok v tejto tabuľke.

| Kritérium | Test | Pravidlá | Kde je správanie |
|---|---|---|---|
| AC-01 | `AC-01 search shows name and year` | H1 | `search.page.ts` |
| AC-02 | `AC-02 search with no result` | H1 | `search.page.ts` |
| AC-03 | `AC-03 search fails` | H1 | `search.page.ts` |
| AC-04 | `AC-04 adding opens the detail with status chcem` | S1 | `search.page.ts`, `library.service.ts` |
| AC-05 | `AC-05 an added show cannot be added twice` | K1 | `search.page.ts` |
| AC-06 | `AC-06 adding fails` | K1 | `search.page.ts` |
| AC-07 | `AC-07 removing needs two taps` | K2 | `detail.page.ts` |
| AC-08 | `AC-08 next episode is marked in two taps from app start` | S2, E2 | `progress.ts`, `detail.page.ts` |
| AC-09 | `AC-09 mark a whole season` | E3 | `detail.page.ts` |
| AC-10 | `AC-10 unmarking everything returns to chcem` | S2, E3 | `progress.ts`, `detail.page.ts` |
| AC-11 | `AC-11 an unaired episode is disabled and not counted` | E1 | `detail.page.ts` |
| AC-12 | `AC-12 all aired episodes watched means dopozerane` | S2 | `progress.ts`, `detail.page.ts` |
| AC-13 | `AC-13 a new episode reopens a finished show` | S4 | `library.service.ts`, `progress.ts` |
| AC-14 | `AC-14 a manual status moves the show to that list` | S3 | `detail.page.ts` |
| AC-15 | `AC-15 favourite appears in and leaves the favourites tab` | K3 | `list.page.ts` |
| AC-16 | `AC-16 rating is set and cleared` | K4 | `detail.page.ts` |
| AC-17 | `AC-17 note, rating and episodes survive a restart` | U1 | `library.service.ts` |
| AC-18 | `AC-18 damaged stored data does not crash the app` | U2 | `library.service.ts` |
| AC-19 | `AC-19 failed refresh keeps stored episodes` | N1 | `library.service.ts`, `progress.ts` |
| AC-20 | `AC-20 empty favourites explain what to do` | K3 | `list.page.ts` |
| AC-21 | `AC-21 the app opens without internet` | U4 | `ngsw-config.json` |
| AC-22 | `AC-22 the next release date is shown in the detail and the list` | N2 | `progress.ts` (`upcoming`), `list.page.ts`, `detail.page.ts` |
| AC-23 | `AC-23 no announced episode means no release line` | N2 | `progress.ts` (`upcoming`), `list.page.ts`, `detail.page.ts` |
| AC-24 | `AC-24 statistics sum up the library` | T1, T2, T3 | `progress.ts` (`statistics`), `stats.page.ts`, `stats.page.scss` |
| AC-25 | `AC-25 statistics of an empty library` | T3 | `progress.ts` (`statistics`), `stats.page.ts`, `stats.page.scss` |
| AC-26 | `AC-26 choosing dopozerane marks all aired episodes` | S3 | `progress.ts` (`withStatus`), `detail.page.ts` |
| AC-27 | `AC-27 a failed save is reported and the change stays visible` | U3 | `library.service.ts`, `detail.page.ts` |
