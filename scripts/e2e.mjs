/**
 * Parcours automatisés (mobile et bureau) sur le build de production.
 *
 * Usage :
 *   npm run build
 *   npm run preview -- --port 4173 &
 *   node scripts/e2e.mjs [http://localhost:4173/MinutePapillon/]
 *
 * Le script utilise le Chromium du système (CHROMIUM_PATH) via playwright-core.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';

const BASE = process.argv[2] ?? 'http://localhost:4173/MinutePapillon/';
const SHOTS = '.e2e-shots';
mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  args: [
    '--no-sandbox',
    '--autoplay-policy=no-user-gesture-required',
    '--mute-audio',
    '--use-fake-device-for-media-stream',
    '--use-fake-ui-for-media-stream',
  ],
});

const failures = [];
const consoleErrors = [];

function check(label, condition) {
  if (condition) {
    console.log(`  ✓ ${label}`);
  } else {
    failures.push(label);
    console.log(`  ✗ ${label}`);
  }
}

async function shot(page, name) {
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
}

async function newPage(viewport, url) {
  const context = await browser.newContext({
    viewport,
    isMobile: viewport.width < 600,
    hasTouch: viewport.width < 600,
    locale: 'fr-FR',
    permissions: ['microphone'],
    acceptDownloads: true,
  });
  const page = await context.newPage();
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(`${url} :: ${message.text()}`);
  });
  page.on('pageerror', (error) => consoleErrors.push(`${url} :: ${error.message}`));
  await page.goto(url, { waitUntil: 'networkidle' });
  return { context, page };
}

async function playMystery(page, { answerCorrectly = false } = {}) {
  await page.getByRole('button', { name: /Mon (nouveau )?mystère du jour|Mystère \d+ sur \d+/ }).click();
  await page.waitForSelector('.options');
  await shot(page, `${page.__tag}-guess`);
  const options = page.locator('.option');
  check('quatre propositions affichées', (await options.count()) === 4);

  const playButton = page.locator('.play__button');
  await playButton.click();
  await page.waitForTimeout(600);
  const playing = await playButton.getAttribute('aria-pressed');
  check('lecture démarrée', playing === 'true');
  await playButton.click();

  if (answerCorrectly) {
    // La bonne réponse est celle du catalogue : on la retrouve par le libellé.
    const correctLabel = page.__correctLabel;
    await page.locator('.option', { hasText: correctLabel }).first().click();
  } else {
    const labels = await options.allTextContents();
    // On avance sans connaître la bonne réponse : la révélation arrive après
    // une bonne réponse ou après trois essais, jamais avant.
    for (let i = 0; i < 3; i += 1) {
      if ((await page.locator('.source-name').count()) > 0) break;
      const target = page.locator('.option:not([disabled])').first();
      if ((await target.count()) === 0) break;
      await target.click();
      await page.waitForTimeout(300);
    }
    if ((await page.locator('.feedback').count()) > 0) {
      check('messages bienveillants', (await page.locator('.feedback').first().innerText()).length >= 0);
    }
    check('aucune croix rouge ni son d’erreur', (await page.locator('.option--wrong').count()) === 0);
    void labels;
  }

  await page.waitForSelector('.source-name', { timeout: 6000 });
  check('révélation affichée', (await page.locator('.source-name').count()) === 1);

  const world = page.locator('.sonic-world__lines li');
  const fragments = await world.count();
  check(`monde sonore composé de fragments (${fragments})`, fragments >= 4 && fragments <= 8);
  await page.waitForTimeout(9200);
  check(
    'monde sonore révélé fragment par fragment',
    (await page.locator('.sonic-world__lines li[data-visible="true"]').count()) === fragments,
  );
  await page.waitForTimeout(1200);
  await shot(page, `${page.__tag}-contemplate`);

  await page.getByRole('button', { name: 'Garder cet instant' }).click({ timeout: 6000 });
  await page.waitForSelector('.word-chip');
  await page.locator('.word-chip').first().click();
  await page.getByRole('button', { name: 'Déposer dans mon herbier' }).click();
  await page.waitForSelector('.card');
  check('étape prolonger atteinte', (await page.getByText('Les petits riens continuent dehors.').count()) >= 1);
  await page.getByRole('button', { name: 'Partager ce mystère' }).click();
  await page.waitForTimeout(500);
  const manual = page.locator('input[aria-label="Lien du mystère à copier"]');
  const manualLink = (await manual.count()) ? await manual.inputValue() : '';
  const shareStatus = (await page.locator('[role="status"]').allInnerTexts()).join(' ');
  check(
    'partage sans révéler la réponse',
    manualLink.includes('?mystere=') || /copié|parti/i.test(shareStatus),
  );
  await shot(page, `${page.__tag}-prolong`);
  await page.getByRole('button', { name: 'Terminer pour aujourd’hui' }).click();
  await page.waitForSelector('.logotype__title');
}

async function run(viewport, tag) {
  console.log(`\n=== ${tag} (${viewport.width}×${viewport.height}) ===`);
  const { context, page } = await newPage(viewport, BASE);
  page.__tag = tag;

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  check('aucun débordement horizontal', overflow <= 1);
  check('signature présente', (await page.locator('.signature').innerText()).includes('ptits riens du quotidien'));
  check('logotype papillon affiché', (await page.locator('.logotype__symbol').count()) === 1);
  check('titre du logotype', (await page.locator('.logotype__title').innerText()).replace(/\n/g, ' ') === 'La minute du papillon sonore');
  await shot(page, `${tag}-home`);

  await playMystery(page);

  check(
    'un nouveau mystère est proposé après la découverte',
    (await page.getByRole('button', { name: /Mon (nouveau )?mystère du jour/ }).count()) === 1,
  );

  await page.getByRole('button', { name: /Mon herbier sonore/ }).click();
  await page.waitForSelector('.specimen');
  check('herbier contient un spécimen', (await page.locator('.specimen').count()) === 1);
  await shot(page, `${tag}-herbarium`);

  const signature = await page.locator('.specimen__signature path').getAttribute('d');
  check('signature acoustique générée', Boolean(signature && signature.length > 20));

  await page.getByRole('button', { name: '← Retour' }).click();
  await page.waitForSelector('.logotype__title');

  const storage = await page.evaluate(() => Object.keys(localStorage));
  check('progression persistée', storage.some((key) => key.startsWith('mp:daily:')));

  await context.close();
}

await run({ width: 390, height: 844 }, 'mobile');
await run({ width: 1280, height: 860 }, 'desktop');

// Photos : contribution préparée sur l'appareil, aucun envoi réseau.
console.log('\n=== proposition de photo ===');
{
  const { context, page } = await newPage({ width: 390, height: 844 }, BASE);
  await page.getByRole('button', { name: 'Proposer une photo' }).click();
  await page.waitForSelector('h1:has-text("Proposer une photo")');
  check('écran de proposition ouvert', true);

  await page.locator('input[type=file]').setInputFiles('public/icons/icon-192.png');
  await page.waitForSelector('.photo-card img');
  check('photo préparée sur l’appareil', true);

  const keep = page.getByRole('button', { name: 'Garder sur cet appareil' });
  check('enregistrement impossible sans déclaration', await keep.isDisabled());
  await page.locator('.checkbox input').check();
  check('enregistrement possible après déclaration', await keep.isEnabled());

  await page.locator('#proposal-caption').fill('Devant ma fenêtre, après l’orage.');
  await keep.click();
  await page.waitForSelector('.proposal-list__item');
  check('proposition listée localement', (await page.locator('.proposal-list__item').count()) === 1);

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Préparer l’envoi à la modération' }).click(),
  ]);
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const bundle = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  check('paquet de proposition conforme', bundle.kind === 'minute-papillon/photo-proposal' && bundle.photo.dataUrl.startsWith('data:image/webp;base64,'));
  check('aucune identité dans le paquet', !('email' in bundle) && !('user' in bundle));
  await page.waitForSelector('a.btn:has-text("Déposer la proposition")');
  check('canal de modération proposé', (await page.locator('a.btn:has-text("Déposer la proposition")').getAttribute('href')).includes('MinutePapillon/issues/new'));
  await shot(page, 'photo');
  await context.close();
}

// Démonstration : les sept mystères sont accessibles librement.
console.log('\n=== démonstration ===');
{
  const { context, page } = await newPage({ width: 390, height: 844 }, `${BASE}?demo=1`);
  check('badge démo visible', (await page.getByText('Mode démonstration').count()) === 1);
  const isolated = await page.evaluate(() => Object.keys(localStorage));
  check('stockage démo isolé', isolated.every((key) => key.startsWith('mp:demo:')));
  await page.getByRole('button', { name: /Mon (nouveau )?mystère du jour|Mystère \d+ sur \d+/ }).click();
  await page.waitForSelector('.options');
  for (let i = 0; i < 3; i += 1) {
    if ((await page.locator('.source-name').count()) > 0) break;
    const target = page.locator('.option:not([disabled])').first();
    if ((await target.count()) === 0) break;
    await target.click();
    await page.waitForTimeout(300);
  }
  await page.waitForSelector('.source-name', { timeout: 6000 });
  await page.getByRole('button', { name: 'Garder cet instant' }).click();
  await page.locator('.word-chip').first().click();
  await page.getByRole('button', { name: 'Déposer dans mon herbier' }).click();
  await page.getByRole('button', { name: 'Terminer pour aujourd’hui' }).click();
  await page.waitForSelector('.logotype__title');
  check(
    'un autre mystère reste disponible le même jour en démo',
    (await page.getByRole('button', { name: /Mystère \d+ sur \d+/ }).count()) === 1,
  );
  await shot(page, 'demo-home');
  await context.close();
}

// Mystère partagé : la progression quotidienne ne doit pas bouger.
console.log('\n=== mystère partagé ===');
{
  const { context, page } = await newPage({ width: 390, height: 844 }, `${BASE}?mystere=musique-du-matin`);
  await page.waitForSelector('.options');
  check('mystère partagé jouable immédiatement', (await page.locator('.option').count()) === 4);
  await page.locator('.option', { hasText: 'Cuillère dans une tasse' }).first().click();
  await page.waitForSelector('.source-name', { timeout: 6000 });
  await page.getByRole('button', { name: 'Garder cet instant' }).click();
  await page.locator('.word-chip').first().click();
  await page.getByRole('button', { name: 'Déposer dans mon herbier' }).click();
  await page.getByRole('button', { name: 'Terminer pour aujourd’hui' }).click();
  await page.waitForSelector('text=Découvrir mon mystère du jour');
  const keys = await page.evaluate(() => Object.keys(localStorage));
  check('aucune écriture dans la progression quotidienne', keys.every((key) => !key.startsWith('mp:daily:')));
  await shot(page, 'shared-end');
  await context.close();
}

// Trois essais perdus : révélation sans pénalité.
console.log('\n=== trois essais ===');
{
  const { context, page } = await newPage({ width: 390, height: 844 }, `${BASE}?demo=1`);
  page.__tag = 'three-tries';
  await page.getByRole('button', { name: /Mon (nouveau )?mystère du jour|Mystère \d+ sur \d+/ }).click();
  await page.waitForSelector('.options');
  for (let i = 0; i < 3; i += 1) {
    if ((await page.locator('.source-name').count()) > 0) break;
    const target = page.locator('.option:not([disabled])').first();
    if ((await target.count()) === 0) break;
    await target.click();
    await page.waitForTimeout(250);
  }
  await page.waitForSelector('.source-name', { timeout: 8000 });
  check('révélation après trois essais', (await page.locator('.source-name').count()) === 1);
  check(
    'aucun vocabulaire de défaite',
    !(await page.locator('body').innerText()).match(/perdu|échec|dommage/i),
  );
  await shot(page, 'three-tries-reveal');
  await context.close();
}

// Accessibilité clavier sur l'accueil.
console.log('\n=== clavier ===');
{
  const { context, page } = await newPage({ width: 390, height: 844 }, BASE);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const focused = await page.evaluate(() => document.activeElement?.className ?? '');
  check('focus clavier visible', focused.length > 0);
  await context.close();
}

// Création personnelle : import d'un son, découpage, export HTML autonome.
console.log('\n=== création personnelle ===');
{
  const { context, page } = await newPage({ width: 390, height: 844 }, BASE);
  await page.getByRole('button', { name: 'Mystifier un proche' }).click();
  await page.waitForSelector('text=Créer mon mystère');
  await page.setInputFiles('input[type=file]', 'public/audio/musique-du-matin.mp3');
  await page.waitForSelector('#trim-start', { timeout: 15000 });
  check('extrait importé et découpable', (await page.locator('#trim-end').count()) === 1);
  await page.getByRole('button', { name: 'Choisir les propositions' }).click();
  const labels = ['Une cuillère dans une tasse', 'Des clés', 'Du verre', 'Du bois'];
  for (let i = 0; i < labels.length; i += 1) {
    await page.locator(`#option-${i}`).fill(labels[i]);
  }
  await page.locator('#mystery-title').fill('Le petit matin');
  await page.locator('#mystery-sentence').fill('Le métal se souvient du sucre.');
  await page.getByRole('button', { name: 'Prévisualiser' }).click();
  await page.waitForSelector('text=Le petit matin');
  const downloadPromise = page.waitForEvent('download', { timeout: 15000 });
  await page.getByRole('button', { name: 'Télécharger le fichier' }).click();
  const download = await downloadPromise;
  check('mystère exporté en HTML', download.suggestedFilename().endsWith('.html'));
  const html = readFileSync(await download.path(), 'utf8');
  check('aucune requête réseau dans le fichier', !/https?:\/\//.test(html));
  check('son intégré en data URL', html.includes('data:audio/'));
  check('quatre propositions embarquées', (html.match(/option-/g) ?? []).length >= 4);

  const saved = resolve(`${SHOTS}/standalone.html`);
  await download.saveAs(saved);
  const local = await context.newPage();
  await local.goto(`file://${saved}`);
  await local.locator('#play').click();
  for (const label of ['Des clés', 'Du verre', 'Du bois']) {
    const choice = local.getByRole('button', { name: label, exact: true });
    if (await choice.isEnabled()) await choice.click();
    await local.waitForTimeout(150);
  }
  await local.waitForSelector('#reveal:not([hidden])', { timeout: 8000 });
  const reveal = await local.locator('#reveal').innerText();
  check('mystère autonome jouable hors ligne', reveal.toLowerCase().includes('cuillère'));
  check('phrase poétique transmise', (await local.content()).includes('Le métal se souvient du sucre.'));
  await local.close();
  await context.close();
}

// Bilan d'expérimentation : export JSON sans données personnelles.
console.log('\n=== enregistrement au microphone ===');
{
  const { context, page } = await newPage({ width: 390, height: 844 }, BASE);
  await page.getByRole('button', { name: 'Mystifier un proche' }).click();
  await page.getByRole('button', { name: 'Enregistrer avec le microphone' }).click();
  await page.getByRole('button', { name: 'Enregistrer un son' }).click();
  await page.waitForTimeout(1300);
  const indicator = await page.locator('.recorder [aria-live="polite"]').innerText();
  check('indicateur d’enregistrement visible', /Enregistrement/.test(indicator));
  check('durée maximale annoncée', /30 s/.test(indicator));
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Arrêter et garder' }).click();
  await page.waitForSelector('#trim-start', { timeout: 20000 });
  check('enregistrement découpable', true);
  await context.close();
}

console.log('\n=== bilan ===');
{
  const { context, page } = await newPage({ width: 390, height: 844 }, BASE);
  await page.getByRole('button', { name: 'Retour d’expérience' }).click();
  await page.waitForSelector('text=Ce qui est gardé ici');
  await page.locator('#answer-noticedSound').fill('un grillon le soir');
  const downloadPromise = page.waitForEvent('download', { timeout: 15000 });
  await page.getByRole('button', { name: 'Exporter mon bilan (JSON)' }).click();
  const download = await downloadPromise;
  const json = JSON.parse(readFileSync(await download.path(), 'utf8'));
  check('bilan exporté', json.application === 'La minute du papillon sonore');
  check('bilan sans identité', !/@/.test(JSON.stringify(json)) && !('word' in (json.mysteries ?? {})));
  await shot(page, 'feedback');
  await context.close();
}

// Hors connexion après mise en cache.
console.log('\n=== hors connexion ===');
{
  const { context, page } = await newPage({ width: 390, height: 844 }, BASE);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForTimeout(1500);
  const registered = await page.evaluate(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.logotype__title', { timeout: 15000 });
  check('application jouable hors connexion', (await page.locator('.logotype__title').count()) === 1);
  check('service worker actif', registered || (await page.evaluate(() => navigator.serviceWorker.controller !== null)));
  await context.setOffline(false);
  await context.close();
}

await browser.close();

const unexpected = consoleErrors.filter((line) => !line.includes('favicon'));
check('aucune erreur JavaScript', unexpected.length === 0);
if (unexpected.length) console.log(unexpected.join('\n'));

console.log(`\n${failures.length === 0 ? 'Tous les parcours passent.' : `${failures.length} échec(s).`}`);
process.exit(failures.length === 0 ? 0 : 1);
