/**
 * Régénère les captures du README (docs/captures/*.webp).
 *
 * Usage : npm run build && npm run preview, puis
 *   node scripts/captures.mjs [http://localhost:4173/MinutePapillon/]
 */
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.argv[2] ?? 'http://localhost:4173/MinutePapillon/';
const VIEWPORT = { width: 390, height: 844 };

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  args: ['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'],
});

const convert = await browser.newPage();

async function save(page, name, { fullPage = true } = {}) {
  const png = await page.screenshot({ fullPage });
  const base64 = png.toString('base64');
  const webp = await convert.evaluate(
    async ({ base64, quality }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      canvas.getContext('2d').drawImage(image, 0, 0);
      return canvas.toDataURL('image/webp', quality).split(',')[1];
    },
    { base64, quality: 0.82 },
  );
  const file = `docs/captures/${name}.webp`;
  writeFileSync(file, Buffer.from(webp, 'base64'));
  console.log(`${file} — ${(Buffer.from(webp, 'base64').length / 1024).toFixed(1)} Ko`);
}

const mobile = () =>
  browser.newContext({ viewport: VIEWPORT, locale: 'fr-FR', isMobile: true, hasTouch: true, deviceScaleFactor: 1 });

{
  const context = await mobile();
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  await save(page, 'home');

  await page.goto(`${BASE}?demo=1`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Mystère 1 sur 7/ }).click();
  await page.waitForSelector('.options');
  await page.getByRole('button', { name: /Écouter le son/ }).click();
  await page.waitForTimeout(2200);
  await save(page, 'guess');

  await page.locator('.option', { hasText: 'Pluie sur des feuilles' }).first().click();
  await page.waitForSelector('.sonic-world');
  await page.waitForTimeout(9200);
  await save(page, 'contemplate');

  await page.getByRole('button', { name: 'Garder cet instant' }).click();
  await page.locator('.word-chip').first().click();
  await page.getByRole('button', { name: 'Déposer dans mon herbier' }).click();
  await page.waitForSelector('.card');
  await page.getByRole('button', { name: 'Terminer pour aujourd’hui' }).click();
  await page.getByRole('button', { name: /Mon herbier sonore/ }).click();
  await page.waitForSelector('.specimen');
  await page.waitForTimeout(600);
  await save(page, 'herbarium');

  await context.close();
}

await browser.close();
