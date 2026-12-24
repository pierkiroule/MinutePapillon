import { useId } from 'react';
import type { WingColoring } from '../lib/progress';

const FACE =
  'M120 64C144 64 160 82 160 108C160 132 144 156 124 167C122 168.5 118 168.5 116 167C96 156 80 132 80 108C80 82 96 64 120 64Z';

const WING_LEFT_UP =
  'M79 98C73 72 60 48 42 36C32 29 18 31 15 42C12 53 17 69 29 84C41 100 61 112 74 112C79 111 81 105 79 98Z';
const WING_LEFT_DOWN =
  'M79 118C70 130 56 146 41 154C26 162 13 154 15 139C17 124 33 112 54 110C66 109 74 112 79 118Z';
const WING_RIGHT_UP =
  'M161 98C167 72 180 48 198 36C208 29 222 31 225 42C228 53 223 69 211 84C199 100 179 112 166 112C161 111 159 105 161 98Z';
const WING_RIGHT_DOWN =
  'M161 118C170 130 184 146 199 154C214 162 227 154 225 139C223 124 207 112 186 110C174 109 166 112 161 118Z';

const ZONE_FILL: Record<string, string> = {
  'aile-gauche-haute': WING_LEFT_UP,
  'aile-gauche-basse': WING_LEFT_DOWN,
  'aile-droite-haute': WING_RIGHT_UP,
  'aile-droite-basse': WING_RIGHT_DOWN,
};

interface MarkProps {
  coloring?: WingColoring[];
  className?: string;
  label?: string;
}

/**
 * Le visage de Minute papillon : un portrait à l'encre, paupières closes,
 * et deux ailes qui lui tiennent lieu d'oreilles. Les nuances s'y déposent
 * comme une aquarelle, une par mystère cueilli.
 */
export function Mark({ coloring = [], className, label }: MarkProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const first = (zone: string) => coloring.filter((tint) => tint.zone === zone)[0]?.color;

  return (
    <svg
      className={className ? `mark ${className}` : 'mark'}
      viewBox="0 0 240 240"
      role="img"
      aria-label={label ?? 'Visage de Minute papillon, ailes en oreilles'}
    >
      <defs>
        <filter id={`aquarelle-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.4" result="flou" />
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" result="grain" />
          <feDisplacementMap in="flou" in2="grain" scale="7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>

      <g filter={`url(#aquarelle-${uid})`} opacity="0.55" aria-hidden="true">
        {first('halo') ? <circle cx="120" cy="116" r="88" fill={first('halo')} opacity="0.5" /> : null}
        {Object.entries(ZONE_FILL).map(([zone, path]) =>
          first(zone) ? <path key={zone} d={path} fill={first(zone)} /> : null,
        )}
        {first('corps') ? (
          <>
            <ellipse cx="103" cy="124" rx="9" ry="6.5" fill={first('corps')} />
            <ellipse cx="137" cy="124" rx="9" ry="6.5" fill={first('corps')} />
          </>
        ) : null}
      </g>

      <g className="mark__wing mark__wing--left" aria-hidden="true">
        <path d={WING_LEFT_UP} fill="rgba(255,253,247,0.5)" stroke="#303D37" strokeWidth="1.1" />
        <path d={WING_LEFT_DOWN} fill="rgba(255,253,247,0.5)" stroke="#303D37" strokeWidth="1.1" />
        <g fill="none" stroke="#303D37" strokeWidth="0.75" opacity="0.5" strokeLinecap="round">
          <path d="M79 98C71 74 59 52 43 41" />
          <path d="M79 98C69 90 53 84 36 85" />
          <path d="M79 98C77 104 64 110 48 112" />
          <path d="M79 118C70 128 57 140 42 148" />
          <path d="M79 118C73 122 61 124 48 124" />
          <path d="M17 46C20 62 27 78 38 90C48 101 62 110 73 111" opacity="0.35" />
          <path d="M21 137C26 125 39 115 55 112" opacity="0.35" />
        </g>
      </g>

      <g className="mark__wing mark__wing--right" aria-hidden="true">
        <path d={WING_RIGHT_UP} fill="rgba(255,253,247,0.5)" stroke="#303D37" strokeWidth="1.1" />
        <path d={WING_RIGHT_DOWN} fill="rgba(255,253,247,0.5)" stroke="#303D37" strokeWidth="1.1" />
        <g fill="none" stroke="#303D37" strokeWidth="0.75" opacity="0.5" strokeLinecap="round">
          <path d="M161 98C169 74 181 52 197 41" />
          <path d="M161 98C171 90 187 84 204 85" />
          <path d="M161 98C163 104 176 110 192 112" />
          <path d="M161 118C170 128 183 140 198 148" />
          <path d="M161 118C167 122 179 124 192 124" />
          <path d="M223 46C220 62 213 78 202 90C192 101 178 110 167 111" opacity="0.35" />
          <path d="M219 137C214 125 201 115 185 112" opacity="0.35" />
        </g>
      </g>

      <g
        aria-hidden="true"
        fill="none"
        stroke={first('antennes') ?? '#303D37'}
        strokeWidth="1.05"
        strokeLinecap="round"
        opacity="0.85"
      >
        <path d="M11 42C7 30 12 19 22 14" />
        <path d="M229 42C233 30 228 19 218 14" />
        <circle cx="23.5" cy="12.5" r="1.7" fill={first('antennes') ?? '#303D37'} stroke="none" />
        <circle cx="216.5" cy="12.5" r="1.7" fill={first('antennes') ?? '#303D37'} stroke="none" />
      </g>

      <g fill="none" stroke="#303D37" strokeLinecap="round" strokeLinejoin="round">
        <path d={FACE} fill="rgba(255,253,247,0.6)" strokeWidth="1.3" />
        <path d="M112 164C111 172 110 179 109 186M128 164C129 172 130 179 131 186" strokeWidth="1.05" opacity="0.45" />

        <path d="M98 97C102 93 110 93 114 96M126 96C130 93 138 93 142 97" strokeWidth="0.9" opacity="0.4" />
        <path d="M100 110C104 105 111 105 115 109M125 109C129 105 136 105 140 110" strokeWidth="1.25" />
        <path
          d="M101 113L99 116M105.5 114L104 117.5M139 113L141 116M134.5 114L136 117.5"
          strokeWidth="0.7"
          opacity="0.5"
        />
        <path d="M120 115C117 123 116 127 120 129" strokeWidth="1.05" opacity="0.7" />
        <path d="M113 142C117 145.5 123 145.5 126 142" strokeWidth="1.15" />
      </g>

      <g aria-hidden="true" fill="#303D37" opacity="0.55">
        <circle cx="172" cy="192" r="1.5" />
        <circle cx="180" cy="200" r="2.4" fill="none" stroke="#303D37" strokeWidth="0.9" />
      </g>
    </svg>
  );
}
