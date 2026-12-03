import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { INITIAL_PORTFOLIO_DATA } from '../data/initialContent';
import { useFirebase } from '../context/FirebaseContext';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  CrochetPattern,
  JournalEntry,
  MovieRecommendation,
  PoemEntry,
  PortfolioData,
} from '../types';

const STORAGE_KEY = 'sunlit_desk_sanctuary_v1';

function loadLocalFallback(): PortfolioData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PORTFOLIO_DATA;
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return {
      poems: Array.isArray(parsed.poems) && parsed.poems.length > 0 ? parsed.poems : INITIAL_PORTFOLIO_DATA.poems,
      journals: Array.isArray(parsed.journals) ? parsed.journals : INITIAL_PORTFOLIO_DATA.journals,
      crochetPatterns: Array.isArray(parsed.crochetPatterns)
        ? parsed.crochetPatterns
        : INITIAL_PORTFOLIO_DATA.crochetPatterns,
      movies: Array.isArray(parsed.movies) ? parsed.movies : INITIAL_PORTFOLIO_DATA.movies,
    };
  } catch {
    return INITIAL_PORTFOLIO_DATA;
  }
}

export function usePortfolioStore() {
  const { user, isAuthor } = useFirebase();
  const [localFallback, setLocalFallback] = useState<PortfolioData>(loadLocalFallback);
  const [cloudPoems, setCloudPoems] = useState<PoemEntry[]>([]);
  const [cloudJournals, setCloudJournals] = useState<JournalEntry[]>([]);
  const [cloudCrochet, setCloudCrochet] = useState<CrochetPattern[]>([]);
  const [cloudMovies, setCloudMovies] = useState<MovieRecommendation[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(localFallback));
    } catch {
      // Ignore storage quota errors
    }
  }, [localFallback]);

  // Subscribe to public portfolio collections in Firestore
  useEffect(() => {
    const unsubPoems = onSnapshot(
      collection(db, 'poems'),
      (snap) => {
        setCloudPoems(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PoemEntry, 'id'>), isCustom: true }))
        );
      },
      (err) => console.warn('Poems listener:', err.message)
    );

    const unsubJournals = onSnapshot(
      collection(db, 'journals'),
      (snap) => {
        setCloudJournals(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<JournalEntry, 'id'>),
            isCustom: true,
          }))
        );
      },
      (err) => console.warn('Journals listener:', err.message)
    );

    const unsubCrochet = onSnapshot(
      collection(db, 'crochetPatterns'),
      (snap) => {
        setCloudCrochet(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CrochetPattern, 'id'>),
            isCustom: true,
          }))
        );
      },
      (err) => console.warn('Crochet listener:', err.message)
    );

    const unsubMovies = onSnapshot(
      collection(db, 'movies'),
      (snap) => {
        setCloudMovies(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<MovieRecommendation, 'id'>),
            isCustom: true,
          }))
        );
      },
      (err) => console.warn('Movies listener:', err.message)
    );

    return () => {
      unsubPoems();
      unsubJournals();
      unsubCrochet();
      unsubMovies();
    };
  }, []);

  const data: PortfolioData = useMemo(() => {
    const mergeById = <T extends { id: string }>(base: T[], cloud: T[]) => {
      const cloudIds = new Set(cloud.map((c) => c.id));
      return [...cloud, ...base.filter((b) => !cloudIds.has(b.id))];
    };
    return {
      poems: mergeById(INITIAL_PORTFOLIO_DATA.poems, cloudPoems),
      journals: mergeById(INITIAL_PORTFOLIO_DATA.journals, cloudJournals),
      crochetPatterns: mergeById(INITIAL_PORTFOLIO_DATA.crochetPatterns, cloudCrochet),
      movies: mergeById(INITIAL_PORTFOLIO_DATA.movies, cloudMovies),
    };
  }, [cloudPoems, cloudJournals, cloudCrochet, cloudMovies]);

  const addPoem = useCallback(
    (poem: Omit<PoemEntry, 'id' | 'isCustom'>) => {
      const id = `poem-${Date.now()}`;
      const newPoem: PoemEntry = {
        ...poem,
        id,
        isCustom: true,
      };
      if (isAuthor && user) {
        const payload: Record<string, unknown> = {
          title: poem.title.slice(0, 120),
          writtenAt: poem.writtenAt.slice(0, 80),
          motif: poem.motif,
          body: poem.body.slice(0, 8000),
          authorUid: user.uid,
          createdAt: serverTimestamp(),
        };
        if (poem.epigraph) {
          payload.epigraph = poem.epigraph.slice(0, 240);
        }
        void setDoc(doc(db, 'poems', id), payload).catch((err) =>
          handleFirestoreError(err, OperationType.CREATE, `poems/${id}`)
        );
      } else {
        setLocalFallback((prev) => ({ ...prev, poems: [...prev.poems, newPoem] }));
      }
      return newPoem;
    },
    [isAuthor, user]
  );

  const deletePoem = useCallback(
    (id: string) => {
      if (isAuthor) {
        void deleteDoc(doc(db, 'poems', id)).catch((err) =>
          handleFirestoreError(err, OperationType.DELETE, `poems/${id}`)
        );
      }
      setLocalFallback((prev) => ({ ...prev, poems: prev.poems.filter((p) => p.id !== id) }));
    },
    [isAuthor]
  );

  const addJournal = useCallback(
    (entry: Omit<JournalEntry, 'id' | 'isCustom'>) => {
      const id = `journal-${Date.now()}`;
      const newEntry: JournalEntry = { ...entry, id, isCustom: true };
      if (isAuthor && user) {
        const payload: Record<string, unknown> = {
          title: entry.title.slice(0, 120),
          date: entry.date.slice(0, 60),
          mood: entry.mood,
          washiColor: entry.washiColor,
          body: entry.body.slice(0, 10000),
          authorUid: user.uid,
          createdAt: serverTimestamp(),
        };
        if (entry.location) payload.location = entry.location.slice(0, 80);
        if (entry.imageUrl) payload.imageUrl = entry.imageUrl.slice(0, 450000);
        void setDoc(doc(db, 'journals', id), payload).catch((err) =>
          handleFirestoreError(err, OperationType.CREATE, `journals/${id}`)
        );
      } else {
        setLocalFallback((prev) => ({ ...prev, journals: [newEntry, ...prev.journals] }));
      }
      return newEntry;
    },
    [isAuthor, user]
  );

  const deleteJournal = useCallback(
    (id: string) => {
      if (isAuthor) {
        void deleteDoc(doc(db, 'journals', id)).catch((err) =>
          handleFirestoreError(err, OperationType.DELETE, `journals/${id}`)
        );
      }
      setLocalFallback((prev) => ({ ...prev, journals: prev.journals.filter((j) => j.id !== id) }));
    },
    [isAuthor]
  );

  const addCrochetPattern = useCallback(
    (pattern: Omit<CrochetPattern, 'id' | 'isCustom'>) => {
      const id = `crochet-${Date.now()}`;
      const newPattern: CrochetPattern = { ...pattern, id, isCustom: true };
      if (isAuthor && user) {
        const payload: Record<string, unknown> = {
          title: pattern.title.slice(0, 120),
          yarnWeight: pattern.yarnWeight.slice(0, 80),
          hookSize: pattern.hookSize.slice(0, 40),
          difficulty: pattern.difficulty,
          estimatedTime: pattern.estimatedTime.slice(0, 40),
          paletteColors: pattern.paletteColors.slice(0, 8),
          materials: pattern.materials.slice(0, 30),
          steps: pattern.steps.slice(0, 60),
          authorUid: user.uid,
          createdAt: serverTimestamp(),
        };
        if (pattern.imageUrl) payload.imageUrl = pattern.imageUrl.slice(0, 450000);
        if (pattern.notes) payload.notes = pattern.notes.slice(0, 500);
        void setDoc(doc(db, 'crochetPatterns', id), payload).catch((err) =>
          handleFirestoreError(err, OperationType.CREATE, `crochetPatterns/${id}`)
        );
      } else {
        setLocalFallback((prev) => ({
          ...prev,
          crochetPatterns: [newPattern, ...prev.crochetPatterns],
        }));
      }
      return newPattern;
    },
    [isAuthor, user]
  );

  const deleteCrochetPattern = useCallback(
    (id: string) => {
      if (isAuthor) {
        void deleteDoc(doc(db, 'crochetPatterns', id)).catch((err) =>
          handleFirestoreError(err, OperationType.DELETE, `crochetPatterns/${id}`)
        );
      }
      setLocalFallback((prev) => ({
        ...prev,
        crochetPatterns: prev.crochetPatterns.filter((c) => c.id !== id),
      }));
    },
    [isAuthor]
  );

  const addMovie = useCallback(
    (movie: Omit<MovieRecommendation, 'id' | 'isCustom'>) => {
      const id = `movie-${Date.now()}`;
      const newMovie: MovieRecommendation = { ...movie, id, isCustom: true };
      if (isAuthor && user) {
        const payload: Record<string, unknown> = {
          title: movie.title.slice(0, 120),
          director: movie.director.slice(0, 80),
          year: movie.year,
          genre: movie.genre.slice(0, 60),
          rating: movie.rating,
          accentGradient: movie.accentGradient.slice(0, 120),
          review: movie.review.slice(0, 4000),
          authorUid: user.uid,
          createdAt: serverTimestamp(),
        };
        if (movie.posterUrl) payload.posterUrl = movie.posterUrl.slice(0, 450000);
        if (movie.pairingSnack) payload.pairingSnack = movie.pairingSnack.slice(0, 120);
        void setDoc(doc(db, 'movies', id), payload).catch((err) =>
          handleFirestoreError(err, OperationType.CREATE, `movies/${id}`)
        );
      } else {
        setLocalFallback((prev) => ({ ...prev, movies: [newMovie, ...prev.movies] }));
      }
      return newMovie;
    },
    [isAuthor, user]
  );

  const deleteMovie = useCallback(
    (id: string) => {
      if (isAuthor) {
        void deleteDoc(doc(db, 'movies', id)).catch((err) =>
          handleFirestoreError(err, OperationType.DELETE, `movies/${id}`)
        );
      }
      setLocalFallback((prev) => ({ ...prev, movies: prev.movies.filter((m) => m.id !== id) }));
    },
    [isAuthor]
  );

  const importPortfolioData = useCallback((imported: PortfolioData) => {
    setLocalFallback({
      poems: Array.isArray(imported.poems) ? imported.poems : INITIAL_PORTFOLIO_DATA.poems,
      journals: Array.isArray(imported.journals) ? imported.journals : INITIAL_PORTFOLIO_DATA.journals,
      crochetPatterns: Array.isArray(imported.crochetPatterns)
        ? imported.crochetPatterns
        : INITIAL_PORTFOLIO_DATA.crochetPatterns,
      movies: Array.isArray(imported.movies) ? imported.movies : INITIAL_PORTFOLIO_DATA.movies,
    });
  }, []);

  const resetToDefaults = useCallback(() => {
    setLocalFallback(INITIAL_PORTFOLIO_DATA);
  }, []);

  return {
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
  };
}
