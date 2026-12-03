import React, { useMemo, useState } from 'react';
import { ArrowLeft, Film, Plus, Star, Trash2 } from 'lucide-react';
import { MovieRecommendation } from '../types';

interface CinemaViewProps {
  movies: MovieRecommendation[];
  isAuthor: boolean;
  onBackToDesk: () => void;
  onOpenPublisher: () => void;
  onDeleteMovie: (id: string) => void;
}

export const CinemaView: React.FC<CinemaViewProps> = ({
  movies,
  isAuthor,
  onBackToDesk,
  onOpenPublisher,
  onDeleteMovie,
}) => {
  const genres = useMemo(() => {
    const unique = Array.from(new Set(movies.map((m) => m.genre)));
    return ['All', ...unique];
  }, [movies]);

  const [selectedGenre, setSelectedGenre] = useState<string>('All');

  const visibleMovies =
    selectedGenre === 'All'
      ? movies
      : movies.filter((m) => m.genre === selectedGenre);

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F5EDE1] py-8 sm:py-12 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto">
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
              Matinee Cinema Notes
            </h1>
            <p className="mt-1.5 text-sm sm:text-[15px] text-[#66503C]">
              Cozy films worth curling up with—complete with star ratings, tasting snacks, and personal reflections.
            </p>
          </div>

          {isAuthor && (
            <button
              type="button"
              onClick={onOpenPublisher}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[#232B3E] text-[#FAF4E8] hover:bg-[#191F2E] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Film Recommendation</span>
            </button>
          )}
        </div>

        {/* Genre Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 my-6">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#ECE1CE]">
            {genres.map((genre) => (
              <button
                key={genre}
                type="button"
                onClick={() => setSelectedGenre(genre)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedGenre === genre
                    ? 'bg-[#FCF9F2] text-[#231B15] shadow-sm'
                    : 'text-[#6A5440] hover:text-[#231B15]'
                }`}
              >
                {genre}
              </button>
            ))}
          </div>
          <span className="text-xs text-[#755E49] tabular-nums">
            {visibleMovies.length} {visibleMovies.length === 1 ? 'screening' : 'screenings'}
          </span>
        </div>

        {/* Cinema Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {visibleMovies.map((movie) => (
            <article
              key={movie.id}
              className="rounded-2xl bg-[#FCF9F2] border border-[#E2D4BF] shadow-[0_10px_28px_rgba(68,46,24,0.07)] overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
            >
              <div>
                {/* Poster Art / Typographic Color Block */}
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#232B3E]">
                  {movie.posterUrl ? (
                    <img
                      src={movie.posterUrl}
                      alt={`${movie.title} poster artwork`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className={`w-full h-full bg-gradient-to-br ${movie.accentGradient} p-7 flex flex-col justify-between text-[#FAF3E6]`}
                    >
                      <div className="flex items-center justify-between text-xs opacity-80">
                        <span>{movie.genre}</span>
                        <span className="tabular-nums">{movie.year}</span>
                      </div>
                      <div className="my-auto text-center space-y-3">
                        <Film className="w-9 h-9 mx-auto opacity-85" />
                        <h3 className="font-serif text-2xl font-semibold leading-snug">
                          {movie.title}
                        </h3>
                        <p className="font-serif italic text-sm opacity-90">
                          Directed by {movie.director}
                        </p>
                      </div>
                      <div className="h-px w-16 mx-auto bg-[#FAF3E6]/45" />
                    </div>
                  )}
                </div>

                {/* Card Copy */}
                <div className="p-6">
                  {/* Unboxed Metadata */}
                  <div className="flex items-center justify-between gap-2 text-xs text-[#755E49] mb-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-medium text-[#3B2E22]">{movie.genre}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{movie.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>Dir. {movie.director}</span>
                    </div>
                    {isAuthor && movie.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteMovie(movie.id)}
                        aria-label={`Delete ${movie.title}`}
                        className="p-1.5 rounded-md text-[#9E3540] hover:bg-[#F3DFDF] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <h2 className="font-serif text-xl font-semibold text-[#231B15] mb-2">
                    {movie.title}
                  </h2>

                  {/* Star Rating */}
                  <div className="flex items-center gap-2 mb-3.5">
                    <div className="flex items-center gap-0.5 text-[#D49B38]" aria-label={`Rated ${movie.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            movie.rating >= star
                              ? 'fill-[#D49B38] text-[#D49B38]'
                              : movie.rating >= star - 0.5
                              ? 'fill-[#D49B38]/50 text-[#D49B38]'
                              : 'text-[#D6C7B0]'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-medium text-[#6C5642] tabular-nums">
                      {movie.rating.toFixed(1)} / 5
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[#463628]">
                    {movie.review}
                  </p>
                </div>
              </div>

              {movie.pairingSnack && (
                <div className="px-6 py-3.5 bg-[#F5ECDC] border-t border-[#E7DAC6] text-xs text-[#5E4A37]">
                  <span className="font-semibold">Tea &amp; snack pairing: </span>
                  <span className="font-serif italic">{movie.pairingSnack}</span>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
