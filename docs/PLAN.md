# Kroky implementácie (od nuly)

**Stav: kroky 1–11 sú hotové.** Nová zmena = nový krok na konci.

Jeden krok = jeden beh agenta. Ďalší sa začína, až keď prejde kontrola predchádzajúceho.

Pri stavbe od nuly ostávajú v repozitári dokumenty, `e2e/app.spec.ts`, `playwright.config.ts` a `scripts/`. Testy určujú presné texty a prvky v UI. Pred kontrolou s `-g` treba `npm run build`.

## 1. Kostra
Angular + Ionic s verziami z `DESIGN.md`, skripty z `CLAUDE.md`, tri záložky.
Kontrola: `npm run typecheck`, potom `npm run build`

## 2. Pravidlá stavu
`progress.ts` podľa pravidiel v `SPEC.md` a `progress.test.ts`.
Kontrola: `npm test`

## 3. Hľadanie
`tvmaze.service.ts` a stránka Hľadať, zatiaľ bez pridávania.
Kontrola: `npx playwright test -g "AC-0[123]"`

## 4. Pridanie a odstránenie
`library.service.ts`, pridanie seriálu, detail so súčtom „Pozreté X z Y častí“, odstránenie, prázdny zoznam Moje.
Kontrola: `npx playwright test -g "AC-0[4-7]|AC-18"`

## 5. Epizódy
Série, odškrtávanie, ďalšia časť, zoznam Moje podľa stavu.
Kontrola: `npx playwright test -g "AC-0[89]|AC-1[012]"`

## 6. Obnovenie častí
Pri štarte a pri otvorení detailu.
Kontrola: `npx playwright test -g "AC-1[39]"`

## 7. Osobné údaje
Ručný stav, obľúbené, hodnotenie, poznámka.
Kontrola: `npx playwright test -g "AC-1[4-7]|AC-20"`

## 8. PWA a zverejnenie
Manifest, ikony, service worker, GitHub Pages.
Kontrola: `npx playwright test -g "AC-21"`

## 9. Nové časti a štatistiky
`upcoming` a `statistics` v `progress.ts`, dátum novej časti v zozname a detaile, štvrtá záložka Štatistiky.
Kontrola: `npx playwright test -g "AC-2[2-5]"`

## 10. Dopozerané a vzhľad štatistík
Voľba Dopozerané označí odvysielané časti. Štatistiky ako karty.
Kontrola: `npx playwright test -g "AC-2[4-6]"`

## 11. Chyba ukladania a kontrola obrazoviek
Test hlásenia o neuloženej zmene, `scripts/screenshots.mjs`.
Kontrola: `npm run verify`, potom `npm run screenshots`
