import React from 'react';
import { motion, MotionValue, useTransform, useReducedMotion } from 'motion/react';

interface FallingRoseTrailProps {
  progress: MotionValue<number>;
  sheetHeight: number;
}

type PetalKind = 'burgundy' | 'crimson' | 'dusty' | 'ivory';

interface PetalConfig {
  id: string;
  kind: PetalKind;
  size: number;
  scrollRange: [number, number];
  yRatioRange: [number, number];
  xStops: [number, number, number, number];
  rotateStops: [number, number, number, number];
  settleAtBottom?: boolean;
}

const PETALS: PetalConfig[] = [
  {
    id: 'p1',
    kind: 'burgundy',
    size: 26,
    scrollRange: [0.01, 0.42],
    yRatioRange: [0.03, 0.36],
    xStops: [-45, -185, 95, -135],
    rotateStops: [-15, 75, 165, 250],
  },
  {
    id: 'p2',
    kind: 'dusty',
    size: 20,
    scrollRange: [0.03, 0.54],
    yRatioRange: [0.04, 0.48],
    xStops: [65, 195, -80, 145],
    rotateStops: [25, -65, -145, -230],
  },
  {
    id: 'p3',
    kind: 'crimson',
    size: 24,
    scrollRange: [0.10, 0.66],
    yRatioRange: [0.08, 0.62],
    xStops: [20, -160, 175, -110],
    rotateStops: [10, 110, 210, 315],
  },
  {
    id: 'p4',
    kind: 'ivory',
    size: 18,
    scrollRange: [0.16, 0.75],
    yRatioRange: [0.14, 0.72],
    xStops: [-120, 145, -170, 90],
    rotateStops: [-30, 50, 140, 220],
  },
  {
    id: 'p5',
    kind: 'burgundy',
    size: 28,
    scrollRange: [0.22, 0.84],
    yRatioRange: [0.20, 0.82],
    xStops: [130, -155, 140, -165],
    rotateStops: [40, -55, -160, -265],
  },
  {
    id: 'p6',
    kind: 'dusty',
    size: 22,
    scrollRange: [0.30, 0.90],
    yRatioRange: [0.28, 0.88],
    xStops: [-70, 180, -130, 150],
    rotateStops: [-20, 85, 190, 290],
  },
  {
    id: 'p7',
    kind: 'crimson',
    size: 25,
    scrollRange: [0.38, 0.96],
    yRatioRange: [0.36, 0.94],
    xStops: [95, -175, 125, -95],
    rotateStops: [15, -95, -185, -280],
  },
  {
    id: 'p8',
    kind: 'burgundy',
    size: 23,
    scrollRange: [0.48, 1.0],
    yRatioRange: [0.46, 0.92],
    xStops: [-150, 130, -115, -165],
    rotateStops: [-40, 65, 140, 198],
    settleAtBottom: true,
  },
  {
    id: 'p9',
    kind: 'dusty',
    size: 21,
    scrollRange: [0.56, 1.0],
    yRatioRange: [0.54, 0.925],
    xStops: [160, -120, 155, 162],
    rotateStops: [35, -75, -145, -195],
    settleAtBottom: true,
  },
  {
    id: 'p10',
    kind: 'ivory',
    size: 19,
    scrollRange: [0.64, 1.0],
    yRatioRange: [0.62, 0.93],
    xStops: [-45, 165, -95, 118],
    rotateStops: [-12, 92, 168, 224],
    settleAtBottom: true,
  },
  {
    id: 'p11',
    kind: 'crimson',
    size: 22,
    scrollRange: [0.72, 1.0],
    yRatioRange: [0.70, 0.935],
    xStops: [85, -145, 65, -118],
    rotateStops: [18, -82, -138, -162],
    settleAtBottom: true,
  },
];

const PetalArt: React.FC<{ kind: PetalKind; size: number }> = ({ kind, size }) => {
  const palette = {
    burgundy: { c1: '#9c2238', c2: '#641020', c3: '#3a0610', vein: 'rgba(255,196,206,0.22)' },
    crimson: { c1: '#b83148', c2: '#7a1527', c3: '#480914', vein: 'rgba(255,210,218,0.24)' },
    dusty: { c1: '#d89fa8', c2: '#b06d77', c3: '#824650', vein: 'rgba(255,235,238,0.3)' },
    ivory: { c1: '#faf4e8', c2: '#e6d9c3', c3: '#cbb89c', vein: 'rgba(130,98,84,0.18)' },
  }[kind];

  const gradId = `petal-grad-${kind}`;

  if (kind === 'dusty' || kind === 'ivory') {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true">
        <defs>
          <radialGradient id={gradId} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor={palette.c1} />
            <stop offset="60%" stopColor={palette.c2} />
            <stop offset="100%" stopColor={palette.c3} />
          </radialGradient>
        </defs>
        <path
          d="M18 4 C10 6, 4 14, 7 23 C9 29, 15 33, 21 31 C28 29, 32 21, 29 13 C27 7, 23 3, 18 4 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M17 7 C15 14, 15 22, 18 29 M21 9 C20 15, 20 22, 20 28"
          stroke={palette.vein}
          strokeWidth="0.7"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor={palette.c1} />
          <stop offset="58%" stopColor={palette.c2} />
          <stop offset="100%" stopColor={palette.c3} />
        </radialGradient>
      </defs>
      <path
        d="M18 3 C11 3, 5 10, 6 19 C7 27, 13 33, 19 32 C26 31, 31 24, 30 15 C29 8, 24 3, 18 3 Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M18 6 C16 14, 16 22, 18 30 M13 11 C13 17, 14 23, 16 28 M23 10 C22 16, 22 22, 20 28"
        stroke={palette.vein}
        strokeWidth="0.65"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
};

interface DriftingPetalProps {
  config: PetalConfig;
  progress: MotionValue<number>;
  sheetHeight: number;
}

const DriftingPetal: React.FC<DriftingPetalProps> = ({ config, progress, sheetHeight }) => {
  const [sStart, sEnd] = config.scrollRange;
  const sMid1 = sStart + (sEnd - sStart) * 0.33;
  const sMid2 = sStart + (sEnd - sStart) * 0.66;

  const yStart = Math.max(90, config.yRatioRange[0] * sheetHeight);
  const yEnd = Math.max(yStart + 200, config.yRatioRange[1] * sheetHeight);

  const y = useTransform(progress, [sStart, sEnd], [yStart, yEnd]);
  const x = useTransform(progress, [sStart, sMid1, sMid2, sEnd], config.xStops);
  const rotate = useTransform(progress, [sStart, sMid1, sMid2, sEnd], config.rotateStops);
  const flutterScaleX = useTransform(
    progress,
    [sStart, sMid1, sMid2, sEnd],
    [1, 0.72, 1.04, 0.85]
  );

  const fadeInEnd = Math.min(sStart + 0.05, sEnd - 0.05);
  const fadeOutStart = Math.max(fadeInEnd + 0.02, sEnd - 0.08);

  const opacity = useTransform(
    progress,
    config.settleAtBottom
      ? [sStart, fadeInEnd, sEnd]
      : [sStart, fadeInEnd, fadeOutStart, sEnd],
    config.settleAtBottom ? [0, 0.88, 0.9] : [0, 0.86, 0.82, 0]
  );

  return (
    <motion.div
      style={{ x, y, rotate, scaleX: flutterScaleX, opacity }}
      className="pointer-events-none select-none absolute top-0 left-1/2 z-30 drop-shadow-[0_4px_6px_rgba(40,8,13,0.22)]"
      aria-hidden="true"
    >
      <PetalArt kind={config.kind} size={config.size} />
    </motion.div>
  );
};

export const FallingRoseTrail: React.FC<FallingRoseTrailProps> = ({ progress, sheetHeight }) => {
  const shouldReduceMotion = useReducedMotion();

  // Start right below the top rose garland center, land cleanly above the bottom caption
  const startY = 122;
  const endY = Math.max(480, sheetHeight - 208);

  // Smooth natural air-drift path from top garland down to bottom center
  const roseY = useTransform(progress, [0, 1], [startY, endY]);
  const roseX = useTransform(
    progress,
    [0, 0.14, 0.28, 0.44, 0.60, 0.76, 0.90, 1],
    shouldReduceMotion ? [0, 0, 0, 0, 0, 0, 0, 0] : [0, 140, -138, 152, -128, 118, -36, 0]
  );
  const roseRotate = useTransform(
    progress,
    [0, 0.14, 0.28, 0.44, 0.60, 0.76, 0.90, 1],
    shouldReduceMotion ? [0, 0, 0, 0, 0, 0, 0, 0] : [-8, 22, -18, 26, -16, 14, -5, 0]
  );
  const roseScale = useTransform(
    progress,
    [0, 0.25, 0.55, 0.85, 0.96, 1],
    shouldReduceMotion ? [1, 1, 1, 1, 1.08, 1.12] : [0.76, 0.92, 0.88, 0.96, 1.12, 1.18]
  );

  // Bottom Vine & Leaf Bloom Finale triggered seamlessly as the rose touches down (0.86 -> 1.0)
  const vineGrowth = useTransform(progress, [0.86, 0.985], [0, 1]);
  const leafBloom = useTransform(progress, [0.90, 0.99], [0, 1]);
  const outerWreathOpacity = useTransform(progress, [0.87, 0.98], [0, 0.96]);
  const outerWreathScale = useTransform(progress, [0.87, 1], [0.55, 1]);
  const leftWreathX = useTransform(progress, [0.87, 1], [28, 0]);
  const rightWreathX = useTransform(progress, [0.87, 1], [-28, 0]);
  const finaleCaptionOpacity = useTransform(progress, [0.93, 1], [0, 1]);

  return (
    <>
      {/* Scattered natural falling rose petals drifting across the pages on scroll */}
      {!shouldReduceMotion &&
        PETALS.map((petal) => (
          <DriftingPetal
            key={petal.id}
            config={petal}
            progress={progress}
            sheetHeight={sheetHeight}
          />
        ))}

      {/* Main Falling Exact Watercolor Burgundy Rose */}
      <motion.div
        style={{
          x: roseX,
          y: roseY,
          rotate: roseRotate,
          scale: roseScale,
        }}
        className="pointer-events-none select-none absolute top-0 left-1/2 -ml-10 sm:-ml-11 z-30 drop-shadow-[0_12px_18px_rgba(42,8,14,0.28)]"
        aria-hidden="true"
      >
        <img
          src="/assets/invite/falling_rose.png"
          alt=""
          referrerPolicy="no-referrer"
          className="w-20 h-20 sm:w-22 sm:h-22 object-contain"
        />
      </motion.div>

      {/* Bottom Finale: Growing Vines, Leaves & Floral Crest triggered on touchdown */}
      <div
        className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-80 overflow-hidden z-20 flex flex-col items-center justify-end pb-10"
        aria-hidden="true"
      >
        {/* Flanking transparent watercolor rose & leaf vines blooming outward from the landed rose */}
        <motion.img
          src="/assets/invite/roses_vine_left.png"
          alt=""
          referrerPolicy="no-referrer"
          style={{ opacity: outerWreathOpacity, scale: outerWreathScale, x: leftWreathX }}
          className="absolute bottom-10 left-1 sm:left-5 w-36 sm:w-44 -rotate-75 origin-bottom-right"
        />
        <motion.img
          src="/assets/invite/roses_vine_right.png"
          alt=""
          referrerPolicy="no-referrer"
          style={{ opacity: outerWreathOpacity, scale: outerWreathScale, x: rightWreathX }}
          className="absolute bottom-10 right-1 sm:right-5 w-36 sm:w-44 rotate-75 origin-bottom-left"
        />

        {/* Living SVG trailing vines & leaves growing directly outward from the settled rose */}
        <svg
          viewBox="0 0 520 150"
          className="relative z-10 w-full max-w-[490px] h-auto mb-5"
          fill="none"
        >
          {/* Left main vine & curling tendril */}
          <motion.path
            d="M260 95 C220 96, 185 114, 140 108 C100 102, 72 78, 36 86 C20 90, 12 76, 22 66"
            stroke="#4c5c46"
            strokeWidth="2.2"
            strokeLinecap="round"
            style={{ pathLength: vineGrowth }}
          />
          <motion.path
            d="M210 102 C192 80, 165 68, 136 74"
            stroke="#5a222d"
            strokeWidth="1.6"
            strokeLinecap="round"
            style={{ pathLength: vineGrowth }}
          />
          <motion.path
            d="M112 100 C95 122, 68 130, 44 120"
            stroke="#4c5c46"
            strokeWidth="1.5"
            strokeLinecap="round"
            style={{ pathLength: vineGrowth }}
          />

          {/* Right symmetrical vine & curling tendril */}
          <motion.path
            d="M260 95 C300 96, 335 114, 380 108 C420 102, 448 78, 484 86 C500 90, 508 76, 498 66"
            stroke="#4c5c46"
            strokeWidth="2.2"
            strokeLinecap="round"
            style={{ pathLength: vineGrowth }}
          />
          <motion.path
            d="M310 102 C328 80, 355 68, 384 74"
            stroke="#5a222d"
            strokeWidth="1.6"
            strokeLinecap="round"
            style={{ pathLength: vineGrowth }}
          />
          <motion.path
            d="M408 100 C425 122, 452 130, 476 120"
            stroke="#4c5c46"
            strokeWidth="1.5"
            strokeLinecap="round"
            style={{ pathLength: vineGrowth }}
          />

          {/* Sprouting leaves & crimson rosebuds along the newly grown vines */}
          <motion.g style={{ scale: leafBloom, opacity: leafBloom }} className="origin-center">
            <path d="M212 96 C202 80, 218 72, 228 88 Z" fill="#53664c" />
            <path d="M180 106 C172 124, 152 120, 164 104 Z" fill="#6d1d29" />
            <path d="M142 74 C126 62, 114 74, 128 84 Z" fill="#8b3444" />
            <path d="M98 94 C86 76, 68 82, 82 98 Z" fill="#465840" />
            <path d="M62 84 C52 66, 34 72, 46 88 Z" fill="#6d1d29" />
            <circle cx="132" cy="72" r="6" fill="#8a1d30" />
            <circle cx="44" cy="120" r="4.5" fill="#b47981" />

            <path d="M308 96 C318 80, 302 72, 292 88 Z" fill="#53664c" />
            <path d="M340 106 C348 124, 368 120, 356 104 Z" fill="#6d1d29" />
            <path d="M378 74 C394 62, 406 74, 392 84 Z" fill="#8b3444" />
            <path d="M422 94 C434 76, 452 82, 438 98 Z" fill="#465840" />
            <path d="M458 84 C468 66, 486 72, 474 88 Z" fill="#6d1d29" />
            <circle cx="388" cy="72" r="6" fill="#8a1d30" />
            <circle cx="476" cy="120" r="4.5" fill="#b47981" />
          </motion.g>
        </svg>

        <motion.p
          style={{ opacity: finaleCaptionOpacity }}
          className="relative z-10 font-editorial font-bold italic text-xl sm:text-2xl text-[#520d19] mt-2 tracking-[0.02em]"
        >
          Radhika &amp; Praveen Kumar
        </motion.p>
      </div>
    </>
  );
};
