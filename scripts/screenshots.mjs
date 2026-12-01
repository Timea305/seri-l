// Screenshots of the main screens with made-up data, for a visual check.
import { spawn } from 'node:child_process';
import { chromium, devices } from '@playwright/test';

const server = spawn(process.execPath, ['scripts/serve.mjs'], { stdio: 'inherit' });
await new Promise((resolve) => setTimeout(resolve, 800));

const episodes = [1, 2, 3].map((id) => ({ id, season: 1, number: id, name: `Časť ${id}`, airdate: id < 3 ? '2020-01-01' : '2099-01-01', runtime: 45 }));
const shows = [{ id: 1, name: 'Ukážkový seriál', image: null, year: '2020', url: 'https://www.tvmaze.com',
  status: 'pozeram', favourite: true, rating: 4, note: 'Poznámka', episodes, watched: [1] }];
const screens = { moje: 'tabs/moje', detail: 'tabs/serial/1', hladat: 'tabs/hladat', oblubene: 'tabs/oblubene', statistiky: 'tabs/statistiky' };

const browser = await chromium.launch();
try {
  for (const colorScheme of ['light', 'dark']) {
    const context = await browser.newContext({ ...devices['iPhone 13'], colorScheme, serviceWorkers: 'block' });
    await context.route('https://api.tvmaze.com/**', (route) => route.abort());
    await context.addInitScript((value) => localStorage.setItem('CapacitorStorage.shows', value), JSON.stringify(shows));
    for (const [name, path] of Object.entries(screens)) {
      const page = await context.newPage();
      await page.goto(`http://localhost:4321/#/${path}`);
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `screenshots/${name}-${colorScheme}.png` });
      await page.close();
    }
    await context.close();
  }
} finally {
  await browser.close();
  server.kill();
}
