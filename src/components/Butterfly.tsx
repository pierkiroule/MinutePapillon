import { useEffect, useId, useRef } from 'react';
import type { WingColoring } from '../lib/progress';

interface ButterflyProps {
  coloring?: WingColoring[];
  analyser?: AnalyserNode | null;
  playing?: boolean;
  small?: boolean;
  breathing?: boolean;
  className?: string;
  label?: string;
}

const FOREWING_LEFT =
  'M118 92 C104 66 78 46 56 46 C34 46 24 66 34 84 C44 102 74 108 100 102 C110 100 116 96 118 92 Z';
const FOREWING_RIGHT =
  'M122 92 C136 66 162 46 184 46 C206 46 216 66 206 84 C196 102 166 108 140 102 C130 100 124 96 122 92 Z';
const HINDWING_LEFT =
  'M118 106 C108 124 92 142 72 148 C52 154 40 144 44 128 C48 112 70 104 92 104 C102 104 112 105 118 106 Z';
const HINDWING_RIGHT =
  'M122 106 C132 124 148 142 168 148 C188 154 200 144 196 128 C192 112 170 104 148 104 C138 104 128 105 122 106 Z';
const BODY = 'M120 70 C124 84 124 130 120 152 C116 130 116 84 120 70 Z';
const ANTENNAE = 'M120 62 C112 50 104 42 96 36 M120 62 C128 50 136 42 144 36';

const ZONE_PATHS: Record<string, string> = {
  'aile-gauche-haute': FOREWING_LEFT,
  'aile-droite-haute': FOREWING_RIGHT,
  'aile-gauche-basse': HINDWING_LEFT,
  'aile-droite-basse': HINDWING_RIGHT,
  corps: BODY,
  antennes: ANTENNAE,
};

/**
 * Papillon à l'encre, coloré à l'aquarelle au fil des découvertes.
 * Les animations d'écoute suivent réellement l'amplitude et les bandes
 * fréquentielles du signal ; sans signal, le papillon respire seulement.
 */
export function Butterfly({
  coloring = [],
  analyser = null,
  playing = false,
  small = false,
  breathing = true,
  className = '',
  label = 'Papillon à l’encre fine, coloré par les mystères découverts',
}: ButterflyProps) {
  const uid = useId().replace(/[:]/g, '');
  const leftWing = useRef<SVGGElement>(null);
  const rightWing = useRef<SVGGElement>(null);
  const body = useRef<SVGGElement>(null);
  const halo = useRef<SVGCircleElement>(null);
  const particles = useRef<SVGGElement>(null);
  const colorLayer = useRef<SVGGElement>(null);

  useEffect(() => {
    if (playing) return;
    leftWing.current?.removeAttribute('transform');
    rightWing.current?.removeAttribute('transform');
    body.current?.removeAttribute('transform');
    halo.current?.setAttribute('opacity', coloring.length ? '0.5' : '0.28');
    halo.current?.setAttribute('r', '64');
    particles.current?.setAttribute('opacity', '0');
  }, [playing, coloring.length]);

  useEffect(() => {
    if (!analyser || !playing) return;
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const bins = new Uint8Array(analyser.frequencyBinCount);
    let frame = 0;
    let smooth = 0;
    let smoothLow = 0;

    const average = (from: number, to: number) => {
      let sum = 0;
      const end = Math.min(to, bins.length);
      for (let i = from; i < end; i += 1) sum += bins[i];
      return sum / Math.max(1, end - from) / 255;
    };

    const tick = () => {
      if (document.hidden) {
        frame = requestAnimationFrame(tick);
        return;
      }
      analyser.getByteFrequencyData(bins);
      const low = average(1, 8);
      const mid = average(8, 40);
      const high = average(40, 140);
      const energy = low * 0.55 + mid * 0.32 + high * 0.13;
      smooth += (energy - smooth) * 0.16;
      smoothLow += (low - smoothLow) * 0.1;

      if (!reduced) {
        const tilt = 1.4 + smooth * 7;
        leftWing.current?.setAttribute('transform', `rotate(${-tilt.toFixed(2)} 120 100)`);
        rightWing.current?.setAttribute('transform', `rotate(${tilt.toFixed(2)} 120 100)`);
        body.current?.setAttribute(
          'transform',
          `translate(0 ${(smoothLow * 2.4).toFixed(2)}) scale(1 ${(1 + smooth * 0.02).toFixed(3)})`,
        );
        halo.current?.setAttribute('r', (62 + smooth * 26 + mid * 10).toFixed(1));
        halo.current?.setAttribute('opacity', (0.24 + smooth * 0.5).toFixed(3));
        colorLayer.current?.setAttribute('opacity', (0.55 + smooth * 0.45).toFixed(3));
        if (particles.current) {
          particles.current.setAttribute('opacity', (smooth * 1.6).toFixed(2));
          const dots = particles.current.children;
          for (let i = 0; i < dots.length; i += 1) {
            const angle = (i / dots.length) * Math.PI * 2 + smooth * 1.4;
            const radius = 26 + smooth * 46 + (i % 3) * 9;
            const dot = dots[i] as SVGCircleElement;
            dot.setAttribute('cx', (120 + Math.cos(angle) * radius).toFixed(1));
            dot.setAttribute('cy', (100 + Math.sin(angle) * radius * 0.72).toFixed(1));
            dot.setAttribute('r', (0.7 + smooth * 2.1).toFixed(2));
          }
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      leftWing.current?.removeAttribute('transform');
      rightWing.current?.removeAttribute('transform');
      body.current?.removeAttribute('transform');
    };
  }, [analyser, playing]);

  const classes = [
    'butterfly',
    small ? 'butterfly--small' : '',
    breathing ? 'butterfly--breathing' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <svg className={classes} viewBox="0 0 240 200" role="img" aria-label={label} focusable="false">
      <defs>
        <radialGradient id={`halo-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#D4A45F" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#9BB8C5" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#9BB8C5" stopOpacity="0" />
        </radialGradient>
        <filter id={`aquarelle-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.03"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="9"
            xChannelSelector="R"
            yChannelSelector="G"
          />
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
        <filter id={`ink-soft-${uid}`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="0.18" />
        </filter>
      </defs>

      <circle
        ref={halo}
        cx="120"
        cy="100"
        r="64"
        fill={`url(#halo-${uid})`}
        opacity="0.28"
        style={{ transition: 'opacity 900ms ease' }}
      />

      <g ref={particles} opacity="0" aria-hidden="true">
        {Array.from({ length: 7 }, (_, index) => (
          <circle key={index} cx="120" cy="100" r="1.2" fill="#D4A45F" opacity="0.55" />
        ))}
      </g>

      <g ref={colorLayer} filter={`url(#aquarelle-${uid})`} aria-hidden="true">
        {coloring.map((tint) => {
          if (tint.zone === 'halo') {
            return (
              <circle
                key={tint.zone}
                cx="120"
                cy="100"
                r="58"
                fill={tint.color}
                opacity="0.3"
                style={{ transition: 'opacity 2200ms cubic-bezier(0.22,0.61,0.36,1)' }}
              />
            );
          }
          const path = ZONE_PATHS[tint.zone];
          if (!path) return null;
          const isAntennae = tint.zone === 'antennes';
          return (
            <path
              key={tint.zone}
              d={path}
              fill={isAntennae ? 'none' : tint.color}
              stroke={isAntennae ? tint.color : 'none'}
              strokeWidth={isAntennae ? 3 : 0}
              strokeLinecap="round"
              opacity={isAntennae ? 0.85 : 0.72}
              style={{ transition: 'opacity 2200ms cubic-bezier(0.22,0.61,0.36,1)' }}
            />
          );
        })}
      </g>

      <g
        fill="none"
        stroke="#303D37"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#ink-soft-${uid})`}
      >
        <g ref={leftWing}>
          <path d={FOREWING_LEFT} fill="rgba(255,253,247,0.72)" />
          <path d="M116 94 C104 80 88 66 74 60" opacity="0.5" />
          <path d="M116 94 C96 88 70 80 52 78" opacity="0.42" />
          <path d="M116 94 C104 98 94 100 84 100" opacity="0.38" />
          <path d="M92 88 C90 76 84 64 80 60" opacity="0.24" strokeWidth="0.8" />
          <path d={HINDWING_LEFT} fill="rgba(255,253,247,0.72)" />
          <path d="M116 108 C104 122 92 132 78 138" opacity="0.46" />
          <path d="M112 110 C100 118 82 124 68 125" opacity="0.32" strokeWidth="0.8" />
        </g>
        <g ref={rightWing}>
          <path d={FOREWING_RIGHT} fill="rgba(255,253,247,0.72)" />
          <path d="M124 94 C136 80 152 66 166 60" opacity="0.5" />
          <path d="M124 94 C144 88 170 80 188 78" opacity="0.42" />
          <path d="M124 94 C136 98 146 100 156 100" opacity="0.38" />
          <path d="M148 88 C150 76 156 64 160 60" opacity="0.24" strokeWidth="0.8" />
          <path d={HINDWING_RIGHT} fill="rgba(255,253,247,0.72)" />
          <path d="M124 108 C136 122 148 132 162 138" opacity="0.46" />
          <path d="M128 110 C140 118 158 124 172 125" opacity="0.32" strokeWidth="0.8" />
        </g>
        <g ref={body}>
          <path d={BODY} fill="rgba(48,61,55,0.1)" />
          <ellipse cx="120" cy="88" rx="4" ry="6" fill="rgba(48,61,55,0.14)" />
          <circle cx="120" cy="66" r="5" fill="rgba(48,61,55,0.12)" />
          <path d={ANTENNAE} />
          <circle cx="95.4" cy="35.2" r="1.6" fill="#303D37" stroke="none" opacity="0.65" />
          <circle cx="144.6" cy="35.2" r="1.6" fill="#303D37" stroke="none" opacity="0.65" />
          <path d="M120 76 L120 146" opacity="0.3" strokeWidth="0.7" />
        </g>
      </g>
    </svg>
  );
}
