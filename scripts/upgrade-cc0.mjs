#!/usr/bin/env node
/**
 * Remplace les enregistrements simplement « domaine public » par des fichiers
 * explicitement CC0 lorsque Wikimedia Commons en propose un de qualité comparable.
 *
 *   node scripts/upgrade-cc0.mjs            # tous les sons non CC0
 *   node scripts/upgrade-cc0.mjs --only=id1,id2
 *
 * Aucune licence n'est déduite : seuls les fichiers dont la licence déclarée et
 * l'URL de licence sont CC0 sont acceptés (licenceKind === 0).
 */
import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { infos, licenceKind, aiFree, relevance, describe, download as fetchTo, searchAudio } from './lib/commons.mjs';

const run = promisify(execFile);
const FFMPEG =
  process.env.FFMPEG ??
  (await run('python3', ['-c', 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'])).stdout.trim();
const TMP = 'scripts/.media-tmp';
const OUT = 'public/audio/resonances';
const MAX_BYTES = 210 * 1024;

const plan = JSON.parse(await readFile('scripts/media-plan.json', 'utf8'));
const manifestPath = 'scripts/media-manifest.json';
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const onlyArg = process.argv.find((arg) => arg.startsWith('--only='));
const only = onlyArg ? new Set(onlyArg.slice(7).split(',')) : null;

await mkdir(TMP, { recursive: true });

const ffmpeg = (args) => run(FFMPEG, ['-hide_banner', '-loglevel', 'error', ...args], { maxBuffer: 64 * 1024 * 1024 });

async function duration(file) {
  const { stdout } = await run(FFMPEG, ['-hide_banner', '-i', file], { maxBuffer: 32 * 1024 * 1024 }).catch((error) => ({ stdout: error.stderr ?? '' }));
  const match = /Duration: (\d+):(\d+):(\d+\.\d+)/.exec(stdout);
  if (!match) return 0;
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
}

async function encode(source, dest, seconds) {
  const total = await duration(source);
  const window = Math.min(seconds, Math.max(3, total - 0.5));
  const start = Math.max(0, Math.min(total - window, total * 0.2));
  const fadeOut = Math.max(0, window - 0.08).toFixed(2);
  const wav = `${TMP}/cc0-${Date.now()}.wav`;
  await ffmpeg([
    '-ss', String(start), '-t', String(window), '-i', source,
    '-af', `afade=t=in:st=0:d=0.08,afade=t=out:st=${fadeOut}:d=0.08`,
    '-ac', '2', '-ar', '44100', '-y', wav,
  ]);
  const pass1 = await ffmpeg(['-i', wav, '-af', 'loudnorm=I=-18:TP=-1:LRA=11:print_format=json', '-f', 'null', '-']).catch((error) => ({ stderr: error.stderr ?? '' }));
  const json = JSON.parse(/(\{[\s\S]*\})\s*$/.exec(pass1.stderr ?? '')?.[1] ?? '{}');
  const measured = json.input_i
    ? `measured_I=${json.input_i}:measured_LRA=${json.input_lra}:measured_TP=${json.input_tp}:measured_thresh=${json.input_thresh}:offset=${json.target_offset}:linear=true`
    : '';
  await ffmpeg([
    '-i', wav,
    '-af', `loudnorm=I=-18:TP=-1:LRA=11${measured ? `:${measured}` : ''}`,
    '-ac', '2', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '128k', '-map_metadata', '-1', '-y', dest,
  ]);
  await rm(wav, { force: true });
}

const replaced = [];
const kept = [];

for (const entry of manifest) {
  if (entry.audio.license === 'CC0') continue;
  if (only && !only.has(entry.id)) continue;
  const planned = plan.find((item) => item.id === entry.id);
  const query = planned?.audio ?? entry.id.replace(/-/g, ' ');
  const titles = [
    ...new Set([
      ...(await searchAudio(`${query} haswbstatement:P275=Q6938433`)),
      ...(await searchAudio(query)),
    ]),
  ];
  const candidates = [...(await infos(titles)).values()]
    .filter((info) => /^(audio\/|application\/ogg)/.test(info.mime))
    .filter((info) => licenceKind(info) === 0 && aiFree(info))
    .filter((info) => relevance(info, query) >= 1)
    .filter((info) => info.size > 20 * 1024 && info.size < 40 * 1024 * 1024)
    .sort((a, b) => b.size - a.size)
    .slice(0, 4);

  let done = false;
  for (const info of candidates) {
    const source = `${TMP}/cc0-${entry.id}${/\.(\w+)$/.exec(info.url)?.[0] ?? '.bin'}`;
    try {
      await fetchTo(info.url, source, writeFile);
      if ((await duration(source)) < 4) continue;
      const dest = `${OUT}/${entry.id}.mp3`;
      await encode(source, dest, 12);
      const { size } = await run('stat', ['-c', '%s', dest]);
      if (Number(size) > MAX_BYTES) continue;
      const hash = createHash('sha256').update(await readFile(dest)).digest('hex').slice(0, 16);
      entry.audio = {
        ...entry.audio,
        ...describe(info),
        license: 'CC0',
        bytes: Number(size),
        sha256: hash,
        upgradedFrom: entry.audio.license,
        retrievedAt: new Date().toISOString().slice(0, 10),
      };
      replaced.push(`${entry.id} : ${entry.audio.title ?? info.title} (CC0)`);
      done = true;
      break;
    } catch (error) {
      console.warn(`  ! ${entry.id} : ${error.message}`);
    } finally {
      await rm(source, { force: true });
    }
  }
  if (!done) kept.push(entry.id);
  await new Promise((resolve) => setTimeout(resolve, 900));
}

await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`\nRemplacés par du CC0 : ${replaced.length}`);
for (const line of replaced) console.log(`  ✓ ${line}`);
console.log(`\nToujours en domaine public : ${kept.length}`);
for (const id of kept) console.log(`  · ${id}`);
