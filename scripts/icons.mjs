/**
 * Génère les icônes PWA à partir de public/icons/icon.svg.
 *
 * Usage : node scripts/icons.mjs
 * Le rendu passe par le Chromium du système (CHROMIUM_PATH), sans dépendance
 * graphique supplémentaire.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const SOURCE = 'public/icons/icon.svg';
const svg = readFileSync(SOURCE, 'utf8');

/** Icône pleine page : le visage occupe le carré. */
const plain = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">${svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace('</svg>', '')}</svg>`;

/** Icône maskable : marge de sécurité de 20 % sur fond ivoire. */
const maskable = (size) => {
  const inner = Math.round(size * 0.76);
  const offset = Math.round((size - inner) / 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <rect width="${size}" height="${size}" fill="#F7F3E9" />
    <g transform="translate(${offset} ${offset})">${svg
      .replace(/^[\s\S]*?<svg[^>]*>/, '')
      .replace('</svg>', '')
      .replace(/<rect width="64" height="64"[^/]*\/>/, '')}</g>
  </svg>`;
};

const targets = [
  { file: 'public/icons/icon-192.png', size: 192, markup: plain(192) },
  { file: 'public/icons/icon-512.png', size: 512, markup: plain(512) },
  { file: 'public/icons/maskable-512.png', size: 512, markup: maskable(512) },
  { file: 'public/icons/apple-touch-icon.png', size: 180, markup: maskable(180) },
];

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  args: ['--no-sandbox'],
});

for (const target of targets) {
  const page = await browser.newPage({
    viewport: { width: target.size, height: target.size },
    deviceScaleFactor: 1,
  });
  await page.setContent(
    `<!doctype html><html><body style="margin:0;background:#F7F3E9">${target.markup}</body></html>`,
    { waitUntil: 'load' },
  );
  const buffer = await page.screenshot({ type: 'png' });
  writeFileSync(target.file, buffer);
  await page.close();
  console.log(`${target.file} — ${target.size}×${target.size}, ${(buffer.length / 1024).toFixed(1)} Ko`);
}

await browser.close();
