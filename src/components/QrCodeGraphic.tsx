import React from 'react';

interface QrCodeGraphicProps {
  variant: 'target' | 'amazon';
  label: string;
  onClick: () => void;
}

// Deterministic 21x21 QR-like matrix with authentic finder squares for crisp vector rendering
function buildMatrix(seed: number): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const placeFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Timing strips
  for (let i = 8; i < size - 8; i++) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  // Deterministic data modules
  let state = seed;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      const isTiming = r === 6 || c === 6;
      if (inTopLeft || inTopRight || inBottomLeft || isTiming) continue;
      state = (state * 1664525 + 1013904223) >>> 0;
      grid[r][c] = (state & 3) !== 0 && ((r * 3 + c + seed) % 5 !== 0 || (state & 1) === 1);
    }
  }

  return grid;
}

const TARGET_MATRIX = buildMatrix(41827);
const AMAZON_MATRIX = buildMatrix(93715);

export const QrCodeGraphic: React.FC<QrCodeGraphicProps> = ({ variant, label, onClick }) => {
  const matrix = variant === 'target' ? TARGET_MATRIX : AMAZON_MATRIX;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open ${label} wedding registry`}
      className="group flex flex-col items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D1D29] focus-visible:ring-offset-4 focus-visible:ring-offset-[#f2ece2] rounded-sm cursor-pointer"
    >
      <div className="relative p-2.5 bg-[#faf6f0] border border-[#6D1D29]/20 shadow-xs transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:border-[#6D1D29]/50">
        <svg
          viewBox="0 0 21 21"
          className="w-24 h-24 sm:w-28 sm:h-28 text-[#241619]"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {matrix.map((row, r) =>
            row.map((filled, c) =>
              filled ? (
                <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="currentColor" />
              ) : null
            )
          )}
        </svg>
      </div>
      <span className="font-editorial text-xs sm:text-sm tracking-[0.22em] uppercase text-[#6D1D29] group-hover:text-[#440D16] transition-colors whitespace-nowrap shrink-0 underline-offset-4 group-hover:underline">
        {label}
      </span>
    </button>
  );
};
