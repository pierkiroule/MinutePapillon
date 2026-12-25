import { describe, expect, it } from 'vitest';
import { checkSvg, safeFileName, sanitizeSvg } from '../src/lib/ateliers';

const VALID = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><circle cx="120" cy="120" r="40" fill="#8FA78D"/></svg>`;

describe('atelier estampe', () => {
  it('laisse passer un dessin propre', () => {
    expect(sanitizeSvg(VALID)).toContain('<circle');
    expect(checkSvg(VALID).ok).toBe(true);
  });

  it('retire les scripts et les gestionnaires d’événements', () => {
    const dirty = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" onload="alert(1)"><script>fetch('https://exemple.test')</script><rect width="10" height="10" onclick="alert(2)"/></svg>`;
    const clean = sanitizeSvg(dirty);
    expect(clean).not.toMatch(/script/i);
    expect(clean).not.toMatch(/onload|onclick/i);
    expect(checkSvg(dirty).ok).toBe(false);
  });

  it('neutralise les liens et ressources externes', () => {
    const dirty = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><image href="https://exemple.test/x.png"/><use xlink:href="https://exemple.test/y.svg#a"/><a href="https://exemple.test"><rect width="4" height="4"/></a><rect fill="url(https://exemple.test/p.svg#g)" width="2" height="2"/></svg>`;
    const clean = sanitizeSvg(dirty);
    expect(clean).not.toMatch(/exemple\.test/);
    expect(clean).toContain('<rect');
  });

  it('conserve les références internes du dessin', () => {
    const withFragment = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><defs><linearGradient id="g"><stop offset="0"/></linearGradient></defs><rect fill="url(#g)" width="10" height="10"/></svg>`;
    expect(sanitizeSvg(withFragment)).toContain('url(#g)');
  });

  it('refuse un fichier qui n’est pas un SVG ou qui n’a pas de viewBox', () => {
    expect(checkSvg('<html><body>non</body></html>').ok).toBe(false);
    expect(checkSvg('<svg xmlns="http://www.w3.org/2000/svg"><rect width="1" height="1"/></svg>').ok).toBe(false);
  });

  it('refuse un dessin trop lourd pour un petit écran', () => {
    const heavy = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">${'<rect x="0" y="0" width="1" height="1"/>'.repeat(2000)}</svg>`;
    expect(checkSvg(heavy).ok).toBe(false);
  });

  it('produit un nom de fichier sûr', () => {
    expect(safeFileName('Pluie sur une vitre')).toBe('pluie-sur-une-vitre.svg');
    expect(safeFileName('Été — çà et là')).toBe('ete-ca-et-la.svg');
    expect(safeFileName('')).toBe('estampe.svg');
  });
});
