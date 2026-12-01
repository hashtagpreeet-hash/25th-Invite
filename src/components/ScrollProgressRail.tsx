import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';

export interface ChapterLink {
  id: string;
  number: string;
  label: string;
}

interface ScrollProgressRailProps {
  chapters: ChapterLink[];
  activeChapter: string;
  onReseal: () => void;
}

export const ScrollProgressRail: React.FC<ScrollProgressRailProps> = ({
  chapters,
  activeChapter,
  onReseal,
}) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Slim scroll progress bar at top of viewport */}
      <div className="fixed top-0 inset-x-0 z-40 pointer-events-none">
        <div className="h-[2px] w-full bg-[#4b141e]/60">
          <motion.div
            className="h-full origin-left bg-gradient-to-r from-[#b88940] via-[#e6c47e] to-[#b88940]"
            style={{ scaleX }}
          />
        </div>
      </div>

      {/* Compact top-right utility action (keeps sticky footprint minimal) */}
      <div className="fixed top-3 right-3 sm:top-5 sm:right-6 z-40">
        <button
          type="button"
          onClick={onReseal}
          className="px-3 py-1.5 font-editorial text-[11px] tracking-[0.2em] uppercase text-[#f1e4d1] bg-[#360c14]/90 border border-[#d6ae66]/35 hover:border-[#e6c47e] hover:text-white transition-colors duration-200 backdrop-blur-xs cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c47e]"
        >
          Close Envelope
        </button>
      </div>

      {/* Desktop chapter index rail */}
      <nav
        aria-label="Invitation sections"
        className="hidden xl:flex fixed left-8 top-1/2 -translate-y-1/2 z-30 flex-col gap-3.5"
      >
        {chapters.map((chapter) => {
          const isActive = activeChapter === chapter.id;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => scrollToSection(chapter.id)}
              className={`group flex items-center gap-3 text-left transition-all duration-200 cursor-pointer py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c47e] ${
                isActive ? 'text-[#f3dfbd]' : 'text-[#c9a8ad]/60 hover:text-[#f3dfbd]'
              }`}
            >
              <span
                className={`h-px transition-all duration-200 ${
                  isActive ? 'w-7 bg-[#e6c47e]' : 'w-3 bg-[#c9a8ad]/40 group-hover:w-5 group-hover:bg-[#f3dfbd]'
                }`}
              />
              <span className="font-editorial text-xs tracking-[0.18em] uppercase whitespace-nowrap">
                {chapter.number}. {chapter.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
