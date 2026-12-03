import React, { useState } from 'react';
import { ArrowLeft, Check, ChevronDown, ChevronUp, Plus, Scissors, Trash2 } from 'lucide-react';
import { CrochetPattern } from '../types';

interface CrochetViewProps {
  patterns: CrochetPattern[];
  isAuthor: boolean;
  onBackToDesk: () => void;
  onOpenPublisher: () => void;
  onDeletePattern: (id: string) => void;
}

const DIFFICULTIES = ['All', 'Beginner', 'Intermediate', 'Heirloom'] as const;

export const CrochetView: React.FC<CrochetViewProps> = ({
  patterns,
  isAuthor,
  onBackToDesk,
  onOpenPublisher,
  onDeletePattern,
}) => {
  const [difficultyFilter, setDifficultyFilter] = useState<(typeof DIFFICULTIES)[number]>('All');
  const [expandedId, setExpandedId] = useState<string | null>(patterns[0]?.id ?? null);
  // Track checked off steps per pattern for interactive stitching
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  const visiblePatterns =
    difficultyFilter === 'All'
      ? patterns
      : patterns.filter((p) => p.difficulty === difficultyFilter);

  const toggleStep = (patternId: string, stepIndex: number) => {
    const key = `${patternId}-${stepIndex}`;
    setCompletedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6EFE3] py-8 sm:py-12 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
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
              Crochet Pattern Notebook
            </h1>
            <p className="mt-1.5 text-sm sm:text-[15px] text-[#66503C]">
              Yarn weights, hook gauges, and stitch-by-stitch recipes—check off each round as you craft.
            </p>
          </div>

          {isAuthor && (
            <button
              type="button"
              onClick={onOpenPublisher}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[#4E6945] text-[#FAF4E8] hover:bg-[#3E5537] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Pattern</span>
            </button>
          )}
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 my-6">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#ECE1CE]">
            {DIFFICULTIES.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficultyFilter(level)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  difficultyFilter === level
                    ? 'bg-[#FCF9F2] text-[#231B15] shadow-sm'
                    : 'text-[#6A5440] hover:text-[#231B15]'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
          <span className="text-xs text-[#755E49] tabular-nums">
            {visiblePatterns.length} {visiblePatterns.length === 1 ? 'pattern' : 'patterns'}
          </span>
        </div>

        {/* Pattern Cards */}
        <div className="space-y-6">
          {visiblePatterns.map((pattern) => {
            const isExpanded = expandedId === pattern.id;
            return (
              <article
                key={pattern.id}
                className="rounded-2xl bg-[#FCF9F2] border border-[#E2D4BF] shadow-[0_8px_24px_rgba(68,46,24,0.06)] overflow-hidden"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                  {/* Photo / Fallback Yarn Swatch Visual */}
                  <div className="md:col-span-4 relative min-h-[220px] bg-[#EDE2CF] flex items-center justify-center overflow-hidden">
                    {pattern.imageUrl ? (
                      <img
                        src={pattern.imageUrl}
                        alt={pattern.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="p-8 text-center flex flex-col items-center justify-center h-full w-full bg-gradient-to-br from-[#EFE3CE] to-[#E2D1B3]">
                        <Scissors className="w-8 h-8 text-[#6B543E] mb-3" />
                        <span className="font-serif text-lg font-semibold text-[#3B2C1E]">
                          {pattern.title}
                        </span>
                        <div className="flex items-center gap-2 mt-4">
                          {pattern.paletteColors.map((hex, i) => (
                            <span
                              key={i}
                              className="w-5 h-5 rounded-full border border-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Pattern Summary & Expand Toggle */}
                  <div className="md:col-span-8 p-6 sm:p-7 flex flex-col justify-between">
                    <div>
                      {/* Unboxed Metadata Line */}
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B543E]">
                          <span className="font-semibold text-[#455B3D]">{pattern.difficulty}</span>
                          <span aria-hidden="true">·</span>
                          <span>Hook {pattern.hookSize}</span>
                          <span aria-hidden="true">·</span>
                          <span>{pattern.yarnWeight}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{pattern.estimatedTime}</span>
                        </div>
                        {isAuthor && pattern.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeletePattern(pattern.id)}
                            aria-label={`Delete ${pattern.title}`}
                            className="p-1.5 rounded-md text-[#9E3540] hover:bg-[#F3DFDF] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <h2 className="font-serif text-2xl font-semibold text-[#231B15] mb-3">
                        {pattern.title}
                      </h2>

                      {/* Yarn Palette Swatches */}
                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-xs text-[#78614B]">Yarn palette:</span>
                        <div className="flex items-center gap-1.5">
                          {pattern.paletteColors.map((hex, i) => (
                            <span
                              key={i}
                              title={hex}
                              className="w-4 h-4 rounded-full border border-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Materials Preview */}
                      <p className="text-sm text-[#4F3D2D] line-clamp-2">
                        <span className="font-semibold text-[#2D2218]">Materials: </span>
                        {pattern.materials.join(' / ')}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#EBE0CE] flex items-center justify-between gap-4">
                      <span className="text-xs text-[#7D6650] tabular-nums">
                        {pattern.steps.length} {pattern.steps.length === 1 ? 'step' : 'steps'}
                      </span>

                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : pattern.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#EDE1CE] hover:bg-[#E1D0B5] text-[#2A2017] transition-colors cursor-pointer"
                      >
                        <span>{isExpanded ? 'Hide Instructions' : 'View Stitch Instructions'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Step-by-Step Stitch Instructions */}
                {isExpanded && (
                  <div className="border-t border-[#E6D9C4] bg-[#F8F3E8] p-6 sm:p-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      <div className="lg:col-span-4">
                        <h3 className="font-serif text-lg font-semibold text-[#231B15] mb-3">
                          Materials Needed
                        </h3>
                        <ul className="space-y-2 text-sm text-[#463628]">
                          {pattern.materials.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-[#6F8C65] font-bold">·</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                        {pattern.notes && (
                          <p className="mt-5 pt-4 border-t border-[#E4D7C2] font-serif italic text-sm text-[#614D3B]">
                            Maker’s note: {pattern.notes}
                          </p>
                        )}
                      </div>

                      <div className="lg:col-span-8">
                        <h3 className="font-serif text-lg font-semibold text-[#231B15] mb-3">
                          Step-by-Step Instructions
                        </h3>
                        <ol className="space-y-2.5">
                          {pattern.steps.map((step, sIdx) => {
                            const checked = !!completedSteps[`${pattern.id}-${sIdx}`];
                            return (
                              <li key={sIdx}>
                                <button
                                  type="button"
                                  onClick={() => toggleStep(pattern.id, sIdx)}
                                  className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                                    checked
                                      ? 'bg-[#EAF0E6] border-[#B4C9AA] text-[#4C5C46]'
                                      : 'bg-[#FCF9F2] border-[#E4D7C2] text-[#2A2017] hover:border-[#C7B394]'
                                  }`}
                                >
                                  <span
                                    className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                                      checked
                                        ? 'bg-[#4E6945] border-[#4E6945] text-white'
                                        : 'border-[#B9A489] bg-white'
                                    }`}
                                  >
                                    {checked && <Check className="w-3.5 h-3.5" />}
                                  </span>
                                  <span className={`text-sm leading-relaxed ${checked ? 'line-through opacity-75' : ''}`}>
                                    {step}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ol>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
