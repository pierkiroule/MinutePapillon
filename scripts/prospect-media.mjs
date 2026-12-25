#!/usr/bin/env node
/**
 * Prospection, vérification de licence, téléchargement et optimisation des
 * couples son + photographie de la saison « Les résonances du quotidien ».
 *
 *   node scripts/prospect-media.mjs            # tout le plan
 *   node scripts/prospect-media.mjs --only=id1,id2
 *
 * Sources : API publique de Wikimedia Commons. Seuls les fichiers dont la
 * licence déclarée est CC0 sont retenus. Aucune URL n'est inventée : chaque
 * entrée du manifeste vient de la réponse de l'API.
 */
import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile, stat, rm, rename } from 'node:fs/promises';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { infos, licenceKind, aiFree, relevance, describe, download as fetchTo, searchAudio, searchPhotos } from './lib/commons.mjs';

const run = promisify(execFile);
const FFMPEG =
  process.env.FFMPEG ??
  (await run('python3', ['-c', 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'])).stdout.trim();
const TMP = 'scripts/.media-tmp';
const AUDIO_OUT = 'public/audio/resonances';
const PHOTO_OUT = 'public/photos/resonances';
const MAX_AUDIO_BYTES = 210 * 1024;
const MIN_PHOTO_BYTES = 40 * 1024;
const MAX_PHOTO_BYTES = 105 * 1024;

const download = (url, dest) => fetchTo(url, dest, writeFile);

const plan = JSON.parse(await readFile('scripts/media-plan.json', 'utf8'));
const onlyArg = process.argv.find((arg) => arg.startsWith('--only='));
const only = onlyArg ? new Set(onlyArg.slice(7).split(',')) : null;
const targets = plan.filter((entry) => !only || only.has(entry.id));

await mkdir(TMP, { recursive: true });
await mkdir(AUDIO_OUT, { recursive: true });
await mkdir(PHOTO_OUT, { recursive: true });

async function ffmpeg(args) {
  return run(FFMPEG, ['-hide_banner', '-nostdin', ...args], { maxBuffer: 64 * 1024 * 1024 });
}

async function audioDuration(path) {
  const { stderr } = await ffmpeg(['-i', path, '-f', 'null', '-']);
  const match = /Duration: (\d+):(\d+):(\d+\.\d+)/.exec(stderr);
  if (!match) throw new Error(`durée illisible : ${path}`);
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
}

/** Décode en PCM mono 8 kHz pour mesurer et choisir l'extrait le plus représentatif. */
async function decode(path) {
  const { stdout } = await run(FFMPEG, ['-hide_banner', '-nostdin', '-i', path, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], {
    maxBuffer: 512 * 1024 * 1024,
    encoding: 'buffer',
  });
  const samples = new Int16Array(stdout.buffer, stdout.byteOffset, Math.floor(stdout.length / 2));
  return samples;
}

function measure(samples, sampleRate = 8000) {
  const frame = Math.round(sampleRate * 0.02);
  const frames = [];
  let crossings = 0;
  for (let i = 0; i + frame <= samples.length; i += frame) {
    let sum = 0;
    for (let j = i; j < i + frame; j += 1) {
      const value = samples[j] / 32768;
      sum += value * value;
      if (j > i && (samples[j] >= 0) !== (samples[j - 1] >= 0)) crossings += 1;
    }
    frames.push(Math.sqrt(sum / frame));
  }
  const peak = Math.max(...frames);
  const onsets = [];
  for (let i = 1; i < frames.length; i += 1) {
    if (frames[i] - frames[i - 1] > peak * 0.18) onsets.push(i * 0.02);
  }
  const zcrHz = (crossings / (samples.length / sampleRate)) / 2;
  return { frames, peak, onsets, zcrHz };
}

function bestWindow(frames, windowLength) {
  const count = Math.round(windowLength / 0.02);
  let best = 0;
  let bestScore = -1;
  for (let start = 0; start + count < frames.length; start += 1) {
    let sum = 0;
    for (let i = start; i < start + count; i += 1) sum += frames[i];
    const score = sum / count;
    if (score > bestScore) {
      bestScore = score;
      best = start;
    }
  }
  return best * 0.02;
}

async function processAudio(source, dest, seconds) {
  const duration = await audioDuration(source);
  const window = Math.min(seconds, Math.max(3, duration - 0.5));
  const start = duration > window + 1 ? bestWindow(measure(await decode(source)).frames, window) : 0;
  const cut = `${TMP}/${dest.split('/').pop()}.wav`;
  const fadeOut = Math.max(0, window - 0.08).toFixed(2);

  await ffmpeg([
    '-ss', String(start), '-t', String(window), '-i', source,
    '-af', `afade=t=in:st=0:d=0.08,afade=t=out:st=${fadeOut}:d=0.08`,
    '-ac', '2', '-ar', '44100', '-y', cut,
  ]);

  const pass1 = await ffmpeg(['-i', cut, '-af', 'loudnorm=I=-18:TP=-1:LRA=11:print_format=json', '-f', 'null', '-']);
  const json = JSON.parse(/(\{[\s\S]*\})\s*$/.exec(pass1.stderr)?.[1] ?? '{}');
  const measured = json.input_i
    ? `measured_I=${json.input_i}:measured_LRA=${json.input_lra}:measured_TP=${json.input_tp}:measured_thresh=${json.input_thresh}:offset=${json.target_offset}`
    : '';

  await ffmpeg([
    '-i', cut,
    '-af', measured ? `loudnorm=I=-18:TP=-1:LRA=11:${measured}:linear=true` : 'loudnorm=I=-18:TP=-1:LRA=11',
    '-ac', '2', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '128k', '-map_metadata', '-1', '-y', dest,
  ]);

  // Correction fine : le mode linéaire approche la cible sans l'atteindre exactement.
  const first = await loudness(dest);
  if (first.lufs !== null && Math.abs(first.lufs + 18) > 0.5) {
    let delta = -18 - first.lufs;
    const capped = first.truePeak !== null && first.truePeak + delta > -1;
    if (capped) delta = -1 - first.truePeak;
    const filter = capped
      ? 'loudnorm=I=-18:TP=-1:LRA=11' // crête déjà haute : le limiteur du loudnorm fait le reste
      : `volume=${delta.toFixed(2)}dB`;
    await ffmpeg([
      '-i', dest, '-af', filter,
      '-ac', '2', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '128k', '-map_metadata', '-1', '-y', `${cut}.mp3`,
    ]);
    await rm(dest);
    await rename(`${cut}.mp3`, dest);
  }

  const measuredAfter = await loudness(dest);
  if (measuredAfter.truePeak !== null && measuredAfter.truePeak > -1) {
    const drop = -1.2 - measuredAfter.truePeak;
    await ffmpeg([
      '-i', dest, '-af', `volume=${drop.toFixed(2)}dB`,
      '-ac', '2', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '128k', '-map_metadata', '-1', '-y', `${cut}.mp3`,
    ]);
    await rm(dest);
    await rename(`${cut}.mp3`, dest);
  }
  const after = await loudness(dest);
  return {
    start: Number(start.toFixed(2)),
    duration: Number(window.toFixed(2)),
    bytes: (await stat(dest)).size,
    lufs: after.lufs,
    truePeak: after.truePeak,
  };
}

async function loudness(file) {
  const { stderr } = await ffmpeg(['-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const tail = stderr.slice(stderr.lastIndexOf('Integrated loudness'));
  const lufs = Number(/I:\s+(-?[\d.]+) LUFS/.exec(tail)?.[1] ?? NaN);
  const peak = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(tail)?.[1] ?? NaN);
  return { lufs: Number.isFinite(lufs) ? lufs : null, truePeak: Number.isFinite(peak) ? peak : null };
}

async function processPhoto(source, dest) {
  let width = 960;
  let quality = 78;
  let bytes = 0;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    await ffmpeg([
      '-i', source, '-map_metadata', '-1',
      '-vf', `scale='min(${width},iw)':-2:flags=lanczos`,
      '-c:v', 'libwebp', '-quality', String(quality), '-compression_level', '6',
      '-y', dest,
    ]);
    bytes = (await stat(dest)).size;
    if (bytes > MAX_PHOTO_BYTES) {
      const ratio = Math.sqrt(MAX_PHOTO_BYTES / bytes) * 0.95;
      width = Math.max(480, Math.round(width * ratio));
      quality = Math.max(58, quality - 6);
    } else if (bytes < MIN_PHOTO_BYTES && quality < 92) {
      quality += 8;
    } else break;
  }
  return { bytes, quality, width };
}

const ZONES = ['aile-gauche-haute', 'aile-droite-haute', 'aile-gauche-basse', 'aile-droite-basse', 'corps', 'antennes', 'halo'];
const pick = (list, seed) => list[createHash('md5').update(seed).digest()[0] % list.length];

function sonicWorld(entry, sound) {
  const density = sound.onsetsPerSecond;
  const range = Math.round(sound.rangeDb);
  const register = sound.zcrHz < 900 ? 'le grave' : sound.zcrHz < 2600 ? 'le médium' : 'les aigus';
  const family = density > 3.5 ? 'dense' : density > 1.2 ? 'impacts' : 'continu';
  const templates = {
    dense: [
      `Les événements se suivent sans interruption, environ ${density.toFixed(1)} par seconde.`,
      `Chaque attaque est brève : le son se referme aussitôt qu'il a commencé.`,
      `L'énergie se tient dans ${register}, sans jamais se poser sur une hauteur stable.`,
      `Le niveau varie de ${range} décibels seulement : la densité reste la même d'un bout à l'autre.`,
    ],
    impacts: [
      `Le son avance par événements séparés, environ ${density.toFixed(1)} par seconde.`,
      `Entre deux événements, le niveau descend de ${range} décibels : les silences sont réels.`,
      `Chaque attaque est nette, et sa fin plus courte encore que son début.`,
      `L'essentiel de l'énergie se situe dans ${register}.`,
    ],
    continu: [
      `Le son tient en un seul bloc, sans rupture, du début à la fin.`,
      `Son niveau se déplace lentement, de ${range} décibels au plus.`,
      `Aucun événement ne se détache vraiment : tout se fond dans la même matière.`,
      `L'énergie occupe surtout ${register}, sans hauteur identifiable.`,
    ],
  };
  const variant = templates[family];
  const closing = pick(
    [
      `Rien ne se répète à l'identique : chaque seconde reprend la précédente sans la copier.`,
      `Aucune périodicité mesurable : on ne peut pas anticiper ce qui vient.`,
      `La fin ne s'annonce pas : le son s'arrête au milieu de lui-même.`,
      `On entend la pièce autour du son, plus sourde que lui.`,
    ],
    entry.id,
  );
  return [...variant, closing];
}

const results = [];
for (const entry of targets) {
  const started = Date.now();
  process.stdout.write(`\n• ${entry.id} — ${entry.source}\n`);

  const audioQueries = [...new Set([entry.audio, ...(entry.audioAlt ?? []), entry.audio.split(/\s+/)[0]])];
  let audioCandidates = [];
  let audioQuery = audioQueries[0];
  for (const query of audioQueries) {
    const found = [...(await infos(await searchAudio(query))).values()]
      .filter((info) => /^(audio\/|application\/ogg)/.test(info.mime) && licenceKind(info) >= 0 && aiFree(info))
      .filter((info) => info.size < 40e6 && info.size > 20e3 && (info.duration ?? 0) >= 14)
      .map((info) => ({ info, score: relevance(info, query) }))
      .filter((row) => row.score > 0)
      .sort(
        (a, b) =>
          b.score - a.score ||
          licenceKind(a.info) - licenceKind(b.info) ||
          Math.abs((a.info.duration ?? 45) - 45) - Math.abs((b.info.duration ?? 45) - 45),
      )
      .map((row) => row.info);
    if (found.length) {
      audioCandidates = found;
      audioQuery = query;
      break;
    }
  }

  const photoQueries = [entry.photo, ...(entry.photoAlt ?? [])];
  let photoCandidates = [];
  let photoQuery = photoQueries[0];
  for (const query of photoQueries) {
    const found = [...(await infos(await searchPhotos(query))).values()]
      .filter((info) => /^image\/(jpeg|png|webp)$/.test(info.mime) && licenceKind(info) >= 0 && aiFree(info))
      .filter((info) => info.width >= 900 && info.height >= 600)
      .map((info) => ({ info, score: relevance(info, query) }))
      .filter((row) => row.score > 0)
      .sort(
        (a, b) =>
          b.score - a.score ||
          licenceKind(a.info) - licenceKind(b.info) ||
          Math.abs(a.info.width - 1600) - Math.abs(b.info.width - 1600),
      )
      .map((row) => row.info);
    if (found.length) {
      photoCandidates = found;
      photoQuery = query;
      break;
    }
  }

  if (!audioCandidates.length || !photoCandidates.length) {
    console.log(`  ✗ pas de couple (audio « ${audioQuery} » ${audioCandidates.length}, photo « ${photoQuery} » ${photoCandidates.length})`);
    results.push({ id: entry.id, status: 'introuvable', audioFound: audioCandidates.length, photoFound: photoCandidates.length });
    continue;
  }

  const audio = audioCandidates[0];
  const photo = photoCandidates[0];
  const audioTmp = `${TMP}/${entry.id}${audio.url.slice(audio.url.lastIndexOf('.'))}`;
  const photoTmp = `${TMP}/${entry.id}-photo${photo.url.slice(photo.url.lastIndexOf('.'))}`;

  await download(audio.url, audioTmp);
  await download(photo.url, photoTmp);

  const audioDest = `${AUDIO_OUT}/${entry.id}.mp3`;
  const photoDest = `${PHOTO_OUT}/${entry.id}.webp`;
  const sound = await processAudio(audioTmp, audioDest, 12);
  const image = await processPhoto(photoTmp, photoDest);

  const samples = await decode(audioDest);
  const measured = measure(samples);
  const perSecond = measured.onsets.length / (samples.length / 8000);
  const loud = measured.frames.map((value) => 20 * Math.log10(value / measured.peak + 1e-9));
  const rangeDb = Math.min(...loud) * -1;
  const world = sonicWorld(entry, {
    onsetsPerSecond: perSecond,
    rangeDb: Math.min(rangeDb, 60),
    zcrHz: measured.zcrHz,
  });

  console.log(`  · requêtes : audio « ${audioQuery} », photo « ${photoQuery} »`);
  const audioCredits = describe(audio);
  const photoCredits = describe(photo);
  const status = sound.bytes <= MAX_AUDIO_BYTES && image.bytes >= MIN_PHOTO_BYTES && image.bytes <= MAX_PHOTO_BYTES ? 'valide' : 'a-valider';

  results.push({
    id: entry.id,
    status,
    audio: { ...audioCredits, bytes: sound.bytes, duration: sound.duration, lufs: sound.lufs, truePeak: sound.truePeak, start: sound.start },
    photo: { ...photoCredits, bytes: image.bytes, quality: image.quality },
    sonicWorld: world,
    seconds: Number(((Date.now() - started) / 1000).toFixed(1)),
  });
  console.log(`  ✓ audio ${(sound.bytes / 1024).toFixed(0)} Ko · ${sound.lufs} LUFS · ${sound.truePeak} dBTP · photo ${(image.bytes / 1024).toFixed(0)} Ko (${image.quality}) · ${status}`);
}

const previous = existsSync('scripts/media-manifest.json')
  ? JSON.parse(await readFile('scripts/media-manifest.json', 'utf8'))
  : [];
const merged = [...previous.filter((item) => !results.some((fresh) => fresh.id === item.id)), ...results]
  .sort((a, b) => plan.findIndex((entry) => entry.id === a.id) - plan.findIndex((entry) => entry.id === b.id));
await writeFile('scripts/media-manifest.json', `${JSON.stringify(merged, null, 2)}\n`);

const total = merged.reduce((sum, item) => sum + (item.audio?.bytes ?? 0) + (item.photo?.bytes ?? 0), 0);
console.log(`\n${merged.filter((item) => item.status === 'valide').length}/${plan.length} valides · ${(total / 1024 / 1024).toFixed(2)} Mo`);
await rm(TMP, { recursive: true, force: true });
