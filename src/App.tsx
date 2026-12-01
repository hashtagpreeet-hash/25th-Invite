/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { EnvelopeCover } from './components/EnvelopeCover';
import { InvitationSheet } from './components/InvitationSheet';
import { ScrollProgressRail, ChapterLink } from './components/ScrollProgressRail';

const CHAPTERS: ChapterLink[] = [
  { id: 'invitation', number: '01', label: 'Invitation' },
  { id: 'couple', number: '02', label: 'The Couple' },
  { id: 'date', number: '03', label: 'Date & Venue' },
  { id: 'rsvp', number: '04', label: 'RSVP' },
];

export default function App() {
  const [isOpened, setIsOpened] = useState(false);
  const [activeChapter, setActiveChapter] = useState<string>('invitation');

  // Lock page scrolling while sealed envelope is closed so the sheet sits seamlessly at top underneath
  useEffect(() => {
    if (!isOpened) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpened]);

  useEffect(() => {
    if (!isOpened) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveChapter(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.05 }
    );

    CHAPTERS.forEach((chapter) => {
      const el = document.getElementById(chapter.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isOpened]);

  const handleOpen = () => {
    setIsOpened(true);
  };

  const handleReseal = () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setIsOpened(false);
  };

  return (
    <div className="min-h-screen bg-[#28080d]">
      {!isOpened && <EnvelopeCover onOpened={handleOpen} />}

      {isOpened && (
        <ScrollProgressRail
          chapters={CHAPTERS}
          activeChapter={activeChapter}
          onReseal={handleReseal}
        />
      )}

      {/* Mounted from the beginning beneath the envelope so the reveal is completely seamless */}
      <InvitationSheet />
    </div>
  );
}
