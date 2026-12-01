import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
  AnimatePresence,
} from 'motion/react';
import { Calendar, ExternalLink, Heart, MapPin } from 'lucide-react';
import { FallingRoseTrail } from './FallingRoseTrail';

interface RsvpSubmission {
  guests: string;
  attending: 'yes' | 'no';
  submittedAt: string;
}

const RSVP_STORAGE_KEY = 'radhika_praveen_anniversary_rsvp_v1';

function readStoredRsvp(): RsvpSubmission | null {
  try {
    const raw = localStorage.getItem(RSVP_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as RsvpSubmission) : null;
  } catch {
    return null;
  }
}

export const InvitationSheet: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  // Sheet container ref + dynamic height for exact falling rose trajectory
  const sheetRef = useRef<HTMLElement>(null);
  const [sheetHeight, setSheetHeight] = useState(3400);

  useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;

    const updateHeight = () => {
      setSheetHeight(el.offsetHeight);
    };
    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(el);
    window.addEventListener('resize', updateHeight);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateHeight);
    };
  }, []);

  // Continuous smoothed scroll progress across the entire invitation sheet
  const { scrollYProgress: sheetScrollProgress } = useScroll({
    target: sheetRef,
    offset: ['start start', 'end end'],
  });
  const smoothSheetProgress = useSpring(sheetScrollProgress, {
    stiffness: 85,
    damping: 22,
    mass: 0.65,
  });

  // Section-specific scroll parallax refs
  const heroRef = useRef<HTMLElement>(null);
  const archRef = useRef<HTMLElement>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroOpacity = useTransform(heroScroll, [0, 0.75], [1, 0.25]);
  const heroY = useTransform(heroScroll, [0, 1], [0, shouldReduceMotion ? 0 : 40]);

  const { scrollYProgress: archScroll } = useScroll({
    target: archRef,
    offset: ['start end', 'end start'],
  });
  const archScale = useTransform(archScroll, [0, 0.4, 0.8], shouldReduceMotion ? [1, 1, 1] : [0.91, 1, 1.02]);
  const photoParallaxY = useTransform(archScroll, [0, 1], shouldReduceMotion ? [0, 0] : [-6, 10]);
  const starRotate = useTransform(archScroll, [0, 1], shouldReduceMotion ? [0, 0] : [-25, 25]);
  const garlandY = useTransform(archScroll, [0, 1], shouldReduceMotion ? [0, 0] : [14, -14]);

  // Image fallback flags
  const [portraitError, setPortraitError] = useState(false);
  const [failedFloral, setFailedFloral] = useState<Record<string, boolean>>({});

  const markFloralFailed = (key: string) => {
    setFailedFloral((prev) => ({ ...prev, [key]: true }));
  };

  // Interactive RSVP state
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [savedRsvp, setSavedRsvp] = useState<RsvpSubmission | null>(() => readStoredRsvp());
  const [guestNames, setGuestNames] = useState(savedRsvp?.guests ?? '');
  const [attending, setAttending] = useState<'yes' | 'no'>(savedRsvp?.attending ?? 'yes');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const downloadCalendarIcs = () => {
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Radhika and Praveen Kumar 25th Anniversary//EN',
      'BEGIN:VEVENT',
      'SUMMARY:25th Marriage Anniversary of Radhika & Praveen Kumar',
      'DESCRIPTION:Celebrating the 25th Marriage Anniversary of Radhika & Praveen Kumar, 7 PM onwards at Ashwith Hall (Ashwith Banquet Hall).',
      'LOCATION:Ashwith Hall (Ashwith Banquet Hall), 69, Palm Beach Rd, Sector 15, CBD Belapur, Navi Mumbai, Maharashtra 400614, India',
      'DTSTART:20261206T190000',
      'DTEND:20261206T230000',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'radhika-praveen-25th-anniversary.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedGuests = guestNames.trim();
    if (!trimmedGuests) {
      setFormError('Please enter the full names of all guests in your party.');
      return;
    }

    setIsSubmitting(true);
    setFormError('');

    try {
      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guests: trimmedGuests,
          attending,
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || 'Could not record your RSVP. Please try again.');
      }

      const submission: RsvpSubmission = {
        guests: trimmedGuests,
        attending,
        submittedAt: new Date().toLocaleDateString(),
      };
      try {
        localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(submission));
      } catch {
        // Ignore storage quota issues
      }
      setSavedRsvp(submission);
      setRsvpOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit RSVP right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const mapsUrl =
    'https://www.google.com/maps/search/?api=1&query=Ashwith+Banquet+Hall+69+Palm+Beach+Rd+Sector+15+CBD+Belapur+Navi+Mumbai+Maharashtra+400614+India';

  return (
    <main className="relative min-h-screen w-full bg-[#28080d] py-0 sm:py-10 px-0 sm:px-6 flex justify-center">
      {/* Subtle studio burgundy vignette */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, rgba(98, 22, 34, 0.35) 0%, rgba(28, 5, 9, 0.85) 75%)',
        }}
        aria-hidden="true"
      />

      {/* Continuous Deckle-Edged Cream Cotton Invitation Sheet */}
      <article
        ref={sheetRef}
        className="relative z-10 w-full sm:w-[min(540px,calc((100dvh-5rem)*344/540))] linen-paper deckle-sheet overflow-hidden text-center"
      >
        {/* Authentic vertical deckle-edge paper silhouettes along left & right edges */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 h-full w-2.5 text-[#28080d] z-20"
          preserveAspectRatio="none"
          viewBox="0 0 12 200"
        >
          <path
            d="M0,0 L4,0 Q7,12 3,24 Q6,36 2,48 Q6,60 3,72 Q7,84 2,96 Q6,108 3,120 Q7,132 2,144 Q6,156 3,168 Q7,180 3,192 L4,200 L0,200 Z"
            fill="currentColor"
          />
        </svg>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 h-full w-2.5 text-[#28080d] z-20"
          preserveAspectRatio="none"
          viewBox="0 0 12 200"
        >
          <path
            d="M12,0 L8,0 Q5,12 9,24 Q6,36 10,48 Q6,60 9,72 Q5,84 10,96 Q6,108 9,120 Q5,132 10,144 Q6,156 9,168 Q5,180 9,192 L8,200 L12,200 Z"
            fill="currentColor"
          />
        </svg>

        {/* Scroll-driven falling exact burgundy rose + scattered petals + bottom growing vines & leaves */}
        <FallingRoseTrail progress={smoothSheetProgress} sheetHeight={sheetHeight} />

        {/* SECTION 1: YOU'RE CORDIALLY INVITED */}
        <section
          id="invitation"
          ref={heroRef}
          className="relative min-h-[100dvh] sm:min-h-[calc(100dvh-5rem)] flex flex-col items-center justify-between px-8 sm:px-14 pt-6 sm:pt-8 pb-16 overflow-hidden"
        >
          {/* Top transparent floral rose garland */}
          <div className="relative z-10 w-full flex justify-center pt-8 sm:pt-4">
            {!failedFloral.heroTop && (
              <img
                src="/assets/invite/roses_top_garland.png"
                alt="Burgundy and ivory floral garland"
                referrerPolicy="no-referrer"
                onError={() => markFloralFailed('heroTop')}
                className="pointer-events-none select-none w-[90%] max-w-[420px]"
              />
            )}
          </div>

          {/* Corner vines framing lower margins of opening fold */}
          {!failedFloral.heroBottomVine && (
            <img
              src="/assets/invite/roses_vine_right.png"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => markFloralFailed('heroBottomVine')}
              className="pointer-events-none select-none absolute -bottom-10 -right-8 w-44 sm:w-52 opacity-90 z-0"
            />
          )}

          {!failedFloral.heroBottomLeftVine && (
            <img
              src="/assets/invite/roses_vine_left.png"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => markFloralFailed('heroBottomLeftVine')}
              className="pointer-events-none select-none absolute -bottom-12 -left-10 w-44 sm:w-52 opacity-85 z-0"
            />
          )}

          <motion.div
            style={{ opacity: heroOpacity, y: heroY }}
            className="relative z-10 flex flex-col items-center my-auto py-8"
          >
            <p className="font-editorial font-semibold text-sm sm:text-base tracking-[0.36em] uppercase text-[#5e212b]">
              You&apos;re
            </p>

            <h1
              className="font-editorial text-4xl sm:text-6xl font-semibold uppercase tracking-[0.16em] text-[#520d19] mt-3 sm:mt-4 leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Cordially
            </h1>

            <p className="font-editorial font-semibold text-sm sm:text-base tracking-[0.36em] uppercase text-[#5e212b] mt-3 sm:mt-4">
              Invited
            </p>
          </motion.div>

          {/* Subtle editorial scroll cue */}
          <div className="relative z-10 flex flex-col items-center gap-3">
            <span className="font-editorial font-semibold text-xs tracking-[0.26em] uppercase text-[#682d37]">
              Scroll to explore
            </span>
            <motion.span
              animate={shouldReduceMotion ? {} : { y: [0, 8, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="w-px h-10 bg-gradient-to-b from-[#520d19]/65 to-transparent"
              aria-hidden="true"
            />
          </div>
        </section>

        {/* SECTION 2: 25TH MARRIAGE ANNIVERSARY — RADHIKE & PRAVEEN KUMAR */}
        <section
          id="couple"
          className="relative px-10 sm:px-16 pt-16 pb-10 sm:pt-20 sm:pb-12 flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Climbing left rose & leaf vine nestled cleanly in upper-left margin */}
          {!failedFloral.coupleLeft && (
            <motion.img
              src="/assets/invite/roses_vine_left.png"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => markFloralFailed('coupleLeft')}
              initial={{ opacity: 0, x: -24, y: 20 }}
              whileInView={{ opacity: 0.9, x: 0, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none select-none -top-4 -left-14 sm:-left-12 absolute w-36 sm:w-44 z-0"
            />
          )}

          {/* Cascading right rose & ivory vine nestled cleanly in lower-right margin */}
          {!failedFloral.coupleRight && (
            <motion.img
              src="/assets/invite/roses_vine_right.png"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => markFloralFailed('coupleRight')}
              initial={{ opacity: 0, x: 24, y: -20 }}
              whileInView={{ opacity: 0.9, x: 0, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none select-none -bottom-6 -right-14 sm:-right-12 absolute w-36 sm:w-44 z-0"
            />
          )}

          <motion.div
            initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center gap-1 mb-5 sm:mb-6"
          >
            <p className="font-editorial font-bold text-sm sm:text-base tracking-[0.26em] uppercase text-[#520d19]">
              25th Marriage Anniversary
            </p>
            <p className="font-editorial font-bold italic text-base sm:text-lg text-[#5e212b]">
              of
            </p>
          </motion.div>

          {/* Bold & Highlighted Typographic Lockup centered cleanly away from side vines */}
          <div className="relative z-10 w-full max-w-[330px] sm:max-w-[380px] py-4 flex flex-col items-center justify-center">
            {/* Soft champagne-gold radial highlight glow behind couple names */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-2 inset-y-2 rounded-full blur-2xl opacity-75"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(226, 185, 110, 0.52) 0%, rgba(212, 162, 92, 0.22) 58%, transparent 82%)',
              }}
            />

            <motion.span
              initial={{ opacity: 0, scale: 0.85 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 1.0, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="font-editorial italic text-[96px] sm:text-[116px] leading-none text-[#d7cbc1] select-none pointer-events-none"
            >
              &amp;
            </motion.span>

            <motion.h2
              initial={{ opacity: 0, y: 14, filter: 'blur(5px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="font-editorial font-bold italic text-4xl sm:text-[54px] text-[#4a0b16] -mt-24 sm:-mt-28 leading-tight tracking-[0.02em] z-10 drop-shadow-[0_2px_14px_rgba(218,172,96,0.55)]"
            >
              Radhika
            </motion.h2>

            <motion.h2
              initial={{ opacity: 0, y: 14, filter: 'blur(5px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.9, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="font-editorial font-bold italic text-3xl sm:text-[44px] text-[#4a0b16] mt-2 leading-tight tracking-[0.02em] z-10 whitespace-nowrap drop-shadow-[0_2px_14px_rgba(218,172,96,0.55)]"
            >
              Praveen Kumar
            </motion.h2>
          </div>
        </section>

        {/* SECTION 3: ARCHED PORTRAIT, DATE & VENUE */}
        <section
          id="date"
          ref={archRef}
          className="relative px-8 sm:px-14 pt-6 pb-16 sm:pt-8 sm:pb-20 flex flex-col items-center overflow-hidden"
        >
          {/* Arched Window Frame with Scroll-Driven Scale & Parallax */}
          <motion.div
            style={{ scale: archScale }}
            className="relative z-10 flex items-center justify-center w-full max-w-[310px] sm:max-w-[345px]"
          >
            {/* Left 4-point diamond star */}
            <motion.svg
              style={{ rotate: starRotate }}
              viewBox="0 0 24 24"
              className="w-5 h-5 text-[#9c7378] -mr-2.5 z-20 shrink-0"
              aria-hidden="true"
            >
              <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z" fill="currentColor" />
            </motion.svg>

            {/* Outer hairline arch */}
            <div className="relative w-full p-3 sm:p-3.5 border border-[#8f676c]/55 rounded-t-[999px]">
              <div className="relative w-full aspect-[4/5.15] overflow-hidden rounded-t-[999px] bg-[#e4dad0]">
                {!portraitError ? (
                  <motion.img
                    src="/assets/aistudio/extend_this_image_from_above_in__60102_1V7_03233795.png"
                    alt="Radhika and Praveen Kumar 25th Marriage Anniversary portrait"
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitError(true)}
                    style={{ y: photoParallaxY }}
                    className="w-full h-[105%] -mt-[1%] object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#e8ddd3] to-[#d9c8bc] p-6 text-[#520d19]">
                    <Heart className="w-8 h-8 mb-3 opacity-60" strokeWidth={1.3} />
                    <span className="font-editorial font-bold italic text-2xl">Radhika &amp; Praveen Kumar</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right 4-point diamond star */}
            <motion.svg
              style={{ rotate: starRotate }}
              viewBox="0 0 24 24"
              className="w-5 h-5 text-[#9c7378] -ml-2.5 z-20 shrink-0"
              aria-hidden="true"
            >
              <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z" fill="currentColor" />
            </motion.svg>
          </motion.div>

          {/* Lush transparent burgundy & ivory rose garland nestled along the base of the arch */}
          {!failedFloral.archGarland && (
            <motion.img
              src="/assets/invite/roses_divider_spray.png"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => markFloralFailed('archGarland')}
              style={{ y: garlandY }}
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 0.96, scale: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none select-none relative z-20 -mt-12 sm:-mt-14 w-72 sm:w-84"
            />
          )}

          {/* Date & Venue Announcement */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 mt-4 sm:mt-6 flex flex-col items-center w-full"
          >
            <p className="font-editorial font-semibold text-xs sm:text-sm tracking-[0.28em] uppercase text-[#5e212b]">
              In the Celebration of Their 25th Anniversary
            </p>

            <p className="font-editorial font-semibold text-sm sm:text-base tracking-[0.28em] uppercase text-[#520d19] mt-7">
              December
            </p>

            <div className="flex items-center justify-center gap-4 sm:gap-7 mt-2">
              <span className="font-editorial font-semibold text-sm sm:text-base tracking-[0.22em] uppercase text-[#520d19] whitespace-nowrap">
                Sunday
              </span>

              <motion.span
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="w-px h-10 bg-[#682d37]/65 origin-center"
                aria-hidden="true"
              />

              <span className="font-editorial font-semibold text-4xl sm:text-5xl text-[#4a0b16] tabular-nums leading-none">
                6
              </span>

              <motion.span
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="w-px h-10 bg-[#682d37]/65 origin-center"
                aria-hidden="true"
              />

              <span className="font-editorial font-semibold text-sm sm:text-base tracking-[0.18em] uppercase text-[#520d19] whitespace-nowrap tabular-nums">
                7 PM Onwards
              </span>
            </div>

            <p className="font-editorial font-semibold text-sm sm:text-base tracking-[0.24em] uppercase text-[#520d19] mt-3 tabular-nums">
              2026
            </p>

            {/* Venue Details */}
            <div className="mt-12 pt-8 border-t border-[#682d37]/35 w-full max-w-sm flex flex-col items-center">
              <p className="font-editorial font-semibold text-xs tracking-[0.28em] uppercase text-[#5e212b]">
                At
              </p>
              <h3 className="font-editorial text-lg sm:text-xl font-bold tracking-[0.16em] uppercase text-[#4a0b16] mt-2">
                Ashwith Hall
              </h3>
              <p className="font-editorial font-semibold italic text-sm text-[#5e212b] mt-0.5">
                (Ashwith Banquet Hall)
              </p>
              <p className="font-editorial font-medium text-sm sm:text-base text-[#4a0b16] mt-3 leading-relaxed max-w-xs">
                69, Palm Beach Rd, Sector 15, CBD Belapur, Navi Mumbai, Maharashtra 400614, India
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={downloadCalendarIcs}
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#520d19]/55 text-[#520d19] hover:bg-[#520d19] hover:text-[#f7f2ea] transition-colors duration-200 font-editorial font-semibold text-xs tracking-[0.22em] uppercase cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#520d19]"
              >
                <Calendar className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Save the Date</span>
              </button>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#520d19]/55 text-[#520d19] hover:bg-[#520d19] hover:text-[#f7f2ea] transition-colors duration-200 font-editorial font-semibold text-xs tracking-[0.22em] uppercase whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#520d19]"
              >
                <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>View Map</span>
                <ExternalLink className="w-3 h-3" strokeWidth={1.75} />
              </a>
            </div>
          </motion.div>
        </section>

        {/* SECTION 4: KINDLY RSVP + BOTTOM ROSE LANDING STAGE */}
        <section
          id="rsvp"
          className="relative px-8 sm:px-14 pt-20 pb-76 sm:pb-84 flex flex-col items-center overflow-hidden"
        >
          {/* Top-left watercolor burgundy rose & leaf vine */}
          {!failedFloral.rsvpTopLeft && (
            <motion.img
              src="/assets/invite/roses_vine_left.png"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => markFloralFailed('rsvpTopLeft')}
              initial={{ opacity: 0, x: -24, y: -16 }}
              whileInView={{ opacity: 0.92, x: 0, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none select-none absolute -top-6 -left-8 w-40 sm:w-48 rotate-12 z-0"
            />
          )}

          {/* Bottom-right watercolor burgundy & ivory rose vine */}
          {!failedFloral.rsvpBottomRight && (
            <motion.img
              src="/assets/invite/roses_vine_right.png"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => markFloralFailed('rsvpBottomRight')}
              initial={{ opacity: 0, x: 24, y: 16 }}
              whileInView={{ opacity: 0.92, x: 0, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none select-none absolute bottom-56 -right-10 w-36 sm:w-44 z-0"
            />
          )}

          {/* RSVP Monogram */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center"
          >
            <span className="font-calligraphy text-4xl sm:text-5xl text-[#7d4951] -mb-4 sm:-mb-5">
              kindly
            </span>
            <h2 className="font-editorial text-6xl sm:text-8xl font-semibold tracking-[0.12em] text-[#520d19] leading-[0.95] uppercase">
              RS
              <br />
              VP
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.85, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 mt-10 flex flex-col items-center"
          >
            <p className="font-editorial font-semibold text-xs sm:text-sm tracking-[0.18em] uppercase text-[#520d19] max-w-md leading-relaxed">
              Please include the names of all guests attending in your RSVP.
            </p>

            {/* Interactive RSVP Action & Status */}
            <div className="mt-10 w-full max-w-md flex flex-col items-center">
              {savedRsvp && !rsvpOpen ? (
                <div className="w-full px-6 py-5 border border-[#520d19]/35 bg-[#faf6f0]/90 text-center">
                  <p className="font-editorial font-semibold text-xs tracking-[0.22em] uppercase text-[#682d37]">
                    RSVP Recorded · {savedRsvp.submittedAt}
                  </p>
                  <p className="font-editorial font-semibold text-lg text-[#520d19] mt-2">
                    {savedRsvp.attending === 'yes' ? 'Joyfully Attending' : 'Regretfully Declines'}
                  </p>
                  <p className="font-editorial font-medium text-sm text-[#4a0b16] mt-1">
                    Guests: {savedRsvp.guests}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
                    <button
                      type="button"
                      onClick={() => setRsvpOpen(true)}
                      className="font-editorial font-semibold text-xs tracking-[0.2em] uppercase text-[#520d19] underline underline-offset-4 cursor-pointer"
                    >
                      Update Response
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setRsvpOpen((prev) => !prev)}
                  className="px-7 py-3 bg-[#520d19] text-[#f7f2ea] hover:bg-[#3d0811] transition-colors duration-200 font-editorial font-semibold text-xs tracking-[0.24em] uppercase cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#520d19] focus-visible:ring-offset-2"
                >
                  {rsvpOpen ? 'Close RSVP Form' : 'Respond Online'}
                </button>
              )}

              <AnimatePresence>
                {rsvpOpen && (
                  <motion.form
                    onSubmit={handleRsvpSubmit}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.25 }}
                    className="mt-6 w-full px-6 py-6 border border-[#520d19]/35 bg-[#faf6f0]/95 text-left space-y-5"
                  >
                    <div>
                      <label
                        htmlFor="rsvp-guests"
                        className="block font-editorial font-semibold text-xs tracking-[0.2em] uppercase text-[#520d19] mb-2"
                      >
                        Full Names of Attending Guests
                      </label>
                      <input
                        id="rsvp-guests"
                        type="text"
                        maxLength={200}
                        value={guestNames}
                        onChange={(e) => {
                          setGuestNames(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="e.g. Aarav Sharma & Meera Sharma"
                        className="w-full px-3.5 py-2.5 bg-[#f2ece2] border border-[#520d19]/35 text-[#440D16] font-editorial font-medium text-base focus:outline-none focus:border-[#520d19]"
                      />
                    </div>

                    <div>
                      <span className="block font-editorial font-semibold text-xs tracking-[0.2em] uppercase text-[#520d19] mb-2">
                        Attendance
                      </span>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setAttending('yes')}
                          className={`py-2.5 px-3 border font-editorial font-semibold text-xs tracking-[0.16em] uppercase transition-colors cursor-pointer ${
                            attending === 'yes'
                              ? 'bg-[#520d19] text-[#f7f2ea] border-[#520d19]'
                              : 'border-[#520d19]/35 text-[#520d19] hover:border-[#520d19]'
                          }`}
                        >
                          Joyfully Accepts
                        </button>
                        <button
                          type="button"
                          onClick={() => setAttending('no')}
                          className={`py-2.5 px-3 border font-editorial font-semibold text-xs tracking-[0.16em] uppercase transition-colors cursor-pointer ${
                            attending === 'no'
                              ? 'bg-[#520d19] text-[#f7f2ea] border-[#520d19]'
                              : 'border-[#520d19]/35 text-[#520d19] hover:border-[#520d19]'
                          }`}
                        >
                          Regretfully Declines
                        </button>
                      </div>
                    </div>

                    {formError && (
                      <p className="font-editorial font-medium text-sm text-[#8e1b2d]" role="alert">
                        {formError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3 bg-[#520d19] text-[#f7f2ea] hover:bg-[#3d0811] disabled:opacity-60 transition-colors font-editorial font-semibold text-xs tracking-[0.24em] uppercase cursor-pointer"
                    >
                      {isSubmitting ? 'Recording RSVP...' : 'Confirm RSVP'}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>

            </div>
          </motion.div>
        </section>
      </article>
    </main>
  );
};
