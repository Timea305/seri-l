# Seriály: špecifikácia

## Problém
Pri viacerých rozpozeraných seriáloch sa ťažko pamätá, ktorá časť je na rade.

## Cieľ (merateľný)
Od spustenia appky vie používateľ označiť ďalšiu časť rozpozeraného seriálu na **najviac 2 ťuknutia** (overuje AC-08).

## Rozsah
Jeden používateľ, bez účtu a bez servera, UI po slovensky, iPhone ako PWA.
**Mimo rozsahu:** natívna appka, Android, notifikácie, kalendár, synchronizácia, záloha/export, špeciálne diely (bez čísla), filmy.

## Slovník
- **Stav:** `chcem` (Chcem pozrieť), `pozeram` (Pozerám), `dopozerane` (Dopozerané).

Presné pravidlá (stavy, dátumy, štatistiky) sú očíslované v [DESIGN.md](DESIGN.md#pravidlá).

## Funkcie a akceptačné kritériá

### 1. Hľadanie

| ID | Given | When | Then |
|---|---|---|---|
| AC-01 | som na Hľadať | zadám názov | vidím nájdené seriály s názvom a rokom |
| AC-02 | som na Hľadať | nič sa nenájde | vidím „Nič sa nenašlo.“ |
| AC-03 | databáza je nedostupná | hľadám | vidím „Vyhľadávanie zlyhalo. Skontroluj internet.“ |

### 2. Pridanie a odstránenie

| ID | Given | When | Then |
|---|---|---|---|
| AC-04 | seriál nemám | ťuknem Pridať | otvorí sa detail a stav je `chcem` |
| AC-05 | seriál už mám | nájdem ho znova | tlačidlo je Otvoriť a seriál je uložený raz |
| AC-06 | časti sa nedajú stiahnuť | ťuknem Pridať | vidím „Seriál sa nepodarilo pridať. Skús to znova.“ a nič sa neuloží |
| AC-07 | som v detaile | ťuknem Odstrániť seriál | zmaže sa až po druhom potvrdzujúcom ťuknutí |

### 3. Epizódy

| ID | Given | When | Then |
|---|---|---|---|
| AC-08 | mám rozpozeraný seriál | spustím appku, ťuknem naň a na Pozreté | ďalšia časť je označená a vidím nasledujúcu |
| AC-09 | séria má nepozreté časti | ťuknem Označiť celú sériu | všetky jej odvysielané časti sú pozreté |
| AC-10 | pozreté sú len časti jednej série | ťuknem Odznačiť celú sériu | nič nie je pozreté a stav je `chcem` |
| AC-11 | časť ešte nevyšla | otvorím sériu | časť sa nedá označiť, ukazuje „vyjde <dátum>“ a neráta sa do súčtu |
| AC-12 | ostáva posledná odvysielaná časť | označím ju | stav je `dopozerane` |

### 4. Stav seriálu

| ID | Given | When | Then |
|---|---|---|---|
| AC-14 | som v detaile | zmením Stav | seriál je v príslušnom zozname |
| AC-26 | mám nepozreté odvysielané časti | zmením Stav na Dopozerané | všetky odvysielané časti sú pozreté, neodvysielané nie |

### 5. Nové časti

| ID | Given | When | Then |
|---|---|---|---|
| AC-13 | seriál je `dopozerane` | po spustení appky pribudne odvysielaná časť | stav je `pozeram` |
| AC-19 | mám seriál a databáza je nedostupná | otvorím detail | vidím uložené časti |
| AC-22 | seriál má ohlásenú nepozretú časť s dátumom dnes alebo neskôr | pozriem na detail alebo zoznam | vidím kód, dátum a „dnes“, „zajtra“ alebo „o N dni/dní“ najbližšej takej časti |
| AC-23 | seriál nemá ohlásenú ďalšiu časť | otvorím detail | riadok „Nová časť“ tam nie je |

### 6. Obľúbené, hodnotenie, poznámka

| ID | Given | When | Then |
|---|---|---|---|
| AC-15 | som v detaile | ťuknem na srdce (a znova) | seriál sa objaví v Obľúbených (a zmizne) |
| AC-20 | nemám obľúbené | otvorím Obľúbené | vidím návod, ako seriál označiť |
| AC-16 | som v detaile | ťuknem na hviezdičku (a na tú istú znova) | hodnotenie sa nastaví (a zruší) |

### 7. Štatistiky

| ID | Given | When | Then |
|---|---|---|---|
| AC-24 | mám pozreté časti a hodnotenie | otvorím Štatistiky | vidím počty seriálov spolu a podľa stavu, pozreté časti, čas a priemerné hodnotenie |
| AC-25 | nemám žiadny seriál | otvorím Štatistiky | počty sú 0, čas „0 h 0 min“, hodnotenie „–“ |

### 8. Ukladanie a offline

| ID | Given | When | Then |
|---|---|---|---|
| AC-17 | mám pozretú časť, hodnotenie a poznámku | znova spustím appku | všetko ostalo |
| AC-18 | uložené dáta sú poškodené | spustím appku | zobrazí sa prázdny zoznam, appka nespadne |
| AC-27 | ukladanie v telefóne zlyháva | v detaile niečo zmením | zmena je vidieť a zobrazí sa „Zmeny sa nepodarilo uložiť.“ |
| AC-21 | appka už bola raz načítaná | spustím ju bez internetu | otvorí sa |

## Rozhodnuté otázky

| Otázka | Rozhodnutie |
|---|---|
| Odkiaľ sú údaje o seriáloch? | TVmaze: zadarmo, bez kľúča |
| Kde sú dáta používateľa? | len v telefóne, bez účtu |
| Ako upozorniť na novú časť? | dátum pri seriáli, bez notifikácií a kalendára |
| Čo urobí voľba Dopozerané? | označí všetky odvysielané časti, prepnutie späť ich neodznačí |
| Ako sa platforma dostane do iPhonu? | PWA cez GitHub Pages |
| Aký je jazyk UI? | slovenčina; názvy seriálov a častí tak, ako ich vracia TVmaze |

## Ručná kontrola (agent ju nevie spustiť)
- [ ] Na skutočnom iPhone: Safari → Zdieľať → Pridať na plochu, appka sa otvorí na celú obrazovku.
- [ ] Vyhľadávanie vracia výsledky zo skutočnej databázy TVmaze (testy používajú vymyslené odpovede).
- [ ] Zverejnenie cez GitHub Pages prebehne.
