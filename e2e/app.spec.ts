import { expect, test, type Page } from '@playwright/test';

const SHOW = { id: 1, name: 'Test Show', url: 'https://www.tvmaze.com', premiered: '2020-01-01', image: null };
const ep = (id: number, season: number, number: number, airdate: string) => ({ id, season, number, name: `Ep ${id}`, airdate, runtime: 45 });
const EPISODES = [ep(1, 1, 1, '2020-01-01'), ep(2, 1, 2, '2020-01-08'), ep(3, 2, 1, '2020-02-01'), ep(4, 2, 2, '2099-01-01')];

let episodes = EPISODES;
let mode: 'ok' | 'empty' | 'searchFails' | 'episodesFail' = 'ok';

test.beforeEach(async ({ context }) => {
  episodes = EPISODES;
  mode = 'ok';
  await context.route('https://api.tvmaze.com/**', (route) => {
    const search = route.request().url().includes('/search/');
    if ((search && mode === 'searchFails') || (!search && mode === 'episodesFail')) return route.abort();
    return route.fulfill({ json: search ? (mode === 'empty' ? [] : [{ show: SHOW }]) : episodes });
  });
});

const stored = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('CapacitorStorage.shows') ?? '[]'));

async function search(page: Page) {
  await page.goto('/#/tabs/hladat');
  await page.locator('ion-searchbar input').fill('test');
}

async function add(page: Page) {
  await search(page);
  await page.getByRole('button', { name: 'Pridať', exact: true }).click();
  await expect(page.getByText('Pozreté 0 z 3 častí')).toBeVisible();
}

const next = (page: Page) => page.getByRole('button', { name: 'Pozreté', exact: true }).click();
const season = (page: Page, n: number) => page.getByText(`Séria ${n}`, { exact: true }).click();
const status = async (page: Page, value: string) => expect.poll(async () => (await stored(page))[0]?.status).toBe(value);
const back = (page: Page) => page.locator('app-detail ion-back-button').click();
const segment = (page: Page, name: string) => page.locator('ion-segment-button', { hasText: name }).click();
const row = (page: Page) => page.locator('app-list ion-item:visible', { hasText: 'Test Show' });

test('AC-01 search shows name and year', async ({ page }) => {
  await search(page);
  await expect(page.getByText('Test Show')).toBeVisible();
  await expect(page.getByText('2020', { exact: true })).toBeVisible();
});

test('AC-02 search with no result', async ({ page }) => {
  mode = 'empty';
  await search(page);
  await expect(page.getByText('Nič sa nenašlo.')).toBeVisible();
});

test('AC-03 search fails', async ({ page }) => {
  mode = 'searchFails';
  await search(page);
  await expect(page.getByText('Vyhľadávanie zlyhalo. Skontroluj internet.')).toBeVisible();
});

test('AC-04 adding opens the detail with status chcem', async ({ page }) => {
  await add(page);
  await expect(page).toHaveURL(/serial\/1$/);
  await status(page, 'chcem');
});

test('AC-05 an added show cannot be added twice', async ({ page }) => {
  await add(page);
  await search(page);
  await expect(page.getByRole('button', { name: 'Otvoriť' })).toBeVisible();
  await page.getByRole('button', { name: 'Otvoriť' }).click();
  expect(await stored(page)).toHaveLength(1);
});

test('AC-06 adding fails', async ({ page }) => {
  mode = 'episodesFail';
  await search(page);
  await page.getByRole('button', { name: 'Pridať', exact: true }).click();
  await expect(page.getByText('Seriál sa nepodarilo pridať. Skús to znova.')).toBeVisible();
  expect(await stored(page)).toHaveLength(0);
});

test('AC-07 removing needs two taps', async ({ page }) => {
  await add(page);
  await page.getByRole('button', { name: 'Odstrániť seriál' }).click();
  expect(await stored(page)).toHaveLength(1);
  await page.getByRole('button', { name: 'Naozaj odstrániť? Ťukni znova' }).click();
  await expect.poll(async () => (await stored(page)).length).toBe(0);
});

test('AC-08 next episode is marked in two taps from app start', async ({ page }) => {
  await add(page);
  await next(page);
  await page.goto('/');
  await row(page).click(); // tap 1
  await next(page); // tap 2
  await expect(page.getByText('Pozreté 2 z 3 častí')).toBeVisible();
  await expect(page.getByText('Ďalej: S02E01 Ep 3')).toBeVisible();
  await status(page, 'pozeram');
});

test('AC-09 mark a whole season', async ({ page }) => {
  await add(page);
  await season(page, 1);
  await page.getByText('Označiť celú sériu').first().click();
  await expect(page.getByText('Pozreté 2 z 3 častí')).toBeVisible();
});

test('AC-10 unmarking everything returns to chcem', async ({ page }) => {
  await add(page);
  await season(page, 1);
  await page.getByText('Označiť celú sériu').first().click();
  await page.getByText('Odznačiť celú sériu').click();
  await expect(page.getByText('Pozreté 0 z 3 častí')).toBeVisible();
  await status(page, 'chcem');
});

test('AC-11 an unaired episode is disabled and not counted', async ({ page }) => {
  await add(page);
  await season(page, 2);
  await expect(page.locator('ion-checkbox', { hasText: 'Ep 4' })).toHaveClass(/checkbox-disabled/);
  await expect(page.getByText('vyjde 01.01.2099')).toBeVisible();
});

test('AC-12 all aired episodes watched means dopozerane', async ({ page }) => {
  await add(page);
  for (let i = 0; i < 3; i++) await next(page);
  await status(page, 'dopozerane');
});

test('AC-13 a new episode reopens a finished show', async ({ page }) => {
  await add(page);
  for (let i = 0; i < 3; i++) await next(page);
  await status(page, 'dopozerane');
  episodes = [...EPISODES.slice(0, 3), ep(4, 2, 2, '2020-03-01')];
  await page.goto('/');
  await page.reload();
  await status(page, 'pozeram');
});

test('AC-14 a manual status moves the show to that list', async ({ page }) => {
  await add(page);
  await page.locator('ion-select').click();
  await page.getByRole('radio', { name: 'Pozerám' }).click();
  await page.getByRole('button', { name: 'OK' }).click();
  await status(page, 'pozeram');
  await back(page);
  await expect(row(page)).toBeVisible();
});

test('AC-15 favourite appears in and leaves the favourites tab', async ({ page }) => {
  await add(page);
  const heart = page.getByRole('button', { name: 'Obľúbený', exact: true });
  await heart.click();
  await page.locator('ion-tab-button[tab=oblubene]').click();
  await expect(row(page)).toBeVisible();
  await row(page).click();
  await heart.click();
  await expect.poll(async () => (await stored(page))[0].favourite).toBe(false);
  await page.locator('ion-tab-button[tab=oblubene]').click();
  await expect(row(page)).toHaveCount(0);
});

test('AC-16 rating is set and cleared', async ({ page }) => {
  await add(page);
  const four = page.getByRole('button', { name: 'Hodnotenie 4 z 5' });
  await four.click();
  await expect.poll(async () => (await stored(page))[0].rating).toBe(4);
  await four.click();
  await expect.poll(async () => (await stored(page))[0].rating).toBe(0);
});

test('AC-17 note, rating and episodes survive a restart', async ({ page }) => {
  await add(page);
  await next(page);
  await page.getByRole('button', { name: 'Hodnotenie 3 z 5' }).click();
  await page.locator('ion-textarea textarea').fill('moja poznámka');
  await expect.poll(async () => (await stored(page))[0].note).toBe('moja poznámka');
  await page.reload();
  await expect(page.getByText('Pozreté 1 z 3 častí')).toBeVisible();
  await expect(page.locator('ion-textarea textarea')).toHaveValue('moja poznámka');
  await expect(page.getByRole('button', { name: 'Hodnotenie 3 z 5' })).toHaveText('★');
});

test('AC-18 damaged stored data does not crash the app', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('CapacitorStorage.shows', '{nonsense'));
  await page.reload();
  await expect(page.getByText('Seriál pridáš cez záložku Hľadať.', { exact: false })).toBeVisible();
});

test('AC-19 failed refresh keeps stored episodes', async ({ page }) => {
  await add(page);
  mode = 'episodesFail';
  await page.reload();
  await expect(page.getByText('Pozreté 0 z 3 častí')).toBeVisible();
});

test('AC-20 empty favourites explain what to do', async ({ page }) => {
  await page.goto('/#/tabs/oblubene');
  await expect(page.getByText('Obľúbený seriál označíš srdiečkom v jeho detaile.')).toBeVisible();
});

test('AC-22 the next release date is shown in the detail and the list', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2098-12-31T12:00:00'));
  episodes = [...EPISODES.slice(0, 3), ep(4, 2, 2, '2099-01-01')];
  await search(page);
  await page.getByRole('button', { name: 'Pridať', exact: true }).click();
  const text = 'S02E02 · 01.01.2099 (zajtra)';
  await expect(page.getByText(text)).toBeVisible();
  await back(page);
  await segment(page, 'Chcem pozrieť');
  await expect(row(page)).toContainText(`Nová časť: ${text}`);
});

test('AC-23 no announced episode means no release line', async ({ page }) => {
  episodes = EPISODES.slice(0, 3);
  await add(page);
  await expect(page.getByText('Nová časť')).toHaveCount(0);
});

test('AC-24 statistics sum up the library', async ({ page }) => {
  await add(page);
  await next(page);
  await next(page);
  await page.getByRole('button', { name: 'Hodnotenie 4 z 5' }).click();
  await page.locator('ion-tab-button[tab=statistiky]').click();
  const line = (key: string) => page.locator(`app-stats [data-stat="${key}"]`);
  await expect(line('shows')).toHaveText('1');
  await expect(line('watching')).toHaveText('1');
  await expect(line('episodes')).toHaveText('2');
  await expect(line('time')).toHaveText('1 h 30 min');
  await expect(line('rating')).toHaveText('4,0');
});

test('AC-25 statistics of an empty library', async ({ page }) => {
  await page.goto('/#/tabs/statistiky');
  const line = (key: string) => page.locator(`app-stats [data-stat="${key}"]`);
  await expect(line('shows')).toHaveText('0');
  await expect(line('time')).toHaveText('0 h 0 min');
  await expect(line('rating')).toHaveText('–');
});

test('AC-26 choosing dopozerane marks all aired episodes', async ({ page }) => {
  await add(page);
  await page.locator('ion-select').click();
  await page.getByRole('radio', { name: 'Dopozerané' }).click();
  await page.getByRole('button', { name: 'OK' }).click();
  await expect(page.getByText('Pozreté 3 z 3 častí')).toBeVisible();
  expect((await stored(page))[0].watched).toEqual([1, 2, 3]);
});

test('AC-27 a failed save is reported and the change stays visible', async ({ page }) => {
  await add(page);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error('blocked');
    };
  });
  await next(page);
  await expect(page.getByText('Pozreté 1 z 3 častí')).toBeVisible();
  await expect(page.getByText('Zmeny sa nepodarilo uložiť.')).toBeVisible();
});

test.describe('offline', () => {
  test.use({ serviceWorkers: 'allow' });

  test('AC-21 the app opens without internet', async ({ page, context }) => {
    await page.goto('/');
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByText('Moje seriály')).toBeVisible();
  });
});
