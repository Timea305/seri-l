# Seriály

Mobilná appka na sledovanie seriálov pre jedného používateľa (Ionic, Angular), na iPhone ako PWA. Vyhľadáš seriál, odškrtávaš pozreté časti a vidíš, ktorá je na rade a kedy vyjde nová. Seriály triediš na Pozerám, Chcem pozrieť a Dopozerané, hodnotíš ich, píšeš si poznámky a pozeráš štatistiky. Tvoje záznamy ostávajú v telefóne; internet treba na hľadanie a nové údaje o častiach.

## Čo treba
- počítač s Node.js 22.22.3 alebo novším (alebo 24.15+) a npm; na Windowse PowerShell alebo Git Bash
- iPhone so Safari
- Mac, účet Apple Developer ani Expo Go netreba

## Inštalácia a kontrola
V priečinku projektu, príkazy po jednom:

    npm ci
    npx playwright install chromium
    npm run verify

`npm run verify` skontroluje typy, spustí testy pravidiel, overí pokrytie kritérií, zostaví appku do `www/` a spustí testy v prehliadači. Jednotlivé príkazy sú v [CLAUDE.md](CLAUDE.md).

## Spustenie na počítači

    npm start

Otvor http://localhost:4200.

## Rýchle vyskúšanie na iPhone (bez zverejnenia)
Telefón aj počítač musia byť v rovnakej sieti.

    npm start -- --host 0.0.0.0

V Safari otvor `http://IP-ADRESA-POČÍTAČA:4200` (adresu zistíš príkazom `ipconfig`). Windows musí sieť brať ako súkromnú a firewall musí Node.js povoliť. Tento režim nefunguje offline a po zatvorení príkazu appka nebeží.

## Zverejnenie (appka funguje aj bez počítača)
1. Na github.com vytvor **verejný** repozitár, napr. `serialy`.
2. Nahraj doň obsah priečinka vrátane skrytých `.github` a `.claude`, najjednoduchšie cez GitHub Desktop. Vetva sa musí volať `main`.
3. **Settings → Pages → Source: GitHub Actions**.
4. **Actions → „Zverejnit na GitHub Pages“ → Run workflow**. Zverejní sa len vtedy, keď prejdú testy.
5. V iPhone otvor v Safari `https://TVOJE-MENO.github.io/serialy/` a daj **Zdieľať → Pridať na plochu**.

## Dáta a súkromie
- Zoznam seriálov, pozreté časti, hodnotenia a poznámky sú uložené len v telefóne. Nie je žiadny účet, server ani analytika.
- Appka sa pripája na [TVmaze](https://www.tvmaze.com) (hľadaný text a ID seriálov, plagáty) a na adresu, z ktorej sa načíta.
- Appku používaj z ikony na ploche: má iné úložisko ako karta v Safari.
- Po vymazaní appky alebo jej dát sa záznamy stratia. Export ani záloha nie sú.

Údaje o seriáloch: TVmaze, licencia CC BY-SA.

## Dokumenty
- [SPEC.md](SPEC.md): požiadavky a akceptačné kritériá
- [DESIGN.md](DESIGN.md): rozhodnutia, pravidlá, dáta a mapovanie kritérií na testy
- [docs/PLAN.md](docs/PLAN.md): kroky implementácie
- [CLAUDE.md](CLAUDE.md): príkazy a pravidlá pre agenta
- `.claude/`: agenti `implementer` a `verifier` a príkaz `/implement`
