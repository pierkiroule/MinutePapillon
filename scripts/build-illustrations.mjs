#!/usr/bin/env node
/**
 * Les estampes acoustiques : 25 illustrations originales, en SVG, une par son.
 *
 *   node scripts/build-illustrations.mjs
 *
 * Chaque estampe est composée à la main dans ce fichier : aucune bibliothèque
 * de pictogrammes, aucun tracé génératif aléatoire. Le langage graphique est
 * commun (papier ivoire, encre fine, lavis translucides) ; les motifs, eux,
 * sont propres à chaque phénomène sonore.
 *
 * Sortie : public/illustrations/<id>.svg
 */
import { mkdir, writeFile } from 'node:fs/promises';

const OUT = 'public/illustrations';

const INK = '#303D37';
const SAUGE = '#8FA78D';
const OCRE = '#D4A45F';
const BRUME = '#9BB8C5';
const TERRA = '#BF8978';
const VERT = '#5C7A5E';
const BRUN = '#A9805C';
const ARGILE = '#C6A98F';

const n = (value) => Number(value.toFixed(2));

/** Lavis translucide : la forme porte la couleur, l'opacité fait le pigment. */
const wash = (d, fill, opacity = 0.16) =>
  `<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;

const ellipse = (cx, cy, rx, ry, fill, opacity = 0.16, rotate = 0) =>
  `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" opacity="${opacity}"${
    rotate ? ` transform="rotate(${n(rotate)} ${n(cx)} ${n(cy)})"` : ''
  }/>`;

/** Trait d'encre : la pression varie, l'épaisseur reste fine. */
const ink = (d, { width = 1.1, opacity = 0.82, color = INK, dash } = {}) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"${
    dash ? ` stroke-dasharray="${dash}"` : ''
  }/>`;

const dot = (cx, cy, r, fill = INK, opacity = 0.5) =>
  `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}" opacity="${opacity}"/>`;

/** Goutte : pointe en haut, ventre en bas. */
const drop = (cx, cy, r, fill, opacity = 0.3) =>
  `<path d="M${n(cx)} ${n(cy - r * 2.1)} C${n(cx + r * 0.9)} ${n(cy - r * 0.7)} ${n(cx + r)} ${n(cy + r * 0.4)} ${n(cx)} ${n(cy + r)} C${n(cx - r)} ${n(cy + r * 0.4)} ${n(cx - r * 0.9)} ${n(cy - r * 0.7)} ${n(cx)} ${n(cy - r * 2.1)}Z" fill="${fill}" opacity="${opacity}"/>`;

/** Onde concentrique, pour ce qui rayonne. */
const ripple = (cx, cy, r, opacity = 0.3, color = INK, width = 0.9, squash = 0.32) =>
  `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(r)}" ry="${n(r * squash)}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${opacity}"/>`;

/** Grain de pigment : petites touches irrégulières, jamais un dégradé. */
const grains = (points, fill, opacity = 0.18) =>
  points.map(([x, y, r]) => dot(x, y, r, fill, opacity)).join('');

const wrap = (id, title, body, note) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" role="img" aria-labelledby="t-${id} d-${id}">
  <title id="t-${id}">${title}</title>
  <desc id="d-${id}">${note}</desc>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
${body}
  </g>
</svg>
`;

/* ------------------------------------------------------------------ */
/* Les vingt-cinq estampes                                             */
/* ------------------------------------------------------------------ */

const scenes = {
  'tic-tac-horloge': () => `
    ${ellipse(120, 118, 76, 76, OCRE, 0.1)}
    ${ink('M120 42a76 76 0 1 1-0.1 0', { width: 1.4 })}
    ${ink('M120 52a66 66 0 1 1-0.1 0', { width: 0.7, opacity: 0.5 })}
    ${Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const long = i % 3 === 0;
      const r1 = long ? 54 : 60;
      return ink(
        `M${n(120 + Math.cos(a) * r1)} ${n(118 + Math.sin(a) * r1)}L${n(120 + Math.cos(a) * 66)} ${n(118 + Math.sin(a) * 66)}`,
        { width: long ? 1.4 : 0.8, opacity: long ? 0.8 : 0.45 },
      );
    }).join('')}
    ${ink('M120 118L120 74', { width: 1.6 })}
    ${ink('M120 118L158 132', { width: 1.2 })}
    ${dot(120, 118, 3.2, INK, 0.7)}
    ${ink('M78 168a44 44 0 0 1 84 0', { width: 0.8, opacity: 0.35, dash: '2 5' })}
    ${ink('M120 156v34', { width: 0.9, opacity: 0.5 })}
    ${ellipse(120, 192, 12, 6, OCRE, 0.35)}
    ${grains([[72, 96, 1.1], [166, 104, 0.9], [96, 168, 1], [150, 176, 0.8], [120, 60, 0.9]], OCRE, 0.22)}`,

  'porte-qui-s-ouvre': () => `
    ${wash('M84 56 L84 196 L46 186 L46 66 Z', TERRA, 0.14)}
    ${ink('M84 56L84 196', { width: 1.3 })}
    ${ink('M84 56L136 44L136 208L84 196', { width: 1.3 })}
    ${ink('M136 44L136 208', { width: 0.8, opacity: 0.4 })}
    ${ink('M46 66L46 186L84 196', { width: 1 })}
    ${ink('M46 66L84 56', { width: 1 })}
    ${dot(126, 128, 2.6, OCRE, 0.9)}
    ${ink('M60 196a74 74 0 0 1 0-140', { width: 0.7, opacity: 0.3, dash: '3 6' })}
    ${grains([[150, 70, 1.4], [162, 96, 1], [176, 120, 1.6], [158, 150, 1.2], [172, 180, 1]], OCRE, 0.2)}
    ${wash('M146 62 C176 92 176 156 146 190 L196 196 L196 52 Z', OCRE, 0.09)}`,

  'pluie-sur-une-vitre': () => `
    ${wash('M40 44 L200 44 L200 196 L40 196 Z', BRUME, 0.1)}
    ${ink('M40 44L200 44L200 196L40 196Z', { width: 1.2 })}
    ${ink('M120 44L120 196', { width: 0.6, opacity: 0.28 })}
    ${ink('M40 120L200 120', { width: 0.6, opacity: 0.28 })}
    ${drop(72, 92, 6, BRUME, 0.45)}
    ${drop(148, 74, 4.5, BRUME, 0.4)}
    ${drop(96, 150, 5, BRUME, 0.42)}
    ${drop(170, 138, 7, BRUME, 0.35)}
    ${ink('M72 100c2 14-4 22 2 34', { width: 0.9, opacity: 0.4 })}
    ${ink('M96 158c-3 12 3 20-1 30', { width: 0.9, opacity: 0.35 })}
    ${ink('M170 148c2 10-3 16 1 24', { width: 0.9, opacity: 0.3 })}
    ${wash('M40 176 C86 168 148 184 200 174 L200 196 L40 196 Z', BRUME, 0.2)}`,

  'feu-crepitant': () => `
    ${wash('M64 190 C88 176 152 176 176 190 Z', BRUN, 0.3)}
    ${ink('M64 190C88 176 152 176 176 190', { width: 1.2 })}
    ${ink('M74 190L166 190', { width: 0.8, opacity: 0.35 })}
    ${wash('M120 96 C138 128 150 148 132 172 C124 184 108 184 102 172 C88 148 104 128 120 96 Z', OCRE, 0.3)}
    ${wash('M118 122 C128 144 132 158 122 170 C114 178 106 174 106 164 C106 150 112 136 118 122 Z', TERRA, 0.35)}
    ${ink('M120 96C138 128 150 148 132 172C124 184 108 184 102 172C88 148 104 128 120 96Z', { width: 1 })}
    ${ink('M108 168c8-14 4-28 12-40', { width: 0.8, opacity: 0.4 })}
    ${grains([[92, 104, 1.4], [150, 112, 1.1], [160, 140, 0.9], [78, 136, 1], [128, 84, 1.2], [146, 168, 1]], OCRE, 0.4)}`,

  ronronnement: () => `
    ${wash('M74 172 C68 140 88 116 120 116 C152 116 172 140 166 172 C158 188 82 188 74 172 Z', ARGILE, 0.2)}
    ${ink('M74 172C68 140 88 116 120 116C152 116 172 140 166 172', { width: 1.2 })}
    ${ink('M166 172c-8 16-84 16-92 0', { width: 1.2 })}
    ${ink('M92 122c-4-12 2-20 8-18 4 2 6 8 12 8s8-6 12-8c6-2 12 6 8 18', { width: 1.1 })}
    ${ink('M104 146c4-3 8-3 12 0', { width: 1.2, opacity: 0.7 })}
    ${ink('M136 146c4-3 8-3 12 0', { width: 1.2, opacity: 0.7 })}
    ${ink('M118 158c2 2 4 2 6 0', { width: 0.9, opacity: 0.55 })}
    ${ink('M96 168c10 4 38 4 48 0', { width: 0.7, opacity: 0.3 })}
    ${ink('M172 160c12-2 20-10 22-22', { width: 0.9, opacity: 0.4 })}
    ${[0, 1, 2].map((i) => ripple(120, 190 + i * 6, 46 + i * 13, 0.2 - i * 0.05, OCRE, 0.8, 0.14)).join('')}
    ${grains([[100, 134, 0.9], [142, 136, 0.8]], ARGILE, 0.3)}`,

  'carillon-eolien': () => `
    ${ink('M120 40L120 92', { width: 0.8, opacity: 0.45 })}
    ${ink('M74 92L166 92', { width: 1.1, opacity: 0.55 })}
    ${[
      [88, 92, 62],
      [106, 92, 78],
      [124, 92, 52],
      [142, 92, 70],
      [158, 92, 44],
    ]
      .map(
        ([x, y, len]) => `
      ${ink(`M${x} ${y}L${x} ${y + len}`, { width: 0.7, opacity: 0.4 })}
      ${wash(`M${x - 5} ${y + len} L${x + 5} ${y + len} L${x + 4} ${y + len + 34} L${x - 4} ${y + len + 34} Z`, BRUME, 0.2)}
      ${ink(`M${x - 5} ${y + len}L${x + 5} ${y + len}L${x + 4} ${y + len + 34}L${x - 4} ${y + len + 34}Z`, { width: 0.9 })}`,
      )
      .join('')}
    ${ink('M60 60c14-8 24 6 38-2', { width: 0.8, opacity: 0.3 })}
    ${ink('M150 52c12-6 22 4 34-4', { width: 0.8, opacity: 0.25 })}
    ${grains([[86, 200, 1], [122, 206, 1.2], [154, 198, 0.9]], BRUME, 0.3)}`,

  'pas-dans-le-gravier': () => `
    ${wash('M28 186 C70 168 176 168 212 186 L212 200 L28 200 Z', ARGILE, 0.28)}
    ${ink('M28 186C70 168 176 168 212 186', { width: 1 })}
    ${Array.from({ length: 18 }, (_, i) => {
      const x = 40 + ((i * 37) % 160);
      const y = 176 + ((i * 13) % 18);
      return ellipse(x, y, 4 + (i % 3), 2.6 + (i % 2), BRUN, 0.25, i * 17);
    }).join('')}
    ${wash('M96 96 C96 78 114 70 128 78 C142 70 160 80 158 98 C156 116 138 122 126 116 C114 122 96 114 96 96 Z', TERRA, 0.16)}
    ${ink('M96 96C96 78 114 70 128 78C142 70 160 80 158 98C156 116 138 122 126 116C114 122 96 114 96 96Z', { width: 1.2 })}
    ${ink('M106 100c6 6 16 8 24 4', { width: 0.7, opacity: 0.3 })}
    ${ink('M112 128c-2 14-2 26 0 38', { width: 0.8, opacity: 0.25, dash: '4 6' })}
    ${ink('M144 128c2 14 2 26 0 38', { width: 0.8, opacity: 0.25, dash: '4 6' })}`,

  'vagues-sur-les-galets': () => `
    ${wash('M32 150 C74 132 168 132 210 152 L210 202 L32 202 Z', BRUME, 0.2)}
    ${[0, 1, 2, 3].map((i) => ink(`M34 ${150 + i * 13}c26-11 52 9 78-2s52 11 78-2`, { width: 0.9 - i * 0.1, opacity: 0.5 - i * 0.1 })).join('')}
    ${[
      [70, 176, 16, 10, -12],
      [110, 186, 12, 8, 8],
      [146, 174, 18, 11, -6],
      [178, 190, 11, 7, 14],
      [98, 166, 9, 6, -18],
    ]
      .map(
        ([x, y, rx, ry, rot]) => `
      ${ellipse(x, y, rx, ry, ARGILE, 0.4, rot)}
      ${ink(`M${n(x - rx * 0.8)} ${n(y + ry * 0.2)}a${n(rx)} ${n(ry)} 0 0 1 ${n(rx * 1.6)} 0`, { width: 0.8, opacity: 0.4 })}`,
      )
      .join('')}
    ${ink('M52 118c14-8 26 6 40-2s26 6 40-2 26 6 40-2', { width: 0.7, opacity: 0.22 })}
    ${grains([[60, 132, 1], [128, 128, 1.1], [190, 136, 0.9]], BRUME, 0.28)}`,

  'page-tournee': () => `
    ${wash('M54 60 L186 60 L186 186 L54 186 Z', ARGILE, 0.12)}
    ${ink('M54 60L186 60L186 186L54 186Z', { width: 1.1 })}
    ${ink('M120 60L120 186', { width: 0.6, opacity: 0.25 })}
    ${wash('M120 62 C148 74 148 172 120 184 C100 172 100 74 120 62 Z', OCRE, 0.14)}
    ${ink('M120 62C148 74 148 172 120 184', { width: 1.2 })}
    ${ink('M120 62C100 74 100 172 120 184', { width: 1, opacity: 0.6 })}
    ${[0, 1, 2, 3, 4].map((i) => ink(`M66 ${84 + i * 18}c12-4 26 4 40-1`, { width: 0.6, opacity: 0.22 })).join('')}
    ${[0, 1, 2, 3].map((i) => ink(`M138 ${92 + i * 18}c10-3 20 3 34-1`, { width: 0.6, opacity: 0.2 })).join('')}
    ${grains([[172, 96, 1], [160, 140, 1.2], [178, 168, 0.9]], OCRE, 0.22)}`,

  'fruit-croque': () => `
    ${wash('M120 74 C154 74 176 102 174 134 C172 168 148 190 120 190 C92 190 68 168 66 134 C64 102 86 74 120 74 Z', TERRA, 0.18)}
    ${ink('M120 74C154 74 176 102 174 134C172 168 148 190 120 190C92 190 68 168 66 134C64 102 86 74 120 74Z', { width: 1.3 })}
    ${wash('M150 82 C168 92 176 112 174 132 C168 108 160 94 146 86 Z', OCRE, 0.16)}
    ${ink('M120 74c2-12 10-18 20-20', { width: 1.1 })}
    ${wash('M138 48 C152 40 168 46 170 58 C160 66 144 62 138 48 Z', SAUGE, 0.3)}
    ${ink('M138 48C152 40 168 46 170 58C160 66 144 62 138 48Z', { width: 1 })}
    ${ink('M104 96c-8 10-10 26-6 40', { width: 0.7, opacity: 0.3 })}
    ${ink('M120 96a16 16 0 1 0 0.1 0', { width: 0, opacity: 0 })}
    ${ink('M104 120a18 18 0 0 1 26-12', { width: 1, opacity: 0.35 })}
    ${grains([[96, 150, 1.1], [150, 156, 0.9], [120, 168, 0.8]], TERRA, 0.3)}`,

  bouilloire: () => `
    ${wash('M76 118 C76 106 164 106 164 118 C172 152 156 182 120 182 C84 182 68 152 76 118 Z', OCRE, 0.16)}
    ${ink('M76 118C76 106 164 106 164 118C172 152 156 182 120 182C84 182 68 152 76 118Z', { width: 1.3 })}
    ${ink('M120 106L120 96', { width: 1 })}
    ${ellipse(120, 94, 8, 3, OCRE, 0.4)}
    ${ink('M164 122c14 6 20 18 16 32', { width: 1.1 })}
    ${ink('M76 124c-16 6-22 18-18 30', { width: 1 })}
    ${[0, 1, 2].map((i) => ink(`M${104 + i * 8} 88c-6-12 6-18 0-30s6-18 0-26`, { width: 0.8, opacity: 0.3 - i * 0.05 })).join('')}
    ${grains([[92, 140, 1.1], [140, 148, 0.9], [118, 164, 1]], OCRE, 0.28)}`,

  balancoire: () => `
    ${ink('M64 62L64 176', { width: 1.2, opacity: 0.6 })}
    ${ink('M176 62L176 176', { width: 1.2, opacity: 0.6 })}
    ${ink('M52 62L188 62', { width: 1.3 })}
    ${ink('M120 62L120 132', { width: 0.8, opacity: 0.35, dash: '3 6' })}
    ${ink('M96 62L92 148', { width: 0.8, opacity: 0.5 })}
    ${ink('M144 62L148 148', { width: 0.8, opacity: 0.5 })}
    ${wash('M84 148 L156 148 L152 158 L88 158 Z', BRUN, 0.3)}
    ${ink('M84 148L156 148L152 158L88 158Z', { width: 1.1 })}
    ${ink('M40 176a80 42 0 0 1 160 0', { width: 0.8, opacity: 0.28, dash: '4 7' })}
    ${ink('M28 180a92 52 0 0 1 184 0', { width: 0.7, opacity: 0.18, dash: '4 9' })}
    ${grains([[70, 100, 1], [170, 108, 0.9], [120, 92, 1.1]], SAUGE, 0.3)}`,

  cloche: () => `
    ${wash('M120 62 C96 62 92 96 90 122 C88 142 80 156 74 166 L166 166 C160 156 152 142 150 122 C148 96 144 62 120 62 Z', OCRE, 0.16)}
    ${ink('M120 62C96 62 92 96 90 122C88 142 80 156 74 166L166 166C160 156 152 142 150 122C148 96 144 62 120 62Z', { width: 1.3 })}
    ${ink('M74 166L166 166', { width: 1.3 })}
    ${ink('M120 52L120 62', { width: 1.1 })}
    ${ink('M110 174a10 10 0 0 0 20 0', { width: 1 })}
    ${ink('M96 96c8-6 18-8 24-8', { width: 0.7, opacity: 0.3 })}
    ${[0, 1, 2].map((i) => ink(`M${46 - i * 6} ${104 + i * 16}a${86 + i * 14} ${86 + i * 14} 0 0 1 ${-4} ${-8}`, { width: 0.7, opacity: 0.22 - i * 0.05 })).join('')}
    ${[0, 1, 2].map((i) => ink(`M${194 + i * 6} ${104 + i * 16}a${86 + i * 14} ${86 + i * 14} 0 0 0 ${4} ${-8}`, { width: 0.7, opacity: 0.22 - i * 0.05 })).join('')}
    ${grains([[88, 132, 1], [152, 128, 1.1], [120, 148, 0.9]], OCRE, 0.24)}`,

  'feuilles-dans-le-vent': () => `
    ${ink('M40 96c22-14 40 10 62-4s40 10 62-4 26 4 36-2', { width: 0.8, opacity: 0.28 })}
    ${ink('M34 140c26-16 46 12 72-4s46 12 72-4 24 6 30 0', { width: 0.7, opacity: 0.2 })}
    ${[
      [96, 92, -24, SAUGE],
      [140, 120, 18, OCRE],
      [104, 156, -10, TERRA],
    ]
      .map(
        ([x, y, rot, color]) => `
      ${ellipse(x, y, 26, 12, color, 0.24, rot)}
      ${ink(`M${n(x - 22)} ${n(y)}q22-12 44 0q-22 12-44 0`, { width: 1, opacity: 0.55 })}
      ${ink(`M${n(x - 20)} ${n(y)}l40 0`, { width: 0.6, opacity: 0.3 })}`,
      )
      .join('')}
    ${grains([[70, 120, 1], [176, 96, 1.1], [150, 172, 0.9], [84, 178, 1]], SAUGE, 0.26)}`,

  'chant-d-oiseau': () => `
    ${wash('M88 128 C88 108 108 96 130 100 C150 104 158 120 150 134 C140 150 108 152 96 142 Z', BRUME, 0.2)}
    ${ink('M88 128C88 108 108 96 130 100C150 104 158 120 150 134C140 150 108 152 96 142Z', { width: 1.2 })}
    ${ink('M150 110c8-4 14-2 18 2-6 2-10 4-14 8', { width: 1 })}
    ${dot(126, 114, 2, INK, 0.8)}
    ${ink('M96 142c-4 8-2 16 4 20', { width: 0.8, opacity: 0.4 })}
    ${ink('M120 152c-2 8 0 14 4 18', { width: 0.8, opacity: 0.35 })}
    ${ink('M60 100c14-8 22-18 24-30', { width: 0.8, opacity: 0.3 })}
    ${[0, 1, 2].map((i) => ripple(168, 96, 14 + i * 12, 0.3 - i * 0.07, OCRE, 0.9, 0.55)).join('')}
    ${grains([[74, 168, 1.1], [140, 176, 0.9]], SAUGE, 0.24)}`,

  ruisseau: () => `
    ${wash('M32 92 C74 78 168 84 208 96 L208 148 C168 136 74 142 32 130 Z', BRUME, 0.16)}
    ${[0, 1, 2, 3, 4].map((i) => ink(`M36 ${100 + i * 9}c30-8 52 6 84-2s54 6 86-2`, { width: 0.8 - i * 0.08, opacity: 0.4 - i * 0.06 })).join('')}
    ${[
      [78, 166, 14, 9, 10],
      [124, 176, 18, 10, -8],
      [172, 164, 11, 7, 16],
    ]
      .map(
        ([x, y, rx, ry, rot]) => `
      ${ellipse(x, y, rx, ry, ARGILE, 0.35, rot)}
      ${ink(`M${n(x - rx * 0.8)} ${n(y)}a${n(rx)} ${n(ry)} 0 0 1 ${n(rx * 1.5)} 0`, { width: 0.8, opacity: 0.35 })}`,
      )
      .join('')}
    ${ink('M56 130c10-4 18 4 28 0s18 4 28 0', { width: 0.7, opacity: 0.25 })}
    ${grains([[64, 84, 1], [140, 76, 1.1], [186, 88, 0.9]], BRUME, 0.3)}`,

  'papier-froisse': () => `
    ${wash('M62 70 L178 62 L186 176 L70 184 Z', ARGILE, 0.2)}
    ${ink('M62 70L178 62L186 176L70 184Z', { width: 1.2 })}
    ${ink('M62 70L118 108L186 176', { width: 0.8, opacity: 0.35 })}
    ${ink('M178 62L118 108L70 184', { width: 0.8, opacity: 0.3 })}
    ${ink('M96 66L104 122L86 182', { width: 0.7, opacity: 0.25 })}
    ${ink('M150 66L138 118L166 178', { width: 0.7, opacity: 0.22 })}
    ${ink('M118 108L150 66', { width: 0.6, opacity: 0.2 })}
    ${wash('M118 108 L178 62 L186 176 Z', BRUN, 0.1)}
    ${grains([[86, 96, 1.1], [150, 140, 1], [104, 160, 0.9]], BRUN, 0.22)}`,

  'crayon-sur-papier': () => `
    ${ink('M46 176c22-30 40-8 58-34s34-26 52-8 20 30 34 26', { width: 1.4, opacity: 0.55 })}
    ${ink('M46 186c22-30 40-8 58-34s34-26 52-8 20 30 34 26', { width: 0.8, opacity: 0.22 })}
    ${wash('M148 62 L176 84 L120 152 L96 160 L100 136 Z', OCRE, 0.24)}
    ${ink('M148 62L176 84L120 152L96 160L100 136Z', { width: 1.1 })}
    ${ink('M148 62L100 136', { width: 0.9, opacity: 0.5 })}
    ${wash('M96 160 L100 136 L120 152 Z', INK, 0.45)}
    ${ink('M120 152L96 160L100 136', { width: 0.9 })}
    ${grains([[64, 120, 1], [78, 140, 0.8], [56, 152, 1.1]], INK, 0.18)}`,

  'friture-du-soir': () => `
    ${ellipse(120, 148, 66, 26, INK, 0.12)}
    ${ink('M54 148a66 26 0 0 0 132 0', { width: 1.2 })}
    ${ink('M54 148a66 26 0 0 1 132 0', { width: 1.2, opacity: 0.5 })}
    ${ink('M54 148L30 132', { width: 1.2 })}
    ${ink('M186 148L214 132', { width: 1.2 })}
    ${[0, 1, 2, 3, 4, 5].map((i) => {
      const x = 84 + i * 15;
      return dot(x, 140 - (i % 3) * 6, 2.2 + (i % 2), OCRE, 0.5);
    }).join('')}
    ${[0, 1, 2].map((i) => ink(`M${104 + i * 16} 120c-4-14 6-20 2-32`, { width: 0.8, opacity: 0.28 - i * 0.06 })).join('')}
    ${grains([[92, 116, 1.2], [140, 112, 0.9], [160, 126, 1.1], [78, 128, 0.8]], OCRE, 0.35)}`,

  'monnaie-dans-une-poche': () => `
    ${wash('M78 86 C74 126 78 168 98 180 C114 190 138 188 152 176 C168 162 168 120 162 88 C146 98 94 98 78 86 Z', BRUN, 0.16)}
    ${ink('M78 86C74 126 78 168 98 180C114 190 138 188 152 176C168 162 168 120 162 88', { width: 1.2 })}
    ${ink('M78 86C94 98 146 98 162 88', { width: 1.1 })}
    ${ink('M84 92c2 26 2 60 8 82', { width: 0.7, opacity: 0.25, dash: '3 5' })}
    ${ellipse(104, 126, 12, 12, OCRE, 0.35)}
    ${ink('M92 126a12 12 0 1 1 24 0', { width: 1 })}
    ${ink('M98 122c3 4 8 5 12 3', { width: 0.6, opacity: 0.4 })}
    ${ellipse(140, 112, 8, 8, OCRE, 0.3)}
    ${ink('M132 112a8 8 0 1 1 16 0', { width: 0.9, opacity: 0.6 })}
    ${ellipse(150, 148, 7, 7, OCRE, 0.28)}
    ${ink('M143 148a7 7 0 1 1 14 0', { width: 0.8, opacity: 0.5 })}
    ${ink('M104 146c-2 10-2 18 0 26', { width: 0.7, opacity: 0.2, dash: '3 5' })}
    ${grains([[90, 164, 1], [148, 166, 0.9]], OCRE, 0.24)}`,

  'ailes-dans-le-feuillage': () => `
    ${wash('M40 168 C54 130 92 112 132 120 C120 148 92 176 40 168 Z', SAUGE, 0.18)}
    ${ink('M40 168C54 130 92 112 132 120C120 148 92 176 40 168Z', { width: 1 })}
    ${ink('M132 120c-16 12-38 34-56 44', { width: 0.7, opacity: 0.35 })}
    ${wash('M96 84 C126 66 168 74 182 96 C160 118 122 120 100 106 Z', BRUME, 0.2)}
    ${ink('M96 84C126 66 168 74 182 96C160 118 122 120 100 106Z', { width: 1.2 })}
    ${ink('M96 84c28 8 56 12 86 12', { width: 0.6, opacity: 0.35 })}
    ${ink('M100 106c26-4 52-10 76-10', { width: 0.6, opacity: 0.3 })}
    ${[0, 1, 2, 3].map((i) => ink(`M${120 + i * 14} ${86 + i * 2}l-6 18`, { width: 0.5, opacity: 0.22 })).join('')}
    ${grains([[64, 132, 1.2], [152, 132, 1], [178, 140, 0.9], [88, 152, 0.8]], SAUGE, 0.28)}`,

  'cafetiere-qui-s-egoutte': () => `
    ${wash('M86 78 C86 70 154 70 154 78 C160 108 156 138 146 150 L94 150 C84 138 80 108 86 78 Z', INK, 0.1)}
    ${ink('M86 78C86 70 154 70 154 78C160 108 156 138 146 150L94 150C84 138 80 108 86 78Z', { width: 1.2 })}
    ${ink('M86 84L154 84', { width: 0.7, opacity: 0.35 })}
    ${wash('M94 110 L146 110 L146 146 L94 146 Z', BRUN, 0.28)}
    ${ink('M94 110L146 110', { width: 0.8, opacity: 0.4 })}
    ${ink('M154 92c12 4 16 16 12 26', { width: 1 })}
    ${ink('M120 150v10', { width: 0.9, opacity: 0.4 })}
    ${[0, 1, 2].map((i) => drop(120, 172 + i * 12, 3.2, BRUN, 0.4 - i * 0.08)).join('')}
    ${grains([[104, 128, 1], [134, 136, 0.9]], BRUN, 0.22)}`,

  'bois-qui-craque': () => `
    ${wash('M46 128 C46 106 194 106 194 128 C194 152 46 152 46 128 Z', BRUN, 0.2)}
    ${ink('M46 128a74 22 0 0 0 148 0', { width: 1.3 })}
    ${ink('M46 128a74 22 0 0 1 148 0', { width: 1, opacity: 0.4 })}
    ${ellipse(120, 128, 74, 22, BRUN, 0.1)}
    ${[0, 1, 2, 3, 4].map((i) => ink(`M${n(120 - 54 + i * 27)} ${n(122 + (i % 2) * 4)}a${n(10 + i * 2)} 5 0 0 1 ${n(14 + i * 2)} 0`, { width: 0.6, opacity: 0.2 })).join('')}
    ${ink('M92 112c-4 8 2 14-4 22', { width: 1.3 })}
    ${ink('M92 112l-8-16', { width: 1.1, opacity: 0.65 })}
    ${ink('M88 134l-10 14', { width: 1, opacity: 0.5 })}
    ${ink('M150 118c4 6 0 12 6 18', { width: 1.1, opacity: 0.75 })}
    ${ink('M156 136l8 10', { width: 0.9, opacity: 0.45 })}
    ${ink('M64 120c14-4 26 4 40 0', { width: 0.7, opacity: 0.25 })}
    ${grains([[104, 118, 1.1], [140, 138, 0.9], [76, 136, 0.8], [168, 124, 0.7]], BRUN, 0.26)}`,

  'porte-qui-se-referme': () => `
    ${wash('M72 52 L156 44 L156 196 L72 190 Z', TERRA, 0.12)}
    ${ink('M72 52L156 44L156 196L72 190Z', { width: 1.3 })}
    ${ink('M156 44L172 52L172 190L156 196', { width: 1, opacity: 0.45 })}
    ${dot(148, 122, 2.6, OCRE, 0.9)}
    ${ink('M60 44a100 100 0 0 0 0 156', { width: 0.7, opacity: 0.28, dash: '3 7' })}
    ${ink('M46 52a118 118 0 0 0 0 140', { width: 0.6, opacity: 0.16, dash: '3 9' })}
    ${wash('M40 190 L200 190 L200 200 L40 200 Z', INK, 0.12)}
    ${grains([[120, 80, 1], [96, 150, 1.1]], TERRA, 0.22)}`,

  'orage-lointain': () => `
    ${wash('M56 104 C56 82 78 70 96 76 C106 58 138 58 148 78 C172 76 186 92 182 108 C178 120 66 124 56 104 Z', BRUME, 0.22)}
    ${ink('M56 104C56 82 78 70 96 76C106 58 138 58 148 78C172 76 186 92 182 108C178 120 66 124 56 104Z', { width: 1.2 })}
    ${ink('M120 112l-14 30h18l-10 32 30-42h-18l12-20', { width: 1.3, color: OCRE, opacity: 0.8 })}
    ${[0, 1, 2, 3, 4].map((i) => ink(`M${72 + i * 22} ${132 + (i % 2) * 6}l-6 20`, { width: 0.8, opacity: 0.3 })).join('')}
    ${[0, 1, 2].map((i) => ink(`M${48 - i * 4} ${150 + i * 12}c14-8 30 4 44-2s30 4 44-2`, { width: 0.7, opacity: 0.2 - i * 0.04 })).join('')}
    ${grains([[84, 186, 1.2], [150, 190, 1], [120, 196, 0.8]], BRUME, 0.3)}`,
};

/* ------------------------------------------------------------------ */

await mkdir(OUT, { recursive: true });

const plan = JSON.parse(await import('node:fs/promises').then((fs) => fs.readFile('scripts/media-plan.json', 'utf8')));
const missing = plan.filter((entry) => !scenes[entry.id]).map((entry) => entry.id);
if (missing.length) {
  console.error(`Estampes manquantes : ${missing.join(', ')}`);
  process.exitCode = 1;
}

let total = 0;
for (const entry of plan) {
  const draw = scenes[entry.id];
  if (!draw) continue;
  const svg = wrap(entry.id, entry.title, draw().replace(/\n\s*\n/g, '\n'), `${entry.source} — estampe acoustique originale`);
  const file = `${OUT}/${entry.id}.svg`;
  await writeFile(file, svg);
  total += Buffer.byteLength(svg);
  console.log(`  ${entry.id.padEnd(26)} ${(Buffer.byteLength(svg) / 1024).toFixed(1)} Ko`);
}
console.log(`\n${Object.keys(scenes).length} estampes · ${(total / 1024).toFixed(0)} Ko`);
