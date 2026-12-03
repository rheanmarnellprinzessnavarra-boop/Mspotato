import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FastForward,
  Feather,
  RotateCcw,
  X,
} from 'lucide-react';
import { BookCoverColor, PoemEntry } from '../types';
import { BookMotifIllustration } from './BookMotifs';

interface PoetryBookModalProps {
  isOpen: boolean;
  poems: PoemEntry[];
  initialPoemId?: string | null;
  bookCoverColor?: BookCoverColor;
  isAuthor?: boolean;
  onClose: () => void;
  onWritePoem: () => void;
  onDeletePoem?: (id: string) => void;
}

type InkSpeed = 'slow' | 'natural' | 'fast';

const SPEED_MS: Record<InkSpeed, number> = {
  slow: 42,
  natural: 22,
  fast: 9,
};

const COVER_CLASSES: Record<BookCoverColor, { gradient: string; back: string; spine: string }> = {
  emerald: {
    gradient: 'from-[#285244] via-[#1E4035] to-[#142B23] border-[#3E6E5E]',
    back: 'bg-[#1D3C32]',
    spine: 'from-[#0F211B] via-[#1A372D]',
  },
  burgundy: {
    gradient: 'from-[#852D3B] via-[#6B212D] to-[#4A141C] border-[#A14554]',
    back: 'bg-[#5E1C26]',
    spine: 'from-[#360E14] via-[#541821]',
  },
  midnight: {
    gradient: 'from-[#2D3B5E] via-[#212C48] to-[#151C30] border-[#455682]',
    back: 'bg-[#1D2740]',
    spine: 'from-[#0E1424] via-[#1A233A]',
  },
  terracotta: {
    gradient: 'from-[#A55033] via-[#863E25] to-[#5F2917] border-[#BC684A]',
    back: 'bg-[#73341F]',
    spine: 'from-[#421C0E] via-[#662D1A]',
  },
};

export const PoetryBookModal: React.FC<PoetryBookModalProps> = ({
  isOpen,
  poems,
  initialPoemId,
  bookCoverColor = 'emerald',
  isAuthor = false,
  onClose,
  onWritePoem,
  onDeletePoem,
}) => {
  const coverStyle = COVER_CLASSES[bookCoverColor] || COVER_CLASSES.emerald;
  // -1 = Table of Contents, 0..poems.length-1 = Poem Spread
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [coverOpened, setCoverOpened] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [inkSpeed, setInkSpeed] = useState<InkSpeed>('natural');
  const [revealedChars, setRevealedChars] = useState(0);
  const [instantDone, setInstantDone] = useState(false);
  const [pageDirection, setPageDirection] = useState<1 | -1>(1);

  const activePoem = activeIndex >= 0 && activeIndex < poems.length ? poems[activeIndex] : null;
  const totalChars = activePoem ? activePoem.body.length : 0;

  // Trigger 3D cover swing open on mount
  useEffect(() => {
    if (!isOpen) {
      setCoverOpened(false);
      setIsClosing(false);
      return;
    }

    if (initialPoemId) {
      const idx = poems.findIndex((p) => p.id === initialPoemId);
      setActiveIndex(idx >= 0 ? idx : -1);
    } else {
      setActiveIndex(-1);
    }

    const timer = window.setTimeout(() => {
      setCoverOpened(true);
    }, 110);

    return () => window.clearTimeout(timer);
  }, [isOpen, initialPoemId, poems]);

  // Reset ink typing whenever active poem changes
  useEffect(() => {
    if (!isOpen || !activePoem) return;
    setRevealedChars(0);
    setInstantDone(false);
  }, [isOpen, activePoem?.id]);

  // Character-by-character fresh ink reveal
  useEffect(() => {
    if (!isOpen || !activePoem || !coverOpened || instantDone) return;
    if (revealedChars >= totalChars) return;

    const currentChar = activePoem.body[revealedChars];
    const baseDelay = SPEED_MS[inkSpeed];
    const pauseMultiplier =
      currentChar === '\n' ? 4.2 : currentChar === '.' || currentChar === '—' ? 3 : 1;

    const timer = window.setTimeout(() => {
      setRevealedChars((prev) => Math.min(prev + 1, totalChars));
    }, Math.round(baseDelay * pauseMultiplier));

    return () => window.clearTimeout(timer);
  }, [isOpen, activePoem, coverOpened, instantDone, revealedChars, totalChars, inkSpeed]);

  // Keyboard navigation (Escape to close, Left/Right arrows to turn pages)
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseBook();
      } else if (e.key === 'ArrowRight' && activeIndex < poems.length - 1) {
        goToSpread(activeIndex + 1);
      } else if (e.key === 'ArrowLeft' && activeIndex > -1) {
        goToSpread(activeIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, activeIndex, poems.length]);

  const handleCloseBook = () => {
    if (isClosing) return;
    setIsClosing(true);
    setCoverOpened(false);
    window.setTimeout(() => {
      onClose();
    }, 520);
  };

  const goToSpread = (nextIdx: number) => {
    setPageDirection(nextIdx > activeIndex ? 1 : -1);
    setActiveIndex(nextIdx);
  };

  const handleReadInstantly = () => {
    setInstantDone(true);
    setRevealedChars(totalChars);
  };

  const handleReplayInk = () => {
    setInstantDone(false);
    setRevealedChars(0);
  };

  // Pre-split lines with cumulative offsets for smooth character-by-character rendering without layout shift
  const poemLines = useMemo(() => {
    if (!activePoem) return [];
    const rawLines = activePoem.body.split('\n');
    let offset = 0;
    return rawLines.map((line) => {
      const start = offset;
      offset += line.length + 1; // +1 for newline
      return { text: line, start };
    });
  }, [activePoem]);

  if (!isOpen) return null;

  const isInkComplete = instantDone || revealedChars >= totalChars;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1C140E]/75 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Poetry Anthology Book"
    >
      {/* Top Book Action Bar */}
      <div className="w-full max-w-5xl flex items-center justify-between gap-4 mb-3 sm:mb-4 text-[#F8F1E5]">
        <div className="flex items-center gap-3">
          <span className="font-serif text-base sm:text-lg tracking-tight text-[#F6E6C6]">
            Anthology of Small Sunbeams
          </span>
          <span className="hidden sm:inline text-xs text-[#D5C3AA]">
            {activeIndex === -1
              ? 'Table of Contents'
              : `Poem ${activeIndex + 1} of ${poems.length}`}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {activeIndex !== -1 && (
            <button
              type="button"
              onClick={() => goToSpread(-1)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#34251A]/80 hover:bg-[#493425] text-[#F4E7D3] border border-[#6E513A]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Table of Contents
            </button>
          )}
          <button
            type="button"
            onClick={handleCloseBook}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#D49B38] hover:bg-[#DFAA4C] text-[#24180E] shadow-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close Book</span>
          </button>
        </div>
      </div>

      {/* 3D Book Stage */}
      <div className="book-stage w-full max-w-5xl flex items-center justify-center my-auto py-2">
        <div className="relative w-full max-w-[960px]">
          {/* Mobile / Compact Single-Pane View (< md) */}
          <div className="md:hidden paper-grain rounded-xl border-4 border-[#23473B] shadow-2xl overflow-hidden">
            <div className="p-5 sm:p-7 min-h-[460px] flex flex-col justify-between">
              {activeIndex === -1 ? (
                <div>
                  <div className="flex items-center justify-between border-b border-[#D9CBB5] pb-3 mb-4">
                    <div>
                      <p className="text-xs text-[#6B5744]">Collected Verses</p>
                      <h2 className="font-serif text-2xl font-semibold text-[#231B15]">
                        Table of Contents
                      </h2>
                    </div>
                    <BookMotifIllustration motif="botanical" className="w-14 h-14" />
                  </div>
                  <ul className="divide-y divide-[#E7DAC6]">
                    {poems.map((poem, idx) => (
                      <li key={poem.id}>
                        <button
                          type="button"
                          onClick={() => goToSpread(idx)}
                          className="w-full py-3 flex items-baseline justify-between gap-3 text-left hover:text-[#23473B] transition-colors cursor-pointer"
                        >
                          <span className="flex items-baseline gap-2.5">
                            <span className="text-xs text-[#8C745B] tabular-nums">
                              {String(idx + 1).padStart(2, '0')}.
                            </span>
                            <span className="font-serif text-base font-medium text-[#241B14]">
                              {poem.title}
                            </span>
                          </span>
                          <span className="text-xs text-[#7D6650] tabular-nums shrink-0">
                            p. {idx * 2 + 3}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 pt-4 border-t border-[#E5D7C3] flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onWritePoem();
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#23473B] hover:underline cursor-pointer"
                    >
                      <Feather className="w-3.5 h-3.5" />
                      <span>Add a new poem</span>
                    </button>
                  </div>
                </div>
              ) : activePoem ? (
                <div className="flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs text-[#7C654F]">
                        {activePoem.writtenAt} · Page {activeIndex * 2 + 3}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {!isInkComplete ? (
                          <button
                            type="button"
                            onClick={handleReadInstantly}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-[#EFE3CE] text-[#3B2B1D] hover:bg-[#E4D2B5] cursor-pointer"
                          >
                            <FastForward className="w-3 h-3" />
                            <span>Read Instantly</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleReplayInk}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-[#EFE3CE] text-[#3B2B1D] hover:bg-[#E4D2B5] cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Replay Ink</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <h2 className="font-serif text-2xl font-semibold text-[#231B15] mb-1.5">
                      {activePoem.title}
                    </h2>
                    {activePoem.epigraph && (
                      <p className="font-serif italic text-sm text-[#6C5743] mb-5">
                        {activePoem.epigraph}
                      </p>
                    )}

                    <div className="font-serif text-[16px] leading-[1.75] text-[#281E17] whitespace-pre-wrap">
                      {poemLines.map((line, lineIdx) => (
                        <div key={lineIdx} className="min-h-[1.5em]">
                          {line.text.split('').map((char, charIdx) => {
                            const globalIdx = line.start + charIdx;
                            const isVisible = instantDone || globalIdx < revealedChars;
                            const isFresh =
                              !instantDone &&
                              globalIdx >= revealedChars - 3 &&
                              globalIdx < revealedChars;
                            return (
                              <span
                                key={charIdx}
                                className={
                                  isVisible
                                    ? isFresh
                                      ? 'opacity-100 text-[#9B631B] transition-colors duration-200'
                                      : 'opacity-100 transition-opacity duration-200'
                                    : 'opacity-0'
                                }
                              >
                                {char}
                              </span>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E4D6C1] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => goToSpread(activeIndex - 1)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3D2E20] hover:bg-[#EFE4D2] cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>{activeIndex === 0 ? 'Contents' : 'Previous'}</span>
                    </button>
                    {activeIndex < poems.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => goToSpread(activeIndex + 1)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3D2E20] hover:bg-[#EFE4D2] cursor-pointer"
                      >
                        <span>Next Poem</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => goToSpread(-1)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#23473B] hover:bg-[#EFE4D2] cursor-pointer"
                      >
                        <span>Back to Contents</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Desktop 3D Hardcover Two-Page Book (>= md) */}
          <div className="hidden md:block relative mx-auto" style={{ height: '590px' }}>
            {/* Book Wrapper that shifts cleanly so the open spread is centered */}
            <div
              className="book-3d relative w-[480px] h-full mx-auto transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: coverOpened ? 'translateX(240px)' : 'translateX(0px)',
              }}
            >
              {/* Back Cover Base & Right Page Stack */}
              <div className="absolute inset-0 rounded-r-2xl rounded-l-sm bg-[#1D3C32] shadow-[0_32px_60px_rgba(10,6,3,0.55)] p-2.5 pl-0">
                {/* Cream Paper Stack Thickness */}
                <div className="relative w-full h-full rounded-r-xl bg-[#E8DCC7] pr-2 py-1 shadow-inner">
                  {/* Active Right Page */}
                  <div className="relative w-full h-full paper-grain rounded-r-lg shadow-[inset_16px_0_28px_-14px_rgba(68,46,24,0.28)] overflow-hidden">
                    {/* Subtle Spine Shadow */}
                    <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#5E4229]/20 to-transparent" />

                    <AnimatePresence mode="wait" custom={pageDirection}>
                      <motion.div
                        key={`right-${activeIndex}`}
                        custom={pageDirection}
                        initial={{ opacity: 0, rotateY: pageDirection > 0 ? 14 : -14 }}
                        animate={{ opacity: 1, rotateY: 0 }}
                        exit={{ opacity: 0, rotateY: pageDirection > 0 ? -18 : 18 }}
                        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformOrigin: 'left center' }}
                        className="h-full p-9 pl-11 flex flex-col justify-between"
                      >
                        {activeIndex === -1 ? (
                          /* RIGHT PAGE: TABLE OF CONTENTS */
                          <div className="flex flex-col h-full justify-between">
                            <div>
                              <div className="flex items-baseline justify-between border-b border-[#D8C7AE] pb-3 mb-5">
                                <h2 className="font-serif text-2xl font-semibold text-[#231B15]">
                                  Table of Contents
                                </h2>
                                <span className="text-xs text-[#7D6650] tabular-nums">
                                  {poems.length} {poems.length === 1 ? 'Poem' : 'Poems'}
                                </span>
                              </div>

                              <ul className="space-y-1.5 max-h-[370px] overflow-y-auto pr-1">
                                {poems.map((poem, idx) => (
                                  <li key={poem.id}>
                                    <button
                                      type="button"
                                      onClick={() => goToSpread(idx)}
                                      className="group w-full py-2.5 px-2 -mx-2 rounded-lg flex items-baseline gap-2.5 text-left hover:bg-[#EFE3CE]/65 transition-colors cursor-pointer"
                                    >
                                      <span className="text-xs font-medium text-[#8B6F52] tabular-nums w-6 shrink-0">
                                        {String(idx + 1).padStart(2, '0')}.
                                      </span>
                                      <span className="font-serif text-[16px] font-medium text-[#241B14] group-hover:text-[#1D3C32] transition-colors shrink-0">
                                        {poem.title}
                                      </span>
                                      <span className="flex-1 border-b border-dotted border-[#CBB89D] mx-1 translate-y-[-3px]" />
                                      <span className="text-xs text-[#7D6650] tabular-nums shrink-0">
                                        p. {String(idx * 2 + 3).padStart(2, '0')}
                                      </span>
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="pt-4 border-t border-[#E2D4BE] flex items-center justify-between text-xs text-[#78614B]">
                              <span>Click any title to turn the page</span>
                              {isAuthor && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    onWritePoem();
                                  }}
                                  className="inline-flex items-center gap-1.5 font-semibold text-[#23473B] hover:text-[#173128] transition-colors cursor-pointer"
                                >
                                  <Feather className="w-3.5 h-3.5" />
                                  <span>Inscribe New Poem</span>
                                </button>
                              )}
                            </div>
                          </div>
                        ) : activePoem ? (
                          /* RIGHT PAGE: ACTIVE POEM WITH FRESH-INK HANDWRITING REVEAL */
                          <div className="flex flex-col h-full justify-between">
                            <div className="overflow-y-auto pr-2">
                              <div className="flex items-center justify-between gap-2 mb-5">
                                <span className="text-xs text-[#7A624B]">
                                  {activePoem.writtenAt}
                                </span>
                                <span className="text-xs text-[#8C735B] tabular-nums">
                                  Page {String(activeIndex * 2 + 3).padStart(2, '0')}
                                </span>
                              </div>

                              <h2 className="font-serif text-[26px] leading-tight font-semibold text-[#231B15] mb-1.5">
                                {activePoem.title}
                              </h2>

                              {activePoem.epigraph && (
                                <p className="font-serif italic text-[14px] text-[#6B5642] mb-6">
                                  {activePoem.epigraph}
                                </p>
                              )}

                              <div
                                className="font-serif text-[16px] leading-[1.78] text-[#261C15] select-text"
                                aria-live="polite"
                              >
                                {poemLines.map((line, lineIdx) => {
                                  if (line.text.length === 0) {
                                    return <div key={lineIdx} className="h-4" />;
                                  }
                                  return (
                                    <div key={lineIdx} className="min-h-[1.6em]">
                                      {line.text.split('').map((char, charIdx) => {
                                        const globalIdx = line.start + charIdx;
                                        const isVisible = instantDone || globalIdx < revealedChars;
                                        const isFreshTip =
                                          !instantDone &&
                                          globalIdx >= revealedChars - 3 &&
                                          globalIdx < revealedChars;
                                        const isCursor =
                                          !instantDone && globalIdx === revealedChars;

                                        return (
                                          <span
                                            key={charIdx}
                                            className={
                                              isVisible
                                                ? isFreshTip
                                                  ? 'opacity-100 text-[#965C1A] transition-colors duration-300'
                                                  : 'opacity-100 transition-opacity duration-200'
                                                : isCursor
                                                ? 'opacity-0 border-r border-[#965C1A]/60'
                                                : 'opacity-0'
                                            }
                                          >
                                            {char}
                                          </span>
                                        );
                                      })}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Right Page Footer Navigation */}
                            <div className="pt-4 border-t border-[#E2D4BE] flex items-center justify-between">
                              <span className="text-xs font-serif italic text-[#846C55]">
                                {isInkComplete ? 'Finished writing' : 'Writing with fresh ink...'}
                              </span>

                              {activeIndex < poems.length - 1 ? (
                                <button
                                  type="button"
                                  onClick={() => goToSpread(activeIndex + 1)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#23473B] hover:bg-[#EDE0CA] transition-colors cursor-pointer"
                                >
                                  <span>Turn Page</span>
                                  <ChevronRight className="w-4 h-4" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => goToSpread(-1)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#23473B] hover:bg-[#EDE0CA] transition-colors cursor-pointer"
                                >
                                  <span>Back to Contents</span>
                                </button>
                              )}
                            </div>
                          </div>
                        ) : null}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* 3D Swinging Front Cover + Left Interior Page */}
              <div
                className="book-cover-leaf absolute inset-0 transition-transform duration-[780ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: coverOpened ? 'rotateY(-176deg)' : 'rotateY(0deg)',
                  zIndex: coverOpened ? 10 : 30,
                }}
              >
                {/* FRONT COVER EXTERIOR (visible when closed) */}
                <div
                  className={`absolute inset-0 rounded-r-2xl rounded-l-sm bg-gradient-to-br ${coverStyle.gradient} p-6 shadow-2xl flex flex-col justify-between border`}
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  {/* Spine Ridges */}
                  <div className={`absolute inset-y-0 left-0 w-7 bg-gradient-to-r ${coverStyle.spine} to-transparent rounded-l-sm border-r border-[#D49B38]/30`} />
                  {/* Inner Gold Foil Frame */}
                  <div className="relative h-full border border-[#D49B38]/65 rounded-r-xl rounded-l-sm p-8 pl-10 flex flex-col items-center justify-between text-center">
                    <div className="w-full flex items-center justify-between text-[#D49B38]/80 text-xs tracking-widest">
                      <span>FOLIO I</span>
                      <span>MMXXVI</span>
                    </div>

                    <div className="space-y-4">
                      <BookMotifIllustration motif="botanical" className="w-24 h-24 mx-auto opacity-90" />
                      <h2 className="font-serif text-3xl font-semibold text-[#F4DDA8] leading-snug">
                        Anthology of Small Sunbeams
                      </h2>
                      <p className="font-serif italic text-sm text-[#D9C69F]/90">
                        Verses gathered by window light
                      </p>
                    </div>

                    <div className="w-24 h-px bg-[#D49B38]/50" />
                  </div>
                </div>

                {/* INSIDE LEFT PAGE (revealed once cover opens!) */}
                <div
                  className={`book-cover-back absolute inset-0 rounded-l-2xl rounded-r-sm ${coverStyle.back} p-2.5 pr-0 shadow-xl`}
                >
                  <div className="relative w-full h-full rounded-l-xl bg-[#E8DCC7] pl-2 py-1">
                    <div className="relative w-full h-full paper-grain rounded-l-lg shadow-[inset_-16px_0_28px_-14px_rgba(68,46,24,0.26)] overflow-hidden">
                      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#5E4229]/20 to-transparent" />

                      <AnimatePresence mode="wait" custom={pageDirection}>
                        <motion.div
                          key={`left-${activeIndex}`}
                          custom={pageDirection}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.28 }}
                          className="h-full p-9 pr-11 flex flex-col justify-between"
                        >
                          {activeIndex === -1 ? (
                            /* LEFT PAGE: FRONTISPIECE */
                            <div className="flex flex-col items-center justify-between h-full text-center py-4">
                              <span className="text-xs tracking-wide text-[#856D55]">
                                Private Desk Edition
                              </span>

                              <div className="space-y-4 max-w-xs">
                                <BookMotifIllustration
                                  motif="botanical"
                                  className="w-32 h-32 mx-auto"
                                />
                                <h1 className="font-serif text-3xl font-semibold text-[#231B15] leading-tight">
                                  Anthology of Small Sunbeams
                                </h1>
                                <p className="font-serif italic text-sm text-[#6B5642] leading-relaxed">
                                  “To notice the quiet beauty of ordinary mornings is to keep a second pair of lanterns lit.”
                                </p>
                              </div>

                              <div className="flex items-center gap-2 text-xs text-[#7D6650]">
                                <BookOpen className="w-3.5 h-3.5 text-[#23473B]" />
                                <span>Illustrated Manuscript</span>
                              </div>
                            </div>
                          ) : activePoem ? (
                            /* LEFT PAGE: POEM ILLUSTRATION & INK CONTROLS */
                            <div className="flex flex-col justify-between h-full">
                              <div className="flex items-center justify-between text-xs text-[#846C55]">
                                <span className="tabular-nums">
                                  Page {String(activeIndex * 2 + 2).padStart(2, '0')}
                                </span>
                                <span>{activePoem.isCustom ? 'Personal Addition' : 'Collected Verse'}</span>
                              </div>

                              <div className="flex flex-col items-center text-center my-auto space-y-5">
                                <div className="w-40 h-40 rounded-full bg-[#F2E7D3]/80 border border-[#DFCEB3] flex items-center justify-center">
                                  <BookMotifIllustration
                                    motif={activePoem.motif}
                                    className="w-28 h-28"
                                  />
                                </div>

                                <div className="max-w-xs space-y-2">
                                  <p className="font-serif italic text-sm text-[#5B4736]">
                                    Written during {activePoem.writtenAt}
                                  </p>
                                </div>

                                {/* Ink Reveal Controls */}
                                <div className="w-full max-w-xs pt-4 border-t border-[#E4D6C1] space-y-3">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-medium text-[#6B5642]">
                                      Ink Flow
                                    </span>
                                    <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#EDE1CD]">
                                      {(['slow', 'natural', 'fast'] as InkSpeed[]).map((speed) => (
                                        <button
                                          key={speed}
                                          type="button"
                                          onClick={() => setInkSpeed(speed)}
                                          className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                                            inkSpeed === speed
                                              ? 'bg-[#FBF7EE] text-[#231B15] shadow-sm'
                                              : 'text-[#6B5642] hover:text-[#231B15]'
                                          }`}
                                        >
                                          {speed}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  <div className="flex items-center justify-center gap-2">
                                    {!isInkComplete ? (
                                      <button
                                        type="button"
                                        onClick={handleReadInstantly}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#23473B] text-[#FAF5EC] hover:bg-[#1B382E] transition-colors cursor-pointer"
                                      >
                                        <FastForward className="w-3.5 h-3.5" />
                                        <span>Read Instantly</span>
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={handleReplayInk}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#E8DAC2] text-[#2B2017] hover:bg-[#DECBA9] transition-colors cursor-pointer"
                                      >
                                        <RotateCcw className="w-3.5 h-3.5" />
                                        <span>Replay Ink Reveal</span>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="pt-4 border-t border-[#E2D4BE] flex items-center justify-between">
                                <button
                                  type="button"
                                  onClick={() => goToSpread(activeIndex - 1)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#3D2E20] hover:bg-[#EDE0CA] transition-colors cursor-pointer"
                                >
                                  <ChevronLeft className="w-4 h-4" />
                                  <span>{activeIndex === 0 ? 'Contents' : 'Previous Poem'}</span>
                                </button>

                                {isAuthor && activePoem.isCustom && onDeletePoem && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onDeletePoem(activePoem.id);
                                      goToSpread(-1);
                                    }}
                                    className="text-xs text-[#9E3540] hover:underline cursor-pointer"
                                  >
                                    Remove poem
                                  </button>
                                )}
                              </div>
                            </div>
                          ) : null}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>

              {/* Crimson Satin Ribbon Bookmark */}
              {coverOpened && (
                <div
                  className="pointer-events-none absolute -bottom-7 left-[47%] w-5 h-16 bg-gradient-to-b from-[#9E2A3B] to-[#7B1E2B] shadow-md transition-opacity duration-500"
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)',
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
