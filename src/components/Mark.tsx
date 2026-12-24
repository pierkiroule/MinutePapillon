import { useId } from 'react';
import type { WingColoring } from '../lib/progress';

const FACE =
  'M120 58C136 58 148 73 148 94C148 113 140 137 126 150C123.4 152.4 116.6 152.4 114 150C100 137 92 113 92 94C92 73 104 58 120 58Z';

const WING_LEFT_UP =
  'M93 97C88 78 78 52 64 36C56 27 44 25 38 33C30 43 25 62 27 78C29 92 44 105 66 108.5C79 110.5 89 108 93 103C95 100.5 94.5 99 93 97Z';
const WING_LEFT_DOWN =
  'M93.5 112C87 124 74 147 58 158.5C48 165.5 36 163 35 151.5C34 138 46 122.5 68 114.5C79 110.6 89 109 93.5 112Z';
const WING_RIGHT_UP =
  'M147 97C152 78 162 52 176 36C184 27 196 25 202 33C210 43 215 62 213 78C211 92 196 105 174 108.5C161 110.5 151 108 147 103C145 100.5 145.5 99 147 97Z';
const WING_RIGHT_DOWN =
  'M146.5 112C153 124 166 147 182 158.5C192 165.5 204 163 205 151.5C206 138 194 122.5 172 114.5C161 110.6 151 109 146.5 112Z';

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
 * Le visage de Minute Papillon : un portrait à l'encre, paupières closes,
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
      aria-label={label ?? 'Visage de Minute Papillon, ailes en oreilles'}
    >
      <defs>
        <filter id={`aquarelle-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.4" result="flou" />
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" result="grain" />
          <feDisplacementMap in="flou" in2="grain" scale="7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <clipPath id={`face-${uid}`}>
          <path d={FACE} />
        </clipPath>
      </defs>

      <g filter={`url(#aquarelle-${uid})`} opacity="0.5" aria-hidden="true">
        {first('halo') ? <circle cx="120" cy="112" r="86" fill={first('halo')} opacity="0.45" /> : null}
        {Object.entries(ZONE_FILL).map(([zone, path]) =>
          first(zone) ? <path key={zone} d={path} fill={first(zone)} /> : null,
        )}
        {first('corps') ? (
          <rect
            clipPath={`url(#face-${uid})`}
            x="92"
            y="58"
            width="56"
            height="94"
            fill={first('corps')}
            opacity="0.55"
          />
        ) : null}
      </g>

      <g className="mark__wing mark__wing--left" aria-hidden="true">
        <path d={WING_LEFT_UP} fill="rgba(255,253,247,0.42)" stroke="#303D37" strokeWidth="0.9" />
        <path d={WING_LEFT_DOWN} fill="rgba(255,253,247,0.42)" stroke="#303D37" strokeWidth="0.9" />
        <g fill="none" stroke="#303D37" strokeWidth="0.55" opacity="0.45" strokeLinecap="round">
          <path d="M91 99C75 90 55 68 45 43" />
          <path d="M91 99C84 86 74 74 61 65" />
          <path d="M91 99C78 99 54 95 34 81" />
          <path d="M92 114C82 126 62 146 47 154" />
          <path d="M92 114C80 123 64 138 52 148" />
          <path d="M38 35C36 55 40 78 52 92C63 105 78 108 90 105" opacity="0.3" />
          <path d="M37 149C40 136 52 124 68 117" opacity="0.3" />
        </g>
      </g>

      <g className="mark__wing mark__wing--right" aria-hidden="true">
        <path d={WING_RIGHT_UP} fill="rgba(255,253,247,0.42)" stroke="#303D37" strokeWidth="0.9" />
        <path d={WING_RIGHT_DOWN} fill="rgba(255,253,247,0.42)" stroke="#303D37" strokeWidth="0.9" />
        <g fill="none" stroke="#303D37" strokeWidth="0.55" opacity="0.45" strokeLinecap="round">
          <path d="M149 99C165 90 185 68 195 43" />
          <path d="M149 99C156 86 166 74 179 65" />
          <path d="M149 99C162 99 186 95 206 81" />
          <path d="M148 114C158 126 178 146 193 154" />
          <path d="M148 114C160 123 176 138 188 148" />
          <path d="M202 35C204 55 200 78 188 92C177 105 162 108 150 105" opacity="0.3" />
          <path d="M203 149C200 136 188 124 172 117" opacity="0.3" />
        </g>
      </g>

      <g
        aria-hidden="true"
        fill="none"
        stroke={first('antennes') ?? '#303D37'}
        strokeWidth="0.8"
        strokeLinecap="round"
        opacity="0.8"
      >
        <path d="M37 33C31 23 35 13 45 9" />
        <path d="M203 33C209 23 205 13 195 9" />
        <circle cx="46.5" cy="8" r="1.3" fill={first('antennes') ?? '#303D37'} stroke="none" />
        <circle cx="193.5" cy="8" r="1.3" fill={first('antennes') ?? '#303D37'} stroke="none" />
      </g>

      <g fill="none" stroke="#303D37" strokeLinecap="round" strokeLinejoin="round">
        <path d={FACE} fill="rgba(255,253,247,0.62)" strokeWidth="1" />
        <path
          d="M114 148.4C113.6 156 113.2 162 112.6 168M126 148.4C126.4 156 126.8 162 127.4 168"
          strokeWidth="0.9"
          opacity="0.35"
        />

        <path d="M98 80C104 68 110 64 120 64C130 64 136 68 142 80" strokeWidth="0.7" opacity="0.42" />
        <path d="M99 84C96 96 97.5 108 95 120M141 84C144 96 142.5 108 145 120" strokeWidth="0.6" opacity="0.32" />

        <path
          d="M100 93.4C104 90.6 110.6 90.8 114 93M126 93C129.4 90.8 136 90.6 140 93.4"
          strokeWidth="0.7"
          opacity="0.38"
        />
        <path d="M101 104C104.5 99.8 111 99 115 101.6M139 104C135.5 99.8 129 99 125 101.6" strokeWidth="0.95" />
        <path
          d="M102.6 100.4L100.6 97.4M137.4 100.4L139.4 97.4M100.6 105.6L97.6 107.4M139.4 105.6L142.4 107.4"
          strokeWidth="0.55"
          opacity="0.4"
        />
        <path d="M120.4 107C119 115 118 119.4 120.6 121.6" strokeWidth="0.8" opacity="0.55" />
        <path d="M113.2 131.8C116.8 134.8 123.2 134.8 126.8 131.8" strokeWidth="0.9" opacity="0.8" />
      </g>
    </svg>
  );
}
