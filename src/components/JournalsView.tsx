import React, { useMemo, useState } from 'react';
import { ArrowLeft, Feather, Trash2 } from 'lucide-react';
import { JournalEntry, WashiColor } from '../types';

interface JournalsViewProps {
  journals: JournalEntry[];
  isAuthor: boolean;
  onBackToDesk: () => void;
  onOpenPublisher: () => void;
  onDeleteJournal: (id: string) => void;
}

const WASHI_STYLES: Record<WashiColor, string> = {
  sage: 'bg-[#8BAE82]/85 text-[#1E331B]',
  ochre: 'bg-[#DFAA42]/85 text-[#3A270B]',
  rose: 'bg-[#D9828B]/85 text-[#3F161B]',
  cobalt: 'bg-[#6F8DB8]/85 text-[#132238]',
  lavender: 'bg-[#A694C2]/85 text-[#261D36]',
};

const MOODS = ['All', 'Serene', 'Inspired', 'Nostalgic', 'Cozy'] as const;

export const JournalsView: React.FC<JournalsViewProps> = ({
  journals,
  isAuthor,
  onBackToDesk,
  onOpenPublisher,
  onDeleteJournal,
}) => {
  const [selectedMood, setSelectedMood] = useState<(typeof MOODS)[number]>('All');

  const filteredJournals = useMemo(() => {
    if (selectedMood === 'All') return journals;
    return journals.filter((entry) => entry.mood === selectedMood);
  }, [journals, selectedMood]);

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F7F0E4] py-8 sm:py-12 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Top Section Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DFD1BC]">
          <div>
            <button
              type="button"
              onClick={onBackToDesk}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B533E] hover:text-[#231B15] transition-colors mb-3 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Desk</span>
            </button>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#231B15]">
              Field Journals &amp; Morning Pages
            </h1>
            <p className="mt-1.5 text-sm sm:text-[15px] text-[#66503C]">
              Loose-leaf stationery notes pinned with washi tape—collecting small observations and studio days.
            </p>
          </div>

          {isAuthor && (
            <button
              type="button"
              onClick={onOpenPublisher}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[#23473B] text-[#FAF4E8] hover:bg-[#19352C] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
            >
              <Feather className="w-4 h-4" />
              <span>Write Journal Entry</span>
            </button>
          )}
        </div>

        {/* Mood Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 my-6">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#ECE1CE]">
            {MOODS.map((mood) => (
              <button
                key={mood}
                type="button"
                onClick={() => setSelectedMood(mood)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedMood === mood
                    ? 'bg-[#FCF9F2] text-[#231B15] shadow-sm'
                    : 'text-[#6A5440] hover:text-[#231B15]'
                }`}
              >
                {mood}
              </button>
            ))}
          </div>
          <span className="text-xs text-[#755E49] tabular-nums">
            Showing {filteredJournals.length} {filteredJournals.length === 1 ? 'page' : 'pages'}
          </span>
        </div>

        {/* Stationery Pages Grid */}
        {filteredJournals.length === 0 ? (
          <div className="lined-stationery rounded-2xl border border-[#DFD1BC] p-12 text-center">
            <p className="font-serif text-xl text-[#3E2F23]">No journal pages match that mood yet.</p>
            <p className="mt-1 text-sm text-[#705A45]">
              Try selecting All moods or pen a new entry from the publisher.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
            {filteredJournals.map((entry, idx) => (
              <article
                key={entry.id}
                className={`relative lined-stationery rounded-xl border border-[#DECFAF] shadow-[0_12px_28px_rgba(68,46,24,0.08)] p-6 sm:p-8 pt-9 transition-transform duration-200 hover:-translate-y-1 ${
                  idx % 2 === 0 ? 'md:-rotate-[0.4deg]' : 'md:rotate-[0.4deg]'
                }`}
              >
                {/* Colorful Washi-Tape Header Strip */}
                <div
                  className={`washi-tape absolute -top-3.5 left-1/2 -translate-x-1/2 w-36 h-7 flex items-center justify-center rounded-[2px] text-[11px] font-semibold tracking-wide ${
                    WASHI_STYLES[entry.washiColor] || WASHI_STYLES.sage
                  }`}
                >
                  {entry.mood}
                </div>

                {/* Unboxed Metadata */}
                <div className="flex items-center justify-between gap-2 text-xs text-[#7A634C] mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-serif italic text-sm text-[#5E4936]">{entry.date}</span>
                    {entry.location && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{entry.location}</span>
                      </>
                    )}
                  </div>
                  {isAuthor && entry.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteJournal(entry.id)}
                      aria-label={`Delete ${entry.title}`}
                      className="p-1.5 rounded-md text-[#9E3540] hover:bg-[#F3DFDF] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <h2 className="font-serif text-2xl font-semibold text-[#231B15] leading-snug mb-4">
                  {entry.title}
                </h2>

                {entry.imageUrl && (
                  <div className="mb-5 rounded-lg overflow-hidden border border-[#DFD1BC] bg-[#EFE4D2]">
                    <img
                      src={entry.imageUrl}
                      alt={entry.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-52 object-cover"
                    />
                  </div>
                )}

                <div className="text-[15px] leading-[1.75] text-[#35291F] whitespace-pre-line">
                  {entry.body}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
