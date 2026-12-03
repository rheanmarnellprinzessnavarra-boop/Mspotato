import React, { useEffect, useState } from 'react';
import { Check, Lock, Palette, RotateCcw, X } from 'lucide-react';
import { DEFAULT_SITE_DESIGN, useFirebase } from '../context/FirebaseContext';
import { BookCoverColor, FontScale, SiteDesign, ThemePreset } from '../types';

interface DesignStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequestAuthorLogin: () => void;
}

const THEME_PRESETS: {
  id: ThemePreset;
  name: string;
  desc: string;
  swatches: [string, string, string];
  defaultAccent: string;
}[] = [
  {
    id: 'honey-oak',
    name: 'Honey Oak',
    desc: 'Warm sunlit wood, cream cotton & emerald',
    swatches: ['#B68352', '#F6EFE4', '#23473B'],
    defaultAccent: '#23473B',
  },
  {
    id: 'moonlit-botanical',
    name: 'Moonlit Botanical',
    desc: 'Slate twilight desk, sage paper & deep teal',
    swatches: ['#3A4659', '#EFF3F0', '#2B5B63'],
    defaultAccent: '#2B5B63',
  },
  {
    id: 'rosewater-atelier',
    name: 'Rosewater Atelier',
    desc: 'Warm walnut, blush parchment & burgundy',
    swatches: ['#8A5A52', '#FBF1EF', '#8C2F3E'],
    defaultAccent: '#8C2F3E',
  },
  {
    id: 'seafoam-cottage',
    name: 'Seafoam Cottage',
    desc: 'Driftwood oak, linen mist & coastal olive',
    swatches: ['#8F846E', '#EFF5F2', '#3F6652'],
    defaultAccent: '#3F6652',
  },
];

const BOOK_COVERS: { id: BookCoverColor; label: string; color: string }[] = [
  { id: 'emerald', label: 'Forest Emerald', color: '#20473A' },
  { id: 'burgundy', label: 'Velvet Burgundy', color: '#702430' },
  { id: 'midnight', label: 'Midnight Indigo', color: '#222F4D' },
  { id: 'terracotta', label: 'Warm Terracotta', color: '#8E4229' },
];

const ACCENT_OPTIONS = ['#23473B', '#8C2F3E', '#2B5B63', '#8E5625', '#3F6652', '#263554'];

export const DesignStudioModal: React.FC<DesignStudioModalProps> = ({
  isOpen,
  onClose,
  onRequestAuthorLogin,
}) => {
  const { isAuthor, siteDesign, designSaving, saveSiteDesign } = useFirebase();
  const [draft, setDraft] = useState<SiteDesign>(siteDesign);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraft(siteDesign);
      setSavedBanner(false);
    }
  }, [isOpen, siteDesign]);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthor) return;
    await saveSiteDesign(draft);
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C140E]/65 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Author Website Design Studio"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#FCF8F0] border border-[#DECFAF] shadow-2xl overflow-hidden my-auto">
        <div className="flex items-center justify-between px-6 py-4 bg-[#F3E9D8] border-b border-[#DFD1BC]">
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5 text-[#23473B]" />
            <h2 className="font-serif text-xl font-semibold text-[#231B15]">
              Website Design Studio
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close design studio"
            className="p-2 rounded-lg text-[#5E4936] hover:bg-[#E7D8C0] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!isAuthor ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#EFE3CE] text-[#6B533E] flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-2xl font-semibold text-[#231B15]">
              Author-Only Design Controls
            </h3>
            <p className="text-sm text-[#5E4936] max-w-md mx-auto leading-relaxed">
              Only the website author can edit the desk theme, colors, typography scale, and welcome text. Visitors can still enjoy the live design and send messages.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestAuthorLogin();
              }}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#23473B] text-[#FAF4E8] hover:bg-[#19352C] transition-colors cursor-pointer"
            >
              Sign In as Author
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
            {savedBanner && (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#EAF1E7] border border-[#B5CAAE] text-sm text-[#234022]">
                <Check className="w-4 h-4" />
                <span>Website design updated for all visitors!</span>
              </div>
            )}

            {/* Theme Palette Presets */}
            <div>
              <label className="block text-xs font-semibold text-[#3B2C1E] mb-2.5">
                Desk Atmosphere &amp; Color Palette
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {THEME_PRESETS.map((preset) => {
                  const active = draft.themePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          themePreset: preset.id,
                          accentColor: preset.defaultAccent,
                        }))
                      }
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-white border-[#23473B] ring-2 ring-[#23473B]/20'
                          : 'bg-[#F7F0E4] border-[#DFD1BC] hover:border-[#BFA988]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-serif text-base font-semibold text-[#231B15]">
                          {preset.name}
                        </span>
                        <div className="flex items-center gap-1">
                          {preset.swatches.map((hex, i) => (
                            <span
                              key={i}
                              className="w-3.5 h-3.5 rounded-full border border-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-[#68533E]">{preset.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Book Cover & Accent Color */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-[#3B2C1E] mb-2">
                  Poetry Book Hardcover Color
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {BOOK_COVERS.map((cover) => (
                    <button
                      key={cover.id}
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, bookCoverColor: cover.id }))}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                        draft.bookCoverColor === cover.id
                          ? 'bg-white border-[#231B15] font-semibold'
                          : 'bg-[#F7F0E4] border-[#DFD1BC]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: cover.color }}
                      />
                      <span className="truncate">{cover.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B2C1E] mb-2">
                  Primary Accent Color
                </label>
                <div className="flex flex-wrap items-center gap-2.5">
                  {ACCENT_OPTIONS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, accentColor: hex }))}
                      aria-label={`Select accent ${hex}`}
                      className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer ${
                        draft.accentColor.toLowerCase() === hex.toLowerCase()
                          ? 'border-[#231B15] scale-110'
                          : 'border-white shadow-sm'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <input
                    type="color"
                    value={draft.accentColor}
                    onChange={(e) => setDraft((prev) => ({ ...prev, accentColor: e.target.value }))}
                    aria-label="Custom accent hex color"
                    className="w-8 h-8 rounded-lg border border-[#D7C6AD] cursor-pointer bg-white p-0.5"
                  />
                </div>
              </div>
            </div>

            {/* Typography Scale & Botanicals */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-[#3B2C1E] mb-2">
                  Headline &amp; Reading Scale
                </label>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#ECE1CE]">
                  {(['cozy', 'classic', 'editorial'] as FontScale[]).map((scale) => (
                    <button
                      key={scale}
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, fontScale: scale }))}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                        draft.fontScale === scale
                          ? 'bg-[#FCF9F2] text-[#231B15] shadow-sm'
                          : 'text-[#6A5440]'
                      }`}
                    >
                      {scale}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-end pb-1">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={draft.showBotanicals}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, showBotanicals: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#23473B] rounded"
                  />
                  <span className="text-sm font-medium text-[#2D2218]">
                    Show pressed botanical sprigs on desk
                  </span>
                </label>
              </div>
            </div>

            {/* Desk Text Copy */}
            <div className="space-y-3 pt-3 border-t border-[#E6D9C4]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Site Brand Title
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={draft.siteTitle}
                    onChange={(e) => setDraft((prev) => ({ ...prev, siteTitle: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Desk Kicker Subtitle
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={draft.deskSubtitle}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, deskSubtitle: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                  Desk Welcome Headline
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={draft.deskWelcomeHeading}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, deskWelcomeHeading: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                  Desk Welcome Tagline
                </label>
                <textarea
                  rows={2}
                  maxLength={240}
                  value={draft.deskWelcomeLead}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, deskWelcomeLead: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E6D9C4]">
              <button
                type="button"
                onClick={() => setDraft(DEFAULT_SITE_DESIGN)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#6B533E] hover:bg-[#EFE4D2] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Default Design</span>
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-[#5E4936] hover:bg-[#EFE4D2] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={designSaving}
                  className="px-5 py-2 rounded-lg text-sm font-semibold text-[#FAF4E8] transition-colors disabled:opacity-60 cursor-pointer"
                  style={{ backgroundColor: draft.accentColor }}
                >
                  {designSaving ? 'Saving...' : 'Save Design Live'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
