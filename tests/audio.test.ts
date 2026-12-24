import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { seasonOne } from '../src/content/season-one';
import manifest from '../src/content/audio-manifest.json';

const PUBLIC = join(process.cwd(), 'public');

interface ManifestFile {
  id: string;
  file: string;
  duration: number;
  mystery: number[];
  contemplation: number[];
  bytes: number;
  fits: boolean;
}

const files = (manifest as unknown as { files: ManifestFile[] }).files;

describe('sonothèque', () => {
  it('fournit un fichier audio présent pour chaque mystère', () => {
    for (const mystery of seasonOne.mysteries) {
      const path = join(PUBLIC, mystery.audioSrc);
      expect(existsSync(path), `${mystery.audioSrc} manquant`).toBe(true);
      expect(statSync(path).size).toBeGreaterThan(50_000);
    }
  });

  it('reste sous les 5 Mo au total', () => {
    const total = seasonOne.mysteries.reduce(
      (sum, mystery) => sum + statSync(join(PUBLIC, mystery.audioSrc)).size,
      0,
    );
    expect(total).toBeLessThan(5 * 1024 * 1024);
  });

  it('garde chaque fenêtre à l’intérieur du fichier réel', () => {
    for (const mystery of seasonOne.mysteries) {
      const entry = files.find((file) => file.id === mystery.id);
      expect(entry, `aucune entrée de manifeste pour ${mystery.id}`).toBeDefined();
      if (!entry) continue;
      expect(entry.file).toBe(mystery.audioSrc.replace('audio/', ''));
      expect(mystery.contemplationEnd).toBeLessThanOrEqual(entry.duration + 0.05);
      expect(mystery.mysteryEnd).toBeLessThanOrEqual(entry.duration + 0.05);
      expect(entry.fits).toBe(true);
    }
  });

  it('décrit le même découpage que le manifeste', () => {
    for (const mystery of seasonOne.mysteries) {
      const entry = files.find((file) => file.id === mystery.id);
      if (!entry) continue;
      expect(entry.mystery).toEqual([mystery.mysteryStart, mystery.mysteryEnd]);
      expect(entry.contemplation).toEqual([
        mystery.contemplationStart,
        mystery.contemplationEnd,
      ]);
    }
  });

  it('n’utilise qu’un seul fichier par mystère', () => {
    const used = seasonOne.mysteries.map((mystery) => mystery.audioSrc);
    expect(new Set(used).size).toBe(used.length);
  });
});
