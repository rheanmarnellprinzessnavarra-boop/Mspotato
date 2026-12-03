import { useState } from 'react';
import { Crown, Feather, LogIn, LogOut, Palette, User as UserIcon } from 'lucide-react';
import { ArtistDesk } from './components/ArtistDesk';
import { AuthModal } from './components/AuthModal';
import { CinemaView } from './components/CinemaView';
import { CrochetView } from './components/CrochetView';
import { DesignStudioModal } from './components/DesignStudioModal';
import { JournalsView } from './components/JournalsView';
import { MessagesAndChatboxesView } from './components/MessagesAndChatboxesView';
import { PoetryBookModal } from './components/PoetryBookModal';
import { PublishModal, PublishTab } from './components/PublishModal';
import { useFirebase } from './context/FirebaseContext';
import { usePortfolioStore } from './hooks/usePortfolioStore';
import { DeskSection } from './types';

export default function App() {
  const { user, isAuthor, siteDesign, signOutUser } = useFirebase();
  const {
    data,
    addPoem,
    deletePoem,
    addJournal,
    deleteJournal,
    addCrochetPattern,
    deleteCrochetPattern,
    addMovie,
    deleteMovie,
    importPortfolioData,
    resetToDefaults,
  } = usePortfolioStore();

  const [section, setSection] = useState<DeskSection>('desk');
  const [bookOpen, setBookOpen] = useState(false);
  const [initialPoemId, setInitialPoemId] = useState<string | null>(null);
  const [publisherOpen, setPublisherOpen] = useState(false);
  const [publisherTab, setPublisherTab] = useState<PublishTab>('poem');
  const [authOpen, setAuthOpen] = useState(false);
  const [authReason, setAuthReason] = useState<string | null>(null);
  const [designOpen, setDesignOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const openPublisherFor = (tab: PublishTab) => {
    if (!isAuthor) {
      setAuthReason('Only the author can publish or edit website entries. Please sign in as the author.');
      setAuthOpen(true);
      return;
    }
    setPublisherTab(tab);
    setPublisherOpen(true);
  };

  const openBookAtPoem = (poemId: string | null = null) => {
    setInitialPoemId(poemId);
    setBookOpen(true);
  };

  const openAuthModal = (reason?: string) => {
    setAuthReason(reason || null);
    setAuthOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6EFE4] text-[#241B14]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-16 bg-[#FAF5EB]/92 backdrop-blur-md border-b border-[#E3D5BE] px-4 sm:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => setSection('desk')}
          className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#231B15] hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          {siteDesign.siteTitle}
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5E4B39]"
        >
          <button
            type="button"
            onClick={() => openBookAtPoem(null)}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#231B15] cursor-pointer"
          >
            Poetry
          </button>
          <button
            type="button"
            onClick={() => setSection('journals')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#231B15] cursor-pointer ${
              section === 'journals' ? 'text-[#23473B] underline underline-offset-4' : ''
            }`}
          >
            Journals
          </button>
          <button
            type="button"
            onClick={() => setSection('crochet')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#231B15] cursor-pointer ${
              section === 'crochet' ? 'text-[#23473B] underline underline-offset-4' : ''
            }`}
          >
            Crochet
          </button>
          <button
            type="button"
            onClick={() => setSection('cinema')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#231B15] cursor-pointer ${
              section === 'cinema' ? 'text-[#23473B] underline underline-offset-4' : ''
            }`}
          >
            Cinema
          </button>
          <button
            type="button"
            onClick={() => setSection('messages')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#231B15] cursor-pointer ${
              section === 'messages' ? 'text-[#23473B] underline underline-offset-4' : ''
            }`}
          >
            Messages
          </button>
        </nav>

        {/* Zone 3: Single Primary Action (Sign In or Account Menu) */}
        <div className="relative flex items-center shrink-0">
          {!user ? (
            <button
              type="button"
              onClick={() => openAuthModal()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-[#FAF4E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{ backgroundColor: siteDesign.accentColor }}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((o) => !o)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-[#EFE4D2] hover:bg-[#E5D4BA] text-[#231B15] border border-[#D4C0A2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isAuthor ? (
                  <Crown className="w-3.5 h-3.5 text-[#A87522]" />
                ) : (
                  <UserIcon className="w-3.5 h-3.5 text-[#45613E]" />
                )}
                <span className="max-w-[130px] truncate">
                  {isAuthor ? 'Author Studio' : user.displayName || 'Visitor'}
                </span>
              </button>

              {accountMenuOpen && (
                <div
                  className="absolute right-0 top-12 w-56 rounded-xl bg-[#FCF8F0] border border-[#DECFAF] shadow-xl py-1.5 z-40"
                  onMouseLeave={() => setAccountMenuOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-[#EAE0CE]">
                    <p className="text-xs font-semibold text-[#231B15] truncate">
                      {user.displayName || 'Desk Guest'}
                    </p>
                    <p className="text-[11px] text-[#6B543E]">
                      {isAuthor ? 'Author Access' : 'Visitor Account'}
                    </p>
                  </div>

                  {isAuthor && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          setDesignOpen(true);
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-medium text-[#231B15] hover:bg-[#F3E9D8] flex items-center gap-2 cursor-pointer"
                      >
                        <Palette className="w-3.5 h-3.5 text-[#23473B]" />
                        <span>Edit Website Design</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          openPublisherFor(
                            section === 'journals'
                              ? 'journal'
                              : section === 'crochet'
                              ? 'crochet'
                              : section === 'cinema'
                              ? 'movie'
                              : 'poem'
                          );
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-medium text-[#231B15] hover:bg-[#F3E9D8] flex items-center gap-2 cursor-pointer"
                      >
                        <Feather className="w-3.5 h-3.5 text-[#23473B]" />
                        <span>Publish New Entry</span>
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      void signOutUser();
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-medium text-[#8C2F39] hover:bg-[#F8EAEB] flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1">
        {section === 'desk' && (
          <ArtistDesk
            counts={{
              poems: data.poems.length,
              journals: data.journals.length,
              crochet: data.crochetPatterns.length,
              movies: data.movies.length,
            }}
            siteDesign={siteDesign}
            isAuthor={isAuthor}
            onOpenPoetryBook={() => openBookAtPoem(null)}
            onNavigateSection={(sec) => setSection(sec)}
            onOpenPublisher={() => openPublisherFor('poem')}
            onOpenDesignStudio={() => setDesignOpen(true)}
            onOpenAuth={openAuthModal}
          />
        )}

        {section === 'journals' && (
          <JournalsView
            journals={data.journals}
            isAuthor={isAuthor}
            onBackToDesk={() => setSection('desk')}
            onOpenPublisher={() => openPublisherFor('journal')}
            onDeleteJournal={deleteJournal}
          />
        )}

        {section === 'crochet' && (
          <CrochetView
            patterns={data.crochetPatterns}
            isAuthor={isAuthor}
            onBackToDesk={() => setSection('desk')}
            onOpenPublisher={() => openPublisherFor('crochet')}
            onDeletePattern={deleteCrochetPattern}
          />
        )}

        {section === 'cinema' && (
          <CinemaView
            movies={data.movies}
            isAuthor={isAuthor}
            onBackToDesk={() => setSection('desk')}
            onOpenPublisher={() => openPublisherFor('movie')}
            onDeleteMovie={deleteMovie}
          />
        )}

        {section === 'messages' && (
          <MessagesAndChatboxesView
            onBackToDesk={() => setSection('desk')}
            onRequestSignIn={openAuthModal}
          />
        )}
      </main>

      {/* Interactive 3D Poetry Book Overlay */}
      <PoetryBookModal
        isOpen={bookOpen}
        poems={data.poems}
        initialPoemId={initialPoemId}
        bookCoverColor={siteDesign.bookCoverColor}
        isAuthor={isAuthor}
        onClose={() => {
          setBookOpen(false);
          setInitialPoemId(null);
        }}
        onWritePoem={() => openPublisherFor('poem')}
        onDeletePoem={deletePoem}
      />

      {/* Author-Only Publisher Modal */}
      <PublishModal
        isOpen={publisherOpen}
        initialTab={publisherTab}
        portfolioData={data}
        onClose={() => setPublisherOpen(false)}
        onAddPoem={addPoem}
        onOpenPoemInBook={(poemId) => openBookAtPoem(poemId)}
        onAddJournal={(entry) => {
          addJournal(entry);
          setSection('journals');
        }}
        onAddCrochet={(pattern) => {
          addCrochetPattern(pattern);
          setSection('crochet');
        }}
        onAddMovie={(movie) => {
          addMovie(movie);
          setSection('cinema');
        }}
        onImportData={importPortfolioData}
        onResetDefaults={resetToDefaults}
      />

      {/* Author-Only Website Design Studio */}
      <DesignStudioModal
        isOpen={designOpen}
        onClose={() => setDesignOpen(false)}
        onRequestAuthorLogin={() =>
          openAuthModal('Sign in with the author account to edit the website design.')
        }
      />

      {/* Author & Visitor Sign-In Modal */}
      <AuthModal
        isOpen={authOpen}
        promptReason={authReason}
        onClose={() => {
          setAuthOpen(false);
          setAuthReason(null);
        }}
        onOpenDesignStudio={() => setDesignOpen(true)}
      />
    </div>
  );
}
