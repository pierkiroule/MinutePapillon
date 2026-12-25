import { useId } from 'react';
import type { WingColoring } from '../lib/progress';

const CX = 180;
const CY = 112;
const RADIUS = 80;
const TILT = 50;
const FORE_WING = 1.5;
const HIND_WING = 0.78;

interface Lobe {
  zone: string;
  d: string;
}

/**
 * Un lobe de la lemniscate de Gerono, refermé sur le point de croisement.
 * Les lobes hauts sont étirés, les lobes bas resserrés : deux ailes antérieures
 * et deux ailes postérieures.
 */
function lobe(tilt: number, side: 'droite' | 'gauche', steps = 72): string {
  const theta = (tilt * Math.PI) / 180;
  const from = side === 'droite' ? -Math.PI / 2 : Math.PI / 2;
  const to = from + Math.PI;
  const points: string[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = from + ((to - from) * i) / steps;
    const x = Math.cos(t);
    const raw = Math.sin(t) * Math.cos(t);
    const y = raw * (raw >= 0 ? FORE_WING : HIND_WING);
    const px = CX + (x * Math.cos(theta) - y * Math.sin(theta)) * RADIUS;
    const py = CY + (x * Math.sin(theta) + y * Math.cos(theta)) * RADIUS;
    points.push(`${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  return `M${points.join('L')}Z`;
}

/** Les deux infinis croisés : chaque lemniscate donne une aile haute et une aile basse. */
const LOBES: Lobe[] = [
  { zone: 'aile-droite-haute', d: lobe(TILT, 'droite') },
  { zone: 'aile-gauche-basse', d: lobe(TILT, 'gauche') },
  { zone: 'aile-gauche-haute', d: lobe(-TILT, 'gauche') },
  { zone: 'aile-droite-basse', d: lobe(-TILT, 'droite') },
];

const LOOPS: string[] = [lobe(TILT, 'droite') + lobe(TILT, 'gauche'), lobe(-TILT, 'droite') + lobe(-TILT, 'gauche')];



interface LogotypeProps {
  coloring?: WingColoring[];
  className?: string;
}

/**
 * Le logotype : deux lemniscates croisées, une par paire d'ailes, dont le
 * croisement tient lieu de corps. Le titre est posé au-dessus, comme sur une
 * planche naturaliste. Les nuances des sons cueillis se déposent dans les lobes,
 * sans rien devoir à la réussite aux devinettes.
 *
 * Zones colorables : les quatre lobes, le corps (le point), l'ocelle (l'anneau
 * autour du point) et le halo.
 */
export function Logotype({ coloring = [], className }: LogotypeProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const tint = (zone: string) => coloring.find((item) => item.zone === zone)?.color;
  const ink = '#303D37';

  return (
    <div className={className ? `logotype ${className}` : 'logotype'}>
      <h1 className="logotype__title">
        <span className="logotype__main">Minute papillon</span>
        <span className="logotype__sub" aria-hidden="true">•°</span>
        <span className="sr-only">Minute papillon</span>
      </h1>

      <svg className="logotype__symbol" viewBox="85.7 32.1 188.6 175.5" aria-hidden="true" focusable="false">
        <defs>
          {['halo', ...LOBES.map((item) => item.zone)].map((zone) =>
            tint(zone) ? (
              <radialGradient key={zone} id={`${uid}-${zone}`} cx="50%" cy="50%" r="62%">
                <stop offset="0%" stopColor={tint(zone)} stopOpacity="0.5" />
                <stop offset="62%" stopColor={tint(zone)} stopOpacity="0.28" />
                <stop offset="100%" stopColor={tint(zone)} stopOpacity="0" />
              </radialGradient>
            ) : null,
          )}
        </defs>

        {tint('halo') ? <circle cx={CX} cy={CY} r="100" fill={`url(#${uid}-halo)`} opacity="0.55" /> : null}
        {LOBES.map((item) =>
          tint(item.zone) ? <path key={item.zone} d={item.d} fill={`url(#${uid}-${item.zone})`} /> : null,
        )}

        <g fill="none" stroke={ink} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
          <path d={LOOPS[0]} opacity="0.95" />
          <path d={LOOPS[1]} opacity="0.9" />
        </g>

        <circle
          cx={CX}
          cy={CY}
          r="6.2"
          fill="none"
          stroke={tint('antennes') ?? ink}
          strokeWidth="0.55"
          opacity={tint('antennes') ? 0.75 : 0.35}
        />
        <circle cx={CX} cy={CY} r="2.6" fill={tint('corps') ?? ink} />
      </svg>
    </div>
  );
}
