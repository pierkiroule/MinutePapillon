import { useId } from 'react';
import type { WingColoring } from '../lib/progress';

const THORAX =
  'M180 52C184.4 57 185.6 74 185 91C184.8 93.8 175.2 93.8 175 91C174.4 74 175.6 57 180 52Z';
const ABDOMEN =
  'M180.5 148C183 158 183.2 176 181.4 187C180.8 189.6 179.2 189.6 178.6 187C176.8 176 177 158 179.5 148Z';

const WING_LEFT_UP =
  'M176 94C150 68 112 44 82 34C63 28 47 33 46 49C45 68 57 87 77 101C97 115 133 122 158 118C170 116 176 108 176 94Z';
const WING_RIGHT_UP =
  'M184 94C210 68 248 44 278 34C297 28 313 33 314 49C315 68 303 87 283 101C263 115 227 122 202 118C190 116 184 108 184 94Z';
const WING_LEFT_DOWN =
  'M176 116C160 141 130 169 106 179C89 186 73 183 72 169C71 152 89 130 119 120C143 112 166 110 176 116Z';
const WING_RIGHT_DOWN =
  'M184 116C200 141 230 169 254 179C271 186 287 183 288 169C289 152 271 130 241 120C217 112 194 110 184 116Z';

const VEINS: string[] = [
  'M174 100C150 86 118 66 92 50',
  'M174 107C146 101 112 92 80 74',
  'M174 122C156 141 128 161 108 169',
  'M186 100C210 86 242 66 268 50',
  'M186 107C214 101 248 92 280 74',
  'M186 122C204 141 232 161 252 169',
];

const ZONE_FILL: Record<string, string> = {
  'aile-gauche-haute': WING_LEFT_UP,
  'aile-gauche-basse': WING_LEFT_DOWN,
  'aile-droite-haute': WING_RIGHT_UP,
  'aile-droite-basse': WING_RIGHT_DOWN,
};

interface LogotypeProps {
  coloring?: WingColoring[];
  className?: string;
}

/**
 * Le logotype : un papillon stylisé à l'encre, et le titre posé dessus,
 * comme l'étiquette d'une planche naturaliste. Les nuances des sons cueillis
 * se déposent dans les ailes, sans rien devoir à la réussite aux devinettes.
 */
export function Logotype({ coloring = [], className }: LogotypeProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const first = (zone: string) => coloring.filter((tint) => tint.zone === zone)[0]?.color;
  const ink = '#303D37';

  return (
    <div className={className ? `logotype ${className}` : 'logotype'}>
      <svg className="logotype__symbol" viewBox="0 0 360 230" aria-hidden="true" focusable="false">
        <defs>
          <filter id={`aquarelle-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.4" result="flou" />
            <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="3" seed="5" result="grain" />
            <feDisplacementMap in="flou" in2="grain" scale="9" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>

        <g filter={`url(#aquarelle-${uid})`} opacity="0.6" aria-hidden="true">
          {first('halo') ? <ellipse cx="180" cy="112" rx="128" ry="82" fill={first('halo')} opacity="0.35" /> : null}
          {Object.entries(ZONE_FILL).map(([zone, path]) =>
            first(zone) ? <path key={zone} d={path} fill={first(zone)} /> : null,
          )}
          {first('corps') ? (
            <>
              <path d={THORAX} fill={first('corps')} />
              <path d={ABDOMEN} fill={first('corps')} />
            </>
          ) : null}
        </g>

        <g fill="rgba(247,243,233,0.8)" stroke={ink} strokeLinejoin="round" strokeLinecap="round" strokeWidth="1.1">
          <path d={WING_LEFT_UP} />
          <path d={WING_RIGHT_UP} />
          <path d={WING_LEFT_DOWN} />
          <path d={WING_RIGHT_DOWN} />
        </g>

        <g fill="none" stroke={ink} strokeWidth="0.5" opacity="0.4" strokeLinecap="round">
          {VEINS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>

        <g
          fill="none"
          stroke={first('antennes') ?? ink}
          strokeWidth="0.85"
          strokeLinecap="round"
          opacity="0.85"
        >
          <path d="M177 48C169 37 172 25 160 19" />
          <path d="M183 48C191 37 188 25 200 19" />
        </g>
        <circle cx="160" cy="18.4" r="1.5" fill={first('antennes') ?? ink} />
        <circle cx="200" cy="18.4" r="1.5" fill={first('antennes') ?? ink} />

        <path d={THORAX} fill="rgba(247,243,233,0.85)" stroke={ink} strokeWidth="0.9" strokeLinejoin="round" />
        <path d={ABDOMEN} fill="rgba(247,243,233,0.85)" stroke={ink} strokeWidth="0.9" strokeLinejoin="round" />
        <circle cx="180" cy="48" r="4" fill="rgba(247,243,233,0.95)" stroke={ink} strokeWidth="0.9" />
      </svg>

      <h1 className="logotype__title">
        <span className="logotype__main">La minute</span>
        <span className="logotype__sub">du papillon sonore</span>
      </h1>
    </div>
  );
}
