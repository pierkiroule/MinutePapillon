/** Enveloppe normalisée (0..1) d'un signal, pour les signatures graphiques. */
export function computeEnvelope(samples: Float32Array, points = 96): number[] {
  if (samples.length === 0) return new Array(points).fill(0);
  const size = Math.max(1, Math.floor(samples.length / points));
  const envelope: number[] = [];
  let max = 0;
  for (let i = 0; i < points; i += 1) {
    const from = i * size;
    const to = Math.min(samples.length, from + size);
    let sum = 0;
    for (let j = from; j < to; j += 1) sum += samples[j] * samples[j];
    const rms = Math.sqrt(sum / Math.max(1, to - from));
    envelope.push(rms);
    if (rms > max) max = rms;
  }
  if (max <= 0) return envelope.map(() => 0);
  const normalized = envelope.map((value) => Math.pow(value / max, 0.8));
  const mean = normalized.reduce((sum, value) => sum + value, 0) / normalized.length;
  // Contraste autour de la moyenne : les sons continus gardent une respiration visible.
  return normalized.map((value) => Math.min(1, Math.max(0.05, 0.5 + (value - mean) * 1.9)));
}

/** Signature de repli, déterministe, si le décodage audio échoue. */
export function pseudoEnvelope(seed: string, points = 96): number[] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const values: number[] = [];
  let state = hash >>> 0;
  for (let i = 0; i < points; i += 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const noise = state / 0xffffffff;
    const breathing = 0.45 + 0.35 * Math.sin((i / points) * Math.PI * 3 + noise);
    values.push(Math.max(0.06, Math.min(1, breathing * (0.6 + noise * 0.6))));
  }
  return values;
}

/** Chemin SVG symétrique et doux, façon nervure de feuille. */
export function envelopeToPath(
  envelope: number[],
  width: number,
  height: number,
  padding = 2,
): string {
  const points = envelope.length;
  if (points < 2) return '';
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;
  const mid = padding + innerH / 2;
  const stepX = innerW / (points - 1);
  const top: Array<[number, number]> = [];
  const bottom: Array<[number, number]> = [];
  envelope.forEach((value, index) => {
    const x = padding + index * stepX;
    const amplitude = Math.max(0.02, Math.min(1, value)) * (innerH / 2) * 0.84;
    top.push([x, mid - amplitude]);
    bottom.push([x, mid + amplitude]);
  });
  const smooth = (list: Array<[number, number]>) => {
    let d = `M ${list[0][0].toFixed(2)} ${list[0][1].toFixed(2)}`;
    for (let i = 1; i < list.length; i += 1) {
      const [px, py] = list[i - 1];
      const [cx, cy] = list[i];
      const mx = (px + cx) / 2;
      d += ` Q ${px.toFixed(2)} ${py.toFixed(2)} ${mx.toFixed(2)} ${((py + cy) / 2).toFixed(2)}`;
    }
    const last = list[list.length - 1];
    d += ` L ${last[0].toFixed(2)} ${last[1].toFixed(2)}`;
    return d;
  };
  return `${smooth(top)} ${smooth([...bottom].reverse()).replace(/^M/, 'L')} Z`;
}

/** Décodage paresseux du signal, hors du fil principal de lecture. */
export async function decodeEnvelope(
  src: string,
  start: number,
  end: number,
  points = 96,
): Promise<number[]> {
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return pseudoEnvelope(src, points);
  const response = await fetch(src);
  if (!response.ok) return pseudoEnvelope(src, points);
  const buffer = await response.arrayBuffer();
  const ctx = new Ctor();
  try {
    const audio = await ctx.decodeAudioData(buffer);
    const from = Math.max(0, Math.floor(start * audio.sampleRate));
    const to = Math.min(audio.length, Math.floor(end * audio.sampleRate));
    return computeEnvelope(audio.getChannelData(0).subarray(from, to), points);
  } finally {
    void ctx.close();
  }
}
