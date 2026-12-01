import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface EnvelopeCoverProps {
  onOpened: () => void;
}

export const EnvelopeCover: React.FC<EnvelopeCoverProps> = ({ onOpened }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const [isPlaying, setIsPlaying] = useState(false);
  const [videoStarted, setVideoStarted] = useState(false);
  const [overlayOpacity, setOverlayOpacity] = useState(1);
  const finishedRef = useRef(false);

  const finishOpening = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onOpened();
  };

  useEffect(() => {
    if (!isPlaying) return;

    let rafId = 0;
    const startWallTime = performance.now();

    const tick = () => {
      const video = videoRef.current;
      const elapsed = video && !video.paused && video.currentTime > 0
        ? video.currentTime
        : (performance.now() - startWallTime) / 1000;

      if (video && video.currentTime > 0.03 && !videoStarted) {
        setVideoStarted(true);
      }

      // Cross-dissolve seamlessly into the already-rendered InvitationSheet beneath
      // right as the top & bottom flaps slide clear (1.15s -> 1.72s)
      if (elapsed >= 1.15) {
        const progress = Math.min(1, (elapsed - 1.15) / 0.57);
        setOverlayOpacity(1 - progress);
        if (progress >= 1) {
          finishOpening();
          return;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, videoStarted]);

  const handleSealTap = () => {
    if (isPlaying || finishedRef.current) return;

    if (shouldReduceMotion) {
      setOverlayOpacity(0);
      window.setTimeout(finishOpening, 220);
      return;
    }

    setIsPlaying(true);
    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Graceful fallback if video autoplay/play is blocked
          setOverlayOpacity(0);
          window.setTimeout(finishOpening, 450);
        });
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#28080d] select-none sm:py-10 sm:px-6"
      style={{ opacity: overlayOpacity }}
      aria-label="Sealed Wedding Invitation Envelope"
    >
      {/* Subtle studio burgundy backdrop matching the invitation page */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 30%, rgba(98, 22, 34, 0.35) 0%, rgba(28, 5, 9, 0.9) 78%)',
        }}
        aria-hidden="true"
      />

      {/* Exact proportion envelope frame matching the video & inner invitation sheet */}
      <div className="relative z-10 w-full h-[100dvh] sm:h-[min(847px,calc(100dvh-5rem))] sm:w-[min(540px,calc((100dvh-5rem)*344/540))] overflow-hidden shadow-[0_28px_70px_rgba(0,0,0,0.8)]">
        {/* Video element preloaded and ready to play the real envelope opening */}
        <video
          ref={videoRef}
          src="/assets/invite/envelope_open.mp4"
          poster="/assets/invite/envelope_closed.png"
          preload="auto"
          muted
          playsInline
          onEnded={finishOpening}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Crisp still frame 0.00s shown until video playback starts so there is zero flash */}
        {!videoStarted && (
          <img
            src="/assets/invite/envelope_closed.png"
            alt="Embossed burgundy floral wedding envelope sealed with a golden wax seal"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
        )}

        {/* Interactive hit-area positioned directly over the real golden wax seal */}
        {!isPlaying && (
          <button
            type="button"
            onClick={handleSealTap}
            aria-label="Tap golden wax seal to open wedding invitation"
            className="group absolute left-[48.2%] top-[56.8%] -translate-x-1/2 -translate-y-1/2 w-[36%] aspect-square rounded-full flex flex-col items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f4da96] focus-visible:ring-offset-4 focus-visible:ring-offset-[#3c0f16]"
          >
            {/* Subtle specular ring highlight on hover — preserves the real gold wax seal underneath */}
            <motion.span
              animate={shouldReduceMotion ? {} : { scale: [1, 1.07, 1], opacity: [0.35, 0.7, 0.35] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              className="w-[88%] h-[88%] rounded-full border border-[#f5dc9c]/65 shadow-[0_0_24px_rgba(242,211,132,0.32)] group-hover:border-[#fff0c2] group-hover:shadow-[0_0_32px_rgba(245,220,156,0.55)] transition-all duration-200"
            />
            <span className="mt-3 px-3.5 py-1 font-editorial text-xs tracking-[0.26em] uppercase text-[#f6e6c9] bg-[#24070c]/85 border border-[#d6ae66]/45 shadow-md group-hover:border-[#f4da96] group-hover:text-white transition-colors whitespace-nowrap shrink-0">
              Tap to Open
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
