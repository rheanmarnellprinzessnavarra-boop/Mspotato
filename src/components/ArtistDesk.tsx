import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookCoverColor, DeskSection, SiteDesign, ThemePreset } from '../types';

interface ArtistDeskProps {
  counts: {
    poems: number;
    journals: number;
    crochet: number;
    movies: number;
  };
  siteDesign: SiteDesign;
  isAuthor: boolean;
  onOpenPoetryBook: () => void;
  onNavigateSection: (section: Exclude<DeskSection, 'desk'>) => void;
  onOpenPublisher: () => void;
  onOpenDesignStudio: () => void;
  onOpenAuth: (reason?: string) => void;
}

const THEME_PALETTES: Record<
  ThemePreset,
  { baseBg: string; vignette: string; headingColor: string; leadColor: string; blotterBg: string }
> = {
  'honey-oak': {
    baseBg: '#B68352',
    vignette:
      'radial-gradient(ellipse 85% 75% at 50% 48%, rgba(252, 238, 212, 0.56) 0%, rgba(188, 134, 82, 0.48) 58%, rgba(102, 62, 32, 0.62) 100%)',
    headingColor: '#23180F',
    leadColor: '#4E3521',
    blotterBg: 'bg-[#F4E9D7]/30 border-[#EFE2CD]/45',
  },
  'moonlit-botanical': {
    baseBg: '#3A4659',
    vignette:
      'radial-gradient(ellipse 85% 75% at 50% 48%, rgba(226, 236, 232, 0.62) 0%, rgba(86, 108, 122, 0.55) 60%, rgba(28, 36, 48, 0.72) 100%)',
    headingColor: '#16202A',
    leadColor: '#2D3C4A',
    blotterBg: 'bg-[#ECF2EE]/45 border-[#DCE8E0]/55',
  },
  'rosewater-atelier': {
    baseBg: '#8A5A52',
    vignette:
      'radial-gradient(ellipse 85% 75% at 50% 48%, rgba(252, 236, 234, 0.64) 0%, rgba(162, 108, 100, 0.52) 58%, rgba(74, 38, 34, 0.68) 100%)',
    headingColor: '#291514',
    leadColor: '#54322F',
    blotterBg: 'bg-[#FBF0EE]/40 border-[#F2DCD8]/55',
  },
  'seafoam-cottage': {
    baseBg: '#7E7A65',
    vignette:
      'radial-gradient(ellipse 85% 75% at 50% 48%, rgba(238, 245, 240, 0.65) 0%, rgba(132, 146, 132, 0.5) 58%, rgba(56, 66, 58, 0.68) 100%)',
    headingColor: '#1B2820',
    leadColor: '#3A4B40',
    blotterBg: 'bg-[#EEF5F0]/40 border-[#DCE8DF]/55',
  },
};

const COVER_STOPS: Record<BookCoverColor, [string, string, string, string]> = {
  emerald: ['#2A5B4B', '#20473A', '#163229', '#17342A'],
  burgundy: ['#8C303E', '#6E222E', '#4F161F', '#591A24'],
  midnight: ['#324269', '#23304F', '#161F36', '#1B253F'],
  terracotta: ['#AE5638', '#8D4127', '#672C19', '#73331E'],
};

export const ArtistDesk: React.FC<ArtistDeskProps> = ({
  counts,
  siteDesign,
  isAuthor,
  onOpenPoetryBook,
  onNavigateSection,
  onOpenPublisher,
  onOpenDesignStudio,
  onOpenAuth,
}) => {
  const [woodLoaded, setWoodLoaded] = useState(true);
  const palette = THEME_PALETTES[siteDesign.themePreset] || THEME_PALETTES['honey-oak'];
  const coverStops = COVER_STOPS[siteDesign.bookCoverColor] || COVER_STOPS.emerald;

  const headingSizeClass =
    siteDesign.fontScale === 'cozy'
      ? 'text-2xl sm:text-3xl lg:text-[36px]'
      : siteDesign.fontScale === 'editorial'
      ? 'text-3xl sm:text-5xl lg:text-[48px]'
      : 'text-3xl sm:text-4xl lg:text-[42px]';

  return (
    <section
      aria-label="Interactive Artist Desk"
      className="relative min-h-[calc(100vh-65px)] w-full overflow-hidden flex flex-col justify-between"
    >
      {/* Sunlit Wooden Desk Surface Backdrop */}
      <div className="absolute inset-0 transition-colors duration-500" style={{ backgroundColor: palette.baseBg }}>
        {woodLoaded && (
          <img
            src="/src/assets/images/desk_wood_backdrop_1796296557138.jpg"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setWoodLoaded(false)}
            className="w-full h-full object-cover opacity-50 mix-blend-multiply"
          />
        )}
        <div className="absolute inset-0" style={{ background: palette.vignette }} />
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-[65%] h-[120%] opacity-35"
          style={{
            background:
              'linear-gradient(125deg, rgba(255, 248, 224, 0.65) 0%, rgba(255, 245, 214, 0.12) 45%, transparent 70%)',
          }}
        />
      </div>

      {/* Tactile Linen Desk Blotter Mat beneath the Workspace */}
      <div
        className={`pointer-events-none absolute inset-x-4 sm:inset-x-10 lg:inset-x-16 top-8 bottom-8 max-w-6xl mx-auto rounded-3xl border backdrop-blur-[2px] shadow-[inset_0_2px_20px_rgba(255,250,240,0.35),0_20px_50px_rgba(62,36,16,0.22)] ${palette.blotterBg}`}
      />

      {/* Optional Pressed Botanical Sprigs on Desk Corners */}
      {siteDesign.showBotanicals && (
        <svg
          viewBox="0 0 180 180"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute top-8 left-8 w-36 h-36 opacity-80 desk-object-shadow"
        >
          <path d="M24 152C52 122 86 84 128 36" stroke="#4D6B4A" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="64" cy="102" rx="18" ry="8" transform="rotate(-38 64 102)" fill="#7A9A6B" stroke="#45613E" strokeWidth="1.2" />
          <ellipse cx="92" cy="84" rx="17" ry="7.5" transform="rotate(14 92 84)" fill="#8CAB7B" stroke="#45613E" strokeWidth="1.2" />
          <ellipse cx="98" cy="54" rx="15" ry="6.5" transform="rotate(-48 98 54)" fill="#7A9A6B" stroke="#45613E" strokeWidth="1.2" />
          <circle cx="132" cy="34" r="9" fill="#F8E29B" stroke="#C5912C" strokeWidth="1.2" />
          <circle cx="132" cy="34" r="4" fill="#D4822A" />
        </svg>
      )}

      {/* Main Content Frame */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 pt-6 pb-8 sm:py-9 flex-1 flex flex-col justify-between">
        {/* Welcome Header */}
        <header className="text-center max-w-xl mx-auto mb-5 lg:mb-2">
          <p className="text-xs sm:text-sm font-medium tracking-wide mb-1" style={{ color: palette.leadColor }}>
            {siteDesign.deskSubtitle}
          </p>
          <h1
            className={`font-serif ${headingSizeClass} font-semibold leading-tight text-balance`}
            style={{ color: palette.headingColor }}
          >
            {siteDesign.deskWelcomeHeading}
          </h1>
          <p className="mt-1.5 text-sm sm:text-[15px]" style={{ color: palette.leadColor }}>
            {siteDesign.deskWelcomeLead}
          </p>
        </header>

        {/* Interactive Desk Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-4 items-center my-auto py-2">
          {/* LEFT COLUMN DESK ITEMS (Journals + Crochet) */}
          <div className="lg:col-span-4 flex flex-col sm:col-span-2 lg:flex-col gap-6 sm:grid sm:grid-cols-2 lg:grid-cols-1 lg:gap-8 items-center justify-center order-2 lg:order-1">
            {/* 1. LEATHER NOTEBOOK -> JOURNALS */}
            <motion.button
              type="button"
              onClick={() => onNavigateSection('journals')}
              whileHover={{ y: -6, rotate: -1.5 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D49B38] rounded-2xl p-2 cursor-pointer"
            >
              <div className="relative w-40 h-32 sm:w-44 sm:h-36 flex items-center justify-center desk-object-shadow group-hover:desk-object-shadow-hover transition-all duration-200">
                <svg viewBox="0 0 210 175" fill="none" className="w-full h-full">
                  <rect x="34" y="24" width="132" height="128" rx="10" fill="#EAE0CE" stroke="#8C6B4B" strokeWidth="1.5" />
                  <rect x="28" y="20" width="130" height="128" rx="9" fill="#9E5633" stroke="#6E351B" strokeWidth="1.8" />
                  <rect x="28" y="20" width="16" height="128" rx="4" fill="#7D3E20" />
                  <rect x="64" y="48" width="66" height="32" rx="4" fill="#F6ECD7" stroke="#C89B49" strokeWidth="1.4" />
                  <line x1="74" y1="60" x2="120" y2="60" stroke="#7D4F2E" strokeWidth="1.8" strokeLinecap="round" />
                  <line x1="80" y1="69" x2="114" y2="69" stroke="#A67A56" strokeWidth="1.4" strokeLinecap="round" />
                  <rect x="136" y="20" width="7" height="128" fill="#3B2316" />
                  <rect x="46" y="12" width="34" height="12" rx="1" transform="rotate(-8 46 12)" fill="#8AB084" fillOpacity="0.9" />
                  <g transform="rotate(28 148 92)">
                    <rect x="138" y="28" width="11" height="96" rx="4" fill="#2A4D43" stroke="#183029" strokeWidth="1.2" />
                    <rect x="138" y="64" width="11" height="7" fill="#D49B38" />
                    <polygon points="138,124 149,124 143.5,144" fill="#E3B557" stroke="#8B631E" strokeWidth="1" />
                  </g>
                </svg>
              </div>
              <div className="mt-1 px-3.5 py-1.5 rounded-xl bg-[#FAF4E8]/92 border border-[#DFCEB3] shadow-sm text-center">
                <span className="block font-serif text-base font-semibold text-[#241B14]">
                  Field Journals
                </span>
                <span className="block text-xs text-[#6B543E] tabular-nums">
                  {counts.journals} {counts.journals === 1 ? 'entry' : 'entries'}
                </span>
              </div>
            </motion.button>

            {/* 2. YARN BASKET -> CROCHET PATTERNS */}
            <motion.button
              type="button"
              onClick={() => onNavigateSection('crochet')}
              whileHover={{ y: -6, rotate: 1.5 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D49B38] rounded-2xl p-2 cursor-pointer"
            >
              <div className="relative w-40 h-32 sm:w-44 sm:h-36 flex items-center justify-center desk-object-shadow group-hover:desk-object-shadow-hover transition-all duration-200">
                <svg viewBox="0 0 210 175" fill="none" className="w-full h-full">
                  <circle cx="80" cy="64" r="28" fill="#D99B30" stroke="#9A6816" strokeWidth="1.5" />
                  <path d="M58 55C72 48 92 52 104 65" stroke="#F1C66E" strokeWidth="1.6" strokeLinecap="round" />
                  <circle cx="128" cy="66" r="27" fill="#6F8C65" stroke="#455B3D" strokeWidth="1.5" />
                  <path d="M108 56C122 50 140 54 150 66" stroke="#9AB58E" strokeWidth="1.6" strokeLinecap="round" />
                  <circle cx="105" cy="82" r="26" fill="#B84B4E" stroke="#7E2B2E" strokeWidth="1.5" />
                  <path
                    d="M44 82H166L152 142C150 148 144 152 138 152H72C66 152 60 148 58 142L44 82Z"
                    fill="#C99963"
                    stroke="#7D542B"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <path d="M48 98H162" stroke="#8C5F33" strokeWidth="1.4" />
                  <path d="M52 115H158" stroke="#8C5F33" strokeWidth="1.4" />
                  <path d="M56 132H154" stroke="#8C5F33" strokeWidth="1.4" />
                  <rect x="38" y="76" width="134" height="12" rx="6" fill="#D8AC78" stroke="#7D542B" strokeWidth="1.6" />
                  <g transform="rotate(-32 146 72)">
                    <rect x="142" y="18" width="7" height="118" rx="3.5" fill="#6D4325" stroke="#472914" strokeWidth="1.2" />
                    <path d="M142 18C142 11 149 11 149 17C149 20 145 21 145 21" stroke="#472914" strokeWidth="1.5" fill="#8C5A37" />
                  </g>
                </svg>
              </div>
              <div className="mt-1 px-3.5 py-1.5 rounded-xl bg-[#FAF4E8]/92 border border-[#DFCEB3] shadow-sm text-center">
                <span className="block font-serif text-base font-semibold text-[#241B14]">
                  Crochet Patterns
                </span>
                <span className="block text-xs text-[#6B543E] tabular-nums">
                  {counts.crochet} {counts.crochet === 1 ? 'pattern' : 'patterns'}
                </span>
              </div>
            </motion.button>
          </div>

          {/* CENTERPIECE: HARDCOVER POETRY ANTHOLOGY BOOK */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center order-1 lg:order-2 py-2">
            <motion.button
              type="button"
              onClick={onOpenPoetryBook}
              whileHover={{ y: -8, scale: 1.03, rotate: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D49B38] rounded-3xl p-4 cursor-pointer"
            >
              <div className="pointer-events-none absolute inset-4 rounded-3xl bg-[#F4C96B]/0 group-hover:bg-[#F4C96B]/25 blur-2xl transition-all duration-300" />

              <div className="relative w-56 h-72 sm:w-64 sm:h-80 flex items-center justify-center desk-object-shadow group-hover:desk-object-shadow-hover transition-all duration-200">
                <svg viewBox="0 0 260 320" fill="none" className="w-full h-full">
                  <rect x="44" y="24" width="188" height="266" rx="10" fill="#EFE4CE" stroke="#B69F7D" strokeWidth="1.6" />
                  <line x1="224" y1="30" x2="224" y2="284" stroke="#D3C0A2" strokeWidth="1" />
                  <path d="M174 282V312L184 303L194 312V282H174Z" fill="#A12A3A" stroke="#6E1723" strokeWidth="1.2" />
                  <rect
                    x="32"
                    y="16"
                    width="192"
                    height="268"
                    rx="10"
                    fill="url(#bookCoverGradDynamic)"
                    stroke="#142C24"
                    strokeWidth="2"
                  />
                  <rect x="32" y="16" width="22" height="268" rx="4" fill={coverStops[3]} />
                  <rect x="32" y="48" width="22" height="5" fill="#D49B38" fillOpacity="0.65" />
                  <rect x="32" y="148" width="22" height="5" fill="#D49B38" fillOpacity="0.65" />
                  <rect x="32" y="244" width="22" height="5" fill="#D49B38" fillOpacity="0.65" />
                  <rect x="62" y="30" width="148" height="240" rx="5" stroke="#E3B85B" strokeWidth="1.6" />
                  <rect x="68" y="36" width="136" height="228" rx="3" stroke="#E3B85B" strokeOpacity="0.5" strokeWidth="1" />
                  <circle cx="136" cy="96" r="28" fill={coverStops[2]} stroke="#E3B85B" strokeWidth="1.2" />
                  <path d="M136 116V76" stroke="#E3B85B" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M136 102C126 98 122 90 125 83C132 85 135 93 136 102Z" fill="#E3B85B" fillOpacity="0.85" />
                  <path d="M136 96C146 92 150 84 147 77C140 79 137 87 136 96Z" fill="#E3B85B" fillOpacity="0.85" />
                  <circle cx="136" cy="74" r="3" fill="#F4D78C" />
                  <text x="136" y="156" textAnchor="middle" fill="#F5DDA2" fontFamily="Fraunces, Georgia, serif" fontSize="19" fontWeight="600">
                    Poetry
                  </text>
                  <text x="136" y="180" textAnchor="middle" fill="#F5DDA2" fontFamily="Fraunces, Georgia, serif" fontSize="17" fontStyle="italic">
                    Anthology
                  </text>
                  <line x1="104" y1="202" x2="168" y2="202" stroke="#E3B85B" strokeOpacity="0.65" strokeWidth="1.2" />
                  <text x="136" y="224" textAnchor="middle" fill="#DFC589" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" letterSpacing="1.6">
                    SMALL SUNBEAMS
                  </text>
                  <defs>
                    <linearGradient id="bookCoverGradDynamic" x1="32" y1="16" x2="224" y2="284" gradientUnits="userSpaceOnUse">
                      <stop stopColor={coverStops[0]} />
                      <stop offset="0.55" stopColor={coverStops[1]} />
                      <stop offset="1" stopColor={coverStops[2]} />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              <div className="mt-2 px-5 py-2.5 rounded-2xl bg-[#FAF4E8]/95 border border-[#D49B38]/60 shadow-md text-center">
                <span className="block font-serif text-lg font-semibold" style={{ color: siteDesign.accentColor }}>
                  Open Poetry Anthology
                </span>
                <span className="block text-xs text-[#6B543E] tabular-nums">
                  {counts.poems} {counts.poems === 1 ? 'poem' : 'poems'} · Click to open book
                </span>
              </div>
            </motion.button>
          </div>

          {/* RIGHT COLUMN DESK ITEMS (Cinema + Messages/Chatboxes + Author Studio) */}
          <div className="lg:col-span-4 flex flex-col sm:col-span-2 lg:flex-col gap-6 sm:grid sm:grid-cols-3 lg:grid-cols-1 lg:gap-5 items-center justify-center order-3">
            {/* 3. VINTAGE CINEMA CLAPPERBOARD -> MOVIE RECOMMENDATIONS */}
            <motion.button
              type="button"
              onClick={() => onNavigateSection('cinema')}
              whileHover={{ y: -6, rotate: 1.5 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D49B38] rounded-2xl p-2 cursor-pointer"
            >
              <div className="relative w-36 h-28 sm:w-40 sm:h-32 flex items-center justify-center desk-object-shadow group-hover:desk-object-shadow-hover transition-all duration-200">
                <svg viewBox="0 0 210 175" fill="none" className="w-full h-full">
                  <rect x="34" y="64" width="128" height="84" rx="7" fill="#232B3E" stroke="#151B28" strokeWidth="1.8" />
                  <g transform="rotate(-11 34 64)">
                    <rect x="34" y="42" width="128" height="20" rx="4" fill="#232B3E" stroke="#151B28" strokeWidth="1.6" />
                    <polygon points="48,42 64,42 54,62 38,62" fill="#F4E7CF" />
                    <polygon points="82,42 98,42 88,62 72,62" fill="#F4E7CF" />
                    <polygon points="116,42 132,42 122,62 106,62" fill="#F4E7CF" />
                  </g>
                  <line x1="46" y1="88" x2="150" y2="88" stroke="#6B7A99" strokeWidth="1.2" />
                  <line x1="46" y1="108" x2="150" y2="108" stroke="#6B7A99" strokeWidth="1.2" />
                  <circle cx="42" cy="64" r="3.5" fill="#D49B38" />
                  <g transform="rotate(14 152 114)">
                    <rect x="116" y="88" width="68" height="40" rx="4" fill="#E37B5B" stroke="#9B4128" strokeWidth="1.5" />
                    <rect x="122" y="94" width="56" height="28" rx="2" stroke="#FCEAD8" strokeWidth="1" strokeDasharray="3 2" />
                    <text x="150" y="112" textAnchor="middle" fill="#FFF8EE" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fontWeight="700" letterSpacing="1">
                      MATINEE
                    </text>
                  </g>
                </svg>
              </div>
              <div className="mt-1 px-3.5 py-1.5 rounded-xl bg-[#FAF4E8]/92 border border-[#DFCEB3] shadow-sm text-center">
                <span className="block font-serif text-base font-semibold text-[#241B14]">
                  Cinema Notes
                </span>
                <span className="block text-xs text-[#6B543E] tabular-nums">
                  {counts.movies} {counts.movies === 1 ? 'film' : 'films'}
                </span>
              </div>
            </motion.button>

            {/* 4. WAX-SEALED LETTER & POSTBOX -> PRIVATE MESSAGES & CHATBOXES */}
            <motion.button
              type="button"
              onClick={() => onNavigateSection('messages')}
              whileHover={{ y: -6, rotate: -1.5 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D49B38] rounded-2xl p-2 cursor-pointer"
            >
              <div className="relative w-36 h-28 sm:w-40 sm:h-32 flex items-center justify-center desk-object-shadow group-hover:desk-object-shadow-hover transition-all duration-200">
                <svg viewBox="0 0 210 175" fill="none" className="w-full h-full">
                  {/* Back Stationery Card */}
                  <rect x="52" y="30" width="124" height="92" rx="8" transform="rotate(6 52 30)" fill="#F9F1E2" stroke="#BDA684" strokeWidth="1.5" />
                  {/* Cream Envelope */}
                  <rect x="28" y="54" width="146" height="94" rx="8" fill="#F2E4CC" stroke="#9B7E5C" strokeWidth="1.7" />
                  <path d="M28 58L101 108L174 58" stroke="#9B7E5C" strokeWidth="1.6" strokeLinejoin="round" />
                  {/* Crimson Wax Seal */}
                  <circle cx="101" cy="105" r="16" fill="#A63442" stroke="#6E1E28" strokeWidth="1.5" />
                  <circle cx="101" cy="105" r="10" stroke="#E2919B" strokeWidth="1" />
                </svg>
              </div>
              <div className="mt-1 px-3.5 py-1.5 rounded-xl bg-[#FAF4E8]/92 border border-[#DFCEB3] shadow-sm text-center">
                <span className="block font-serif text-base font-semibold text-[#241B14]">
                  Letters &amp; Chatboxes
                </span>
                <span className="block text-xs text-[#6B543E]">
                  Message author or chat
                </span>
              </div>
            </motion.button>

            {/* 5. AUTHOR STUDIO (QUILL & PALETTE) -> DESIGN EDITOR OR PUBLISH */}
            <motion.button
              type="button"
              onClick={() => {
                if (isAuthor) {
                  onOpenDesignStudio();
                } else {
                  onOpenAuth('Sign in with the author account to edit website design or publish new works.');
                }
              }}
              whileHover={{ y: -6, rotate: 1.5 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D49B38] rounded-2xl p-2 cursor-pointer"
            >
              <div className="relative w-36 h-28 sm:w-40 sm:h-32 flex items-center justify-center desk-object-shadow group-hover:desk-object-shadow-hover transition-all duration-200">
                <svg viewBox="0 0 210 175" fill="none" className="w-full h-full">
                  <rect x="34" y="108" width="142" height="36" rx="10" fill="#D4A24C" stroke="#8C621D" strokeWidth="1.6" />
                  <rect x="44" y="114" width="122" height="24" rx="6" fill="#E8BE6B" stroke="#9C6F23" strokeWidth="1" />
                  <path
                    d="M72 86C72 78 78 72 86 72H112C120 72 126 78 126 86V118C126 123 122 127 117 127H81C76 127 72 123 72 118V86Z"
                    fill="#264E59"
                    stroke="#173139"
                    strokeWidth="1.8"
                  />
                  <rect x="85" y="62" width="28" height="12" rx="3" fill="#D4A24C" stroke="#855D1C" strokeWidth="1.4" />
                  <path
                    d="M101 66C108 42 128 22 166 16C162 42 146 58 118 66L101 66Z"
                    fill="#F3E5CA"
                    stroke="#8C6B4B"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                  <path d="M98 70C114 52 136 33 163 18" stroke="#A67A4B" strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="144" cy="116" r="14" fill="#A63442" stroke="#6E1E28" strokeWidth="1.4" />
                </svg>
              </div>
              <div className="mt-1 px-3.5 py-1.5 rounded-xl bg-[#FAF4E8]/92 border border-[#D49B38]/60 shadow-sm text-center">
                <span className="block font-serif text-base font-semibold text-[#241B14]">
                  {isAuthor ? 'Edit Design & Publish' : 'Author Studio'}
                </span>
                <span className="block text-xs text-[#6B543E]">
                  {isAuthor ? (
                    <span
                      role="link"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenPublisher();
                      }}
                      className="underline hover:text-[#23473B]"
                    >
                      Customize theme · or publish
                    </span>
                  ) : (
                    'Author sign-in to edit'
                  )}
                </span>
              </div>
            </motion.button>
          </div>
        </div>

        {/* Quiet Desk Footer */}
        <footer className="mt-4 text-center text-xs" style={{ color: palette.leadColor }}>
          <span>
            Visitors can browse, send private messages to the author, and create chatboxes · Only the author may edit design &amp; works.
          </span>
        </footer>
      </div>
    </section>
  );
};
