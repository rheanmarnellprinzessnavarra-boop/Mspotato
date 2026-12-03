import React, { useState } from 'react';
import {
  BookOpen,
  Download,
  Feather,
  Film,
  ImagePlus,
  NotebookPen,
  RotateCcw,
  Scissors,
  Upload,
  X,
} from 'lucide-react';
import {
  CrochetPattern,
  JournalEntry,
  MovieRecommendation,
  PoemEntry,
  PoemMotif,
  PortfolioData,
  WashiColor,
} from '../types';

export type PublishTab = 'poem' | 'journal' | 'crochet' | 'movie' | 'backup';

interface PublishModalProps {
  isOpen: boolean;
  initialTab?: PublishTab;
  portfolioData: PortfolioData;
  onClose: () => void;
  onAddPoem: (poem: Omit<PoemEntry, 'id' | 'isCustom'>) => PoemEntry;
  onOpenPoemInBook: (poemId: string) => void;
  onAddJournal: (entry: Omit<JournalEntry, 'id' | 'isCustom'>) => void;
  onAddCrochet: (pattern: Omit<CrochetPattern, 'id' | 'isCustom'>) => void;
  onAddMovie: (movie: Omit<MovieRecommendation, 'id' | 'isCustom'>) => void;
  onImportData: (data: PortfolioData) => void;
  onResetDefaults: () => void;
}

const POSTER_GRADIENTS = [
  { label: 'Twilight Indigo', value: 'from-[#212D4E] via-[#3B4B75] to-[#D49B38]' },
  { label: 'Citrus Greenhouse', value: 'from-[#5F7B4D] via-[#B78B36] to-[#D66843]' },
  { label: 'Velvet Burgundy', value: 'from-[#6C2F39] via-[#A45D44] to-[#E2B76A]' },
  { label: 'Copper Dusk', value: 'from-[#3F2A22] via-[#8F4D34] to-[#E3A857]' },
];

// Resize uploaded images so they fit comfortably in browser localStorage
async function readResizedImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const PublishModal: React.FC<PublishModalProps> = ({
  isOpen,
  initialTab = 'poem',
  portfolioData,
  onClose,
  onAddPoem,
  onOpenPoemInBook,
  onAddJournal,
  onAddCrochet,
  onAddMovie,
  onImportData,
  onResetDefaults,
}) => {
  const [activeTab, setActiveTab] = useState<PublishTab>(initialTab);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Poem state
  const [poemTitle, setPoemTitle] = useState('');
  const [poemDate, setPoemDate] = useState('December Morning');
  const [poemEpigraph, setPoemEpigraph] = useState('');
  const [poemMotif, setPoemMotif] = useState<PoemMotif>('botanical');
  const [poemBody, setPoemBody] = useState('');

  // Journal state
  const [journalTitle, setJournalTitle] = useState('');
  const [journalDate, setJournalDate] = useState(
    new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  );
  const [journalMood, setJournalMood] = useState<JournalEntry['mood']>('Serene');
  const [journalWashi, setJournalWashi] = useState<WashiColor>('sage');
  const [journalLocation, setJournalLocation] = useState('Sunlit Desk');
  const [journalImage, setJournalImage] = useState<string>('');
  const [journalBody, setJournalBody] = useState('');

  // Crochet state
  const [crochetTitle, setCrochetTitle] = useState('');
  const [crochetYarn, setCrochetYarn] = useState('Worsted Weight Cotton');
  const [crochetHook, setCrochetHook] = useState('4.5 mm');
  const [crochetDifficulty, setCrochetDifficulty] = useState<CrochetPattern['difficulty']>('Beginner');
  const [crochetTime, setCrochetTime] = useState('2 hours');
  const [crochetImage, setCrochetImage] = useState<string>('');
  const [crochetMaterials, setCrochetMaterials] = useState('');
  const [crochetSteps, setCrochetSteps] = useState('');
  const [crochetNotes, setCrochetNotes] = useState('');

  // Movie state
  const [movieTitle, setMovieTitle] = useState('');
  const [movieDirector, setMovieDirector] = useState('');
  const [movieYear, setMovieYear] = useState('2024');
  const [movieGenre, setMovieGenre] = useState('Cozy Indie');
  const [movieRating, setMovieRating] = useState('4.5');
  const [movieGradient, setMovieGradient] = useState(POSTER_GRADIENTS[0].value);
  const [moviePoster, setMoviePoster] = useState<string>('');
  const [movieSnack, setMovieSnack] = useState('');
  const [movieReview, setMovieReview] = useState('');

  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setFeedback(null);
      setConfirmReset(false);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readResizedImage(file);
      setter(dataUrl);
      setFeedback(null);
    } catch {
      setFeedback('Could not load that image file. Please try a JPG or PNG.');
    }
  };

  const handlePublishPoem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!poemTitle.trim() || !poemBody.trim()) {
      setFeedback('Please enter both a poem title and your verses.');
      return;
    }
    const created = onAddPoem({
      title: poemTitle.trim(),
      writtenAt: poemDate.trim() || 'Quiet Afternoon',
      epigraph: poemEpigraph.trim() || undefined,
      motif: poemMotif,
      body: poemBody.trim(),
    });
    setPoemTitle('');
    setPoemEpigraph('');
    setPoemBody('');
    onClose();
    onOpenPoemInBook(created.id);
  };

  const handlePublishJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalTitle.trim() || !journalBody.trim()) {
      setFeedback('Please enter a journal title and entry text.');
      return;
    }
    onAddJournal({
      title: journalTitle.trim(),
      date: journalDate.trim() || 'Today',
      mood: journalMood,
      washiColor: journalWashi,
      location: journalLocation.trim() || undefined,
      imageUrl: journalImage || undefined,
      body: journalBody.trim(),
    });
    setJournalTitle('');
    setJournalImage('');
    setJournalBody('');
    setFeedback('Journal entry pinned to your Field Journals!');
  };

  const handlePublishCrochet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!crochetTitle.trim() || !crochetSteps.trim()) {
      setFeedback('Please enter a pattern name and at least one stitch step.');
      return;
    }
    const materialsList = crochetMaterials
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const stepsList = crochetSteps
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    onAddCrochet({
      title: crochetTitle.trim(),
      yarnWeight: crochetYarn.trim() || 'Worsted Weight',
      hookSize: crochetHook.trim() || '4.5 mm',
      difficulty: crochetDifficulty,
      estimatedTime: crochetTime.trim() || '2 hours',
      paletteColors: ['#2C4735', '#D49B38', '#C05A36', '#EAE0CE'],
      imageUrl: crochetImage || undefined,
      materials: materialsList.length > 0 ? materialsList : ['Favorite yarn skein', 'Matching hook'],
      steps: stepsList,
      notes: crochetNotes.trim() || undefined,
    });
    setCrochetTitle('');
    setCrochetImage('');
    setCrochetMaterials('');
    setCrochetSteps('');
    setCrochetNotes('');
    setFeedback('Pattern added to your Crochet Notebook!');
  };

  const handlePublishMovie = (e: React.FormEvent) => {
    e.preventDefault();
    if (!movieTitle.trim() || !movieReview.trim()) {
      setFeedback('Please enter a film title and your personal review.');
      return;
    }
    onAddMovie({
      title: movieTitle.trim(),
      director: movieDirector.trim() || 'Independent',
      year: Number(movieYear) || 2024,
      genre: movieGenre.trim() || 'Cozy Drama',
      rating: Math.min(5, Math.max(1, Number(movieRating) || 4.5)),
      posterUrl: moviePoster || undefined,
      accentGradient: movieGradient,
      review: movieReview.trim(),
      pairingSnack: movieSnack.trim() || undefined,
    });
    setMovieTitle('');
    setMovieDirector('');
    setMoviePoster('');
    setMovieSnack('');
    setMovieReview('');
    setFeedback('Film added to your Cinema Notes!');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(portfolioData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sunlit-desk-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback('Backup file downloaded to your device.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PortfolioData;
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.poems)) {
          setFeedback('That JSON file does not match the Sunlit Desk backup format.');
          return;
        }
        onImportData(parsed);
        setFeedback('Sanctuary backup restored successfully!');
      } catch {
        setFeedback('Could not parse that JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C140E]/65 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Creator Studio and Publisher"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#FCF8F0] border border-[#DECFAF] shadow-2xl overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#F3E9D8] border-b border-[#DFD1BC]">
          <div className="flex items-center gap-2.5">
            <Feather className="w-5 h-5 text-[#23473B]" />
            <h2 className="font-serif text-xl font-semibold text-[#231B15]">
              Creator Studio &amp; Publisher
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close studio"
            className="p-2 rounded-lg text-[#5E4936] hover:bg-[#E7D8C0] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="px-6 pt-4 pb-2 border-b border-[#EAE0CE] bg-[#FAF4E8]">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'poem', label: 'Poem', icon: BookOpen },
              { id: 'journal', label: 'Journal', icon: NotebookPen },
              { id: 'crochet', label: 'Crochet', icon: Scissors },
              { id: 'movie', label: 'Movie', icon: Film },
              { id: 'backup', label: 'Backup', icon: Download },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id as PublishTab);
                    setFeedback(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#23473B] text-[#FAF4E8] shadow-sm'
                      : 'text-[#624D3A] hover:bg-[#EDE1CE]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[72vh] overflow-y-auto">
          {feedback && (
            <div className="mb-4 px-4 py-2.5 rounded-lg bg-[#EAF1E7] border border-[#B5CAAE] text-sm text-[#234022]">
              {feedback}
            </div>
          )}

          {/* 1. POEM PUBLISHER */}
          {activeTab === 'poem' && (
            <form onSubmit={handlePublishPoem} className="space-y-4">
              <p className="text-xs text-[#6B543E]">
                New poems are automatically added to your Poetry Anthology Table of Contents and open with fresh-ink animation.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Poem Title
                  </label>
                  <input
                    type="text"
                    required
                    value={poemTitle}
                    onChange={(e) => setPoemTitle(e.target.value)}
                    placeholder="e.g., Afternoon Rain on Brass"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15] focus:outline-none focus:ring-2 focus:ring-[#23473B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Season or Date Written
                  </label>
                  <input
                    type="text"
                    value={poemDate}
                    onChange={(e) => setPoemDate(e.target.value)}
                    placeholder="e.g., December Morning"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15] focus:outline-none focus:ring-2 focus:ring-[#23473B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Epigraph or Dedication (Optional)
                  </label>
                  <input
                    type="text"
                    value={poemEpigraph}
                    onChange={(e) => setPoemEpigraph(e.target.value)}
                    placeholder="For quiet tea hours..."
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15] focus:outline-none focus:ring-2 focus:ring-[#23473B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Page Illustration Motif
                  </label>
                  <select
                    value={poemMotif}
                    onChange={(e) => setPoemMotif(e.target.value as PoemMotif)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15] focus:outline-none focus:ring-2 focus:ring-[#23473B]"
                  >
                    <option value="botanical">Pressed Botanical Sprig</option>
                    <option value="coastal">Paper Boat &amp; Tide</option>
                    <option value="celestial">Crescent Moon &amp; Stars</option>
                    <option value="hearth">Skein &amp; Hearth</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                  Poem Verses
                </label>
                <textarea
                  rows={7}
                  required
                  value={poemBody}
                  onChange={(e) => setPoemBody(e.target.value)}
                  placeholder="Write or paste your lines here—line breaks and stanzas are preserved..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7C6AD] bg-white font-serif text-[15px] leading-relaxed text-[#231B15] focus:outline-none focus:ring-2 focus:ring-[#23473B]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-[#5E4936] hover:bg-[#EFE4D2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#23473B] text-[#FAF4E8] hover:bg-[#19352C] transition-colors cursor-pointer"
                >
                  Publish &amp; Open in Book
                </button>
              </div>
            </form>
          )}

          {/* 2. JOURNAL PUBLISHER */}
          {activeTab === 'journal' && (
            <form onSubmit={handlePublishJournal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Entry Title
                  </label>
                  <input
                    type="text"
                    required
                    value={journalTitle}
                    onChange={(e) => setJournalTitle(e.target.value)}
                    placeholder="e.g., Sketching by the Cedar Window"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15] focus:outline-none focus:ring-2 focus:ring-[#23473B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Date
                  </label>
                  <input
                    type="text"
                    value={journalDate}
                    onChange={(e) => setJournalDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15] focus:outline-none focus:ring-2 focus:ring-[#23473B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Mood
                  </label>
                  <select
                    value={journalMood}
                    onChange={(e) => setJournalMood(e.target.value as JournalEntry['mood'])}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  >
                    <option value="Serene">Serene</option>
                    <option value="Inspired">Inspired</option>
                    <option value="Nostalgic">Nostalgic</option>
                    <option value="Cozy">Cozy</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Washi Tape Color
                  </label>
                  <select
                    value={journalWashi}
                    onChange={(e) => setJournalWashi(e.target.value as WashiColor)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  >
                    <option value="sage">Pressed Sage</option>
                    <option value="ochre">Honey Ochre</option>
                    <option value="rose">Dusty Rose</option>
                    <option value="cobalt">Twilight Cobalt</option>
                    <option value="lavender">Dried Lavender</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={journalLocation}
                    onChange={(e) => setJournalLocation(e.target.value)}
                    placeholder="Window Nook"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                  Attach Sketch or Photo (Optional)
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-xs font-medium text-[#3B2C1E] hover:bg-[#F5ECE0] cursor-pointer">
                    <ImagePlus className="w-4 h-4" />
                    <span>{journalImage ? 'Change Image' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, setJournalImage)}
                      className="hidden"
                    />
                  </label>
                  {journalImage && (
                    <button
                      type="button"
                      onClick={() => setJournalImage('')}
                      className="text-xs text-[#9E3540] hover:underline cursor-pointer"
                    >
                      Remove image
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                  Journal Reflections
                </label>
                <textarea
                  rows={5}
                  required
                  value={journalBody}
                  onChange={(e) => setJournalBody(e.target.value)}
                  placeholder="Write your diary note..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7C6AD] bg-white text-sm leading-relaxed text-[#231B15] focus:outline-none focus:ring-2 focus:ring-[#23473B]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-[#5E4936] hover:bg-[#EFE4D2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#23473B] text-[#FAF4E8] hover:bg-[#19352C] transition-colors cursor-pointer"
                >
                  Pin Journal Page
                </button>
              </div>
            </form>
          )}

          {/* 3. CROCHET PATTERN PUBLISHER */}
          {activeTab === 'crochet' && (
            <form onSubmit={handlePublishCrochet} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Pattern Name
                  </label>
                  <input
                    type="text"
                    required
                    value={crochetTitle}
                    onChange={(e) => setCrochetTitle(e.target.value)}
                    placeholder="e.g., Lavender Market Tote"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Yarn Weight
                  </label>
                  <input
                    type="text"
                    value={crochetYarn}
                    onChange={(e) => setCrochetYarn(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Hook Size
                  </label>
                  <input
                    type="text"
                    value={crochetHook}
                    onChange={(e) => setCrochetHook(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Difficulty
                  </label>
                  <select
                    value={crochetDifficulty}
                    onChange={(e) =>
                      setCrochetDifficulty(e.target.value as CrochetPattern['difficulty'])
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Heirloom">Heirloom</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Estimated Time
                  </label>
                  <input
                    type="text"
                    value={crochetTime}
                    onChange={(e) => setCrochetTime(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                  Pattern Photo (Optional)
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-xs font-medium text-[#3B2C1E] hover:bg-[#F5ECE0] cursor-pointer">
                    <ImagePlus className="w-4 h-4" />
                    <span>{crochetImage ? 'Change Photo' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, setCrochetImage)}
                      className="hidden"
                    />
                  </label>
                  {crochetImage && (
                    <button
                      type="button"
                      onClick={() => setCrochetImage('')}
                      className="text-xs text-[#9E3540] hover:underline cursor-pointer"
                    >
                      Remove photo
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                  Materials (one per line)
                </label>
                <textarea
                  rows={2}
                  value={crochetMaterials}
                  onChange={(e) => setCrochetMaterials(e.target.value)}
                  placeholder="2 skeins cotton yarn&#10;Tapestry needle"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                  Stitch Steps / Rounds (one step per line)
                </label>
                <textarea
                  rows={4}
                  required
                  value={crochetSteps}
                  onChange={(e) => setCrochetSteps(e.target.value)}
                  placeholder="Round 1: Magic ring, 6 sc.&#10;Round 2: 2 sc in each st around (12)."
                  className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                  Maker’s Note (Optional)
                </label>
                <input
                  type="text"
                  value={crochetNotes}
                  onChange={(e) => setCrochetNotes(e.target.value)}
                  placeholder="Block gently before assembly..."
                  className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-[#5E4936] hover:bg-[#EFE4D2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#4E6945] text-[#FAF4E8] hover:bg-[#3E5537] transition-colors cursor-pointer"
                >
                  Save Crochet Pattern
                </button>
              </div>
            </form>
          )}

          {/* 4. MOVIE PUBLISHER */}
          {activeTab === 'movie' && (
            <form onSubmit={handlePublishMovie} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Film Title
                  </label>
                  <input
                    type="text"
                    required
                    value={movieTitle}
                    onChange={(e) => setMovieTitle(e.target.value)}
                    placeholder="e.g., The Autumn Post Office"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Director
                  </label>
                  <input
                    type="text"
                    value={movieDirector}
                    onChange={(e) => setMovieDirector(e.target.value)}
                    placeholder="Director name"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Release Year
                  </label>
                  <input
                    type="number"
                    value={movieYear}
                    onChange={(e) => setMovieYear(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Genre
                  </label>
                  <input
                    type="text"
                    value={movieGenre}
                    onChange={(e) => setMovieGenre(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Rating (1–5)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    max="5"
                    value={movieRating}
                    onChange={(e) => setMovieRating(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Poster Color Palette
                  </label>
                  <select
                    value={movieGradient}
                    onChange={(e) => setMovieGradient(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  >
                    {POSTER_GRADIENTS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Tea &amp; Snack Pairing (Optional)
                  </label>
                  <input
                    type="text"
                    value={movieSnack}
                    onChange={(e) => setMovieSnack(e.target.value)}
                    placeholder="Cinnamon toast & chamomile"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                  Custom Poster Art (Optional)
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-xs font-medium text-[#3B2C1E] hover:bg-[#F5ECE0] cursor-pointer">
                    <ImagePlus className="w-4 h-4" />
                    <span>{moviePoster ? 'Change Poster' : 'Upload Poster'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, setMoviePoster)}
                      className="hidden"
                    />
                  </label>
                  {moviePoster && (
                    <button
                      type="button"
                      onClick={() => setMoviePoster('')}
                      className="text-xs text-[#9E3540] hover:underline cursor-pointer"
                    >
                      Use color card
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                  Personal Review Blurb
                </label>
                <textarea
                  rows={4}
                  required
                  value={movieReview}
                  onChange={(e) => setMovieReview(e.target.value)}
                  placeholder="Why does this film belong on your cozy watchlist?"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7C6AD] bg-white text-sm leading-relaxed text-[#231B15]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-[#5E4936] hover:bg-[#EFE4D2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#232B3E] text-[#FAF4E8] hover:bg-[#191F2E] transition-colors cursor-pointer"
                >
                  Add Cinema Note
                </button>
              </div>
            </form>
          )}

          {/* 5. BACKUP & RESTORE TAB */}
          {activeTab === 'backup' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-[#F4ECDC] border border-[#E0D2BC]">
                <h3 className="font-serif text-lg font-semibold text-[#231B15] mb-1">
                  Export Sanctuary Archive
                </h3>
                <p className="text-sm text-[#614D3B] mb-3">
                  Download a complete JSON backup of all your poems, journal pages, crochet patterns, and movie notes.
                </p>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[#23473B] text-[#FAF4E8] hover:bg-[#19352C] transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Backup JSON</span>
                </button>
              </div>

              <div className="p-4 rounded-xl bg-[#F4ECDC] border border-[#E0D2BC]">
                <h3 className="font-serif text-lg font-semibold text-[#231B15] mb-1">
                  Restore from JSON Backup
                </h3>
                <p className="text-sm text-[#614D3B] mb-3">
                  Import a previously exported Sunlit Desk JSON file to restore your collection on any browser.
                </p>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-white border border-[#CEBD9F] text-[#2B2017] hover:bg-[#FAF4E8] transition-colors cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Choose JSON File</span>
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportJson}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="p-4 rounded-xl bg-[#F9EFEF] border border-[#E4C7C7]">
                <h3 className="font-serif text-base font-semibold text-[#5E2228] mb-1">
                  Reset to Starter Desk
                </h3>
                <p className="text-xs text-[#734146] mb-3">
                  Restores only the original sample poems, journals, patterns, and films.
                </p>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-[#C98F94] text-[#7E2B33] hover:bg-[#F3DFDF] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Sanctuary Data</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onResetDefaults();
                        setConfirmReset(false);
                        setFeedback('Desk restored to original sample entries.');
                      }}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#9E3540] text-white hover:bg-[#822832] cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#5E4936] hover:bg-[#EDE0CE] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
