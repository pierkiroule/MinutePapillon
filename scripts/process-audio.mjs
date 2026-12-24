/**
 * Découpe et normalise la sonothèque.
 *
 * Chaque mystère utilise UN SEUL enregistrement source : l'extrait mystérieux et la
 * séquence contemplative sont deux fenêtres du même fichier. La normalisation est
 * perceptive (EBU R128, deux passes) et sans traitement décoratif.
 *
 * Usage : node scripts/process-audio.mjs [--refresh]
 *   --refresh  retélécharge les originaux dans .audio-cache/
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const FF = process.env.FFMPEG ?? 'ffmpeg';
const CACHE = '.audio-cache';
const OUT = 'public/audio';
const manifest = JSON.parse(readFileSync('scripts/audio-sources.json', 'utf8'));
const { loudnessLufs, truePeakDb, mp3Kbps } = manifest.targets;
const refresh = process.argv.includes('--refresh');

mkdirSync(CACHE, { recursive: true });
mkdirSync(OUT, { recursive: true });

function download(entry) {
  const dest = join(CACHE, entry.source);
  if (existsSync(dest) && !refresh) return dest;
  process.stdout.write(`  téléchargement ${entry.id} … `);
  execFileSync('curl', ['-sSL', '-A', 'MinutePapillon/1.0 (build)', '-o', dest, entry.sourceUrl]);
  console.log(`${(statSync(dest).size / 1024).toFixed(0)} Ko`);
  return dest;
}

function loudnormPass(src, start, end) {
  const result = spawnSync(FF, [
    '-hide_banner', '-nostats', '-ss', String(start), '-to', String(end), '-i', src,
    '-af', `loudnorm=I=${loudnessLufs}:TP=${truePeakDb}:LRA=11:print_format=json`,
    '-f', 'null', '-',
  ], { encoding: 'utf8' });
  return `${result.stdout ?? ''}${result.stderr ?? ''}`;
}

function loudnormParams(output) {
  const json = output.slice(output.lastIndexOf('{'), output.lastIndexOf('}') + 1);
  const m = JSON.parse(json);
  return `loudnorm=I=${loudnessLufs}:TP=${truePeakDb}:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
}

const results = [];
for (const entry of manifest.mysteries) {
  const src = download(entry);
  const windowStart = Math.max(0, Math.min(entry.mystery[0], entry.contemplation[0]) - 1.5);
  const windowEnd = Math.max(entry.mystery[1], entry.contemplation[1]) + 1.5;
  const dest = join(OUT, entry.file);

  const norm = loudnormParams(loudnormPass(src, windowStart, windowEnd));
  const duration = windowEnd - windowStart;

  execFileSync(FF, [
    '-hide_banner', '-nostats', '-y',
    '-ss', String(windowStart), '-to', String(windowEnd), '-i', src,
    '-af', `${norm},afade=t=in:st=0:d=0.02,afade=t=out:st=${(duration - 0.02).toFixed(2)}:d=0.02`,
    '-ac', String(entry.channels), '-ar', '44100',
    '-c:a', 'libmp3lame', '-b:a', `${entry.channels === 1 ? mp3Kbps - 16 : mp3Kbps}k`,
    '-map_metadata', '-1', '-id3v2_version', '0',
    dest,
  ], { stdio: ['ignore', 'ignore', 'inherit'] });

  const size = statSync(dest).size;
  const round = (n) => Math.round(n * 100) / 100;
  results.push({
    id: entry.id,
    file: entry.file,
    duration: round(duration),
    mysteryStart: round(entry.mystery[0] - windowStart),
    mysteryEnd: round(entry.mystery[1] - windowStart),
    contemplationStart: round(entry.contemplation[0] - windowStart),
    contemplationEnd: round(entry.contemplation[1] - windowStart),
    kb: Math.round(size / 1024),
  });
  console.log(`  ${entry.file.padEnd(28)} ${duration.toFixed(1)}s  ${(size / 1024).toFixed(0)} Ko`);
}

const total = results.reduce((sum, r) => sum + r.kb, 0);
writeFileSync('.audio-cache/segments.json', JSON.stringify(results, null, 2));
console.log(`\nSonothèque : ${(total / 1024).toFixed(2)} Mo`);
console.log(JSON.stringify(results, null, 2));
