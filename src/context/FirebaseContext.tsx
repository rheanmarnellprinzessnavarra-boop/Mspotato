import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  AUTHOR_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import { SiteDesign } from '../types';

export const DEFAULT_SITE_DESIGN: SiteDesign = {
  siteTitle: 'Sunlit Desk',
  deskSubtitle: 'Creative Sanctuary & Portfolio',
  deskWelcomeHeading: 'Welcome to the Sunlit Desk',
  deskWelcomeLead:
    'Choose an object on the table to read verses, browse sketches, stitch patterns, or leave a letter.',
  themePreset: 'honey-oak',
  bookCoverColor: 'emerald',
  accentColor: '#23473B',
  showBotanicals: true,
  fontScale: 'classic',
};

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAuthor: boolean;
  siteDesign: SiteDesign;
  designSaving: boolean;
  signInWithGoogle: () => Promise<User>;
  signOutUser: () => Promise<void>;
  saveSiteDesign: (next: SiteDesign) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [siteDesign, setSiteDesign] = useState<SiteDesign>(DEFAULT_SITE_DESIGN);
  const [designSaving, setDesignSaving] = useState(false);

  // Listen to Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser) {
        // Check optional admins/{uid} doc
        try {
          const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
          setIsAdminDoc(adminSnap.exists());
        } catch {
          setIsAdminDoc(false);
        }

        // Upsert public-safe visitor profile (no PII)
        if (nextUser.emailVerified) {
          const userRef = doc(db, 'users', nextUser.uid);
          try {
            const existingSnap = await getDoc(userRef);
            const displayName = (nextUser.displayName || 'Desk Guest').slice(0, 80);
            const photoURL = (nextUser.photoURL || '').slice(0, 500);
            if (!existingSnap.exists()) {
              await setDoc(userRef, {
                uid: nextUser.uid,
                displayName,
                photoURL,
                role: 'visitor',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            } else {
              await setDoc(
                userRef,
                {
                  displayName,
                  photoURL,
                  updatedAt: serverTimestamp(),
                },
                { merge: true }
              );
            }
          } catch {
            // Non-blocking profile sync
          }
        }
      } else {
        setIsAdminDoc(false);
      }
    });

    return () => unsub();
  }, []);

  // Subscribe to public siteConfig/design so every visitor sees the author's design
  useEffect(() => {
    const designRef = doc(db, 'siteConfig', 'design');
    const unsub = onSnapshot(
      designRef,
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setSiteDesign({
            siteTitle: typeof d.siteTitle === 'string' ? d.siteTitle : DEFAULT_SITE_DESIGN.siteTitle,
            deskSubtitle:
              typeof d.deskSubtitle === 'string' ? d.deskSubtitle : DEFAULT_SITE_DESIGN.deskSubtitle,
            deskWelcomeHeading:
              typeof d.deskWelcomeHeading === 'string'
                ? d.deskWelcomeHeading
                : DEFAULT_SITE_DESIGN.deskWelcomeHeading,
            deskWelcomeLead:
              typeof d.deskWelcomeLead === 'string'
                ? d.deskWelcomeLead
                : DEFAULT_SITE_DESIGN.deskWelcomeLead,
            themePreset: d.themePreset || DEFAULT_SITE_DESIGN.themePreset,
            bookCoverColor: d.bookCoverColor || DEFAULT_SITE_DESIGN.bookCoverColor,
            accentColor:
              typeof d.accentColor === 'string' ? d.accentColor : DEFAULT_SITE_DESIGN.accentColor,
            showBotanicals:
              typeof d.showBotanicals === 'boolean'
                ? d.showBotanicals
                : DEFAULT_SITE_DESIGN.showBotanicals,
            fontScale: d.fontScale || DEFAULT_SITE_DESIGN.fontScale,
          });
        }
      },
      (error) => {
        console.warn('Could not read siteConfig/design:', error.message);
      }
    );
    return () => unsub();
  }, []);

  const isAuthor = useMemo(() => {
    if (!user || !user.emailVerified) return false;
    return user.email === AUTHOR_EMAIL || isAdminDoc;
  }, [user, isAdminDoc]);

  const signInWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  };

  const signOutUser = async () => {
    await signOut(auth);
  };

  const saveSiteDesign = async (next: SiteDesign) => {
    if (!isAuthor) {
      throw new Error('Only the author can edit the website design.');
    }
    setDesignSaving(true);
    try {
      const payload = {
        siteTitle: next.siteTitle.trim().slice(0, 60) || DEFAULT_SITE_DESIGN.siteTitle,
        deskSubtitle: next.deskSubtitle.trim().slice(0, 80) || DEFAULT_SITE_DESIGN.deskSubtitle,
        deskWelcomeHeading:
          next.deskWelcomeHeading.trim().slice(0, 100) || DEFAULT_SITE_DESIGN.deskWelcomeHeading,
        deskWelcomeLead:
          next.deskWelcomeLead.trim().slice(0, 240) || DEFAULT_SITE_DESIGN.deskWelcomeLead,
        themePreset: next.themePreset,
        bookCoverColor: next.bookCoverColor,
        accentColor: /^#[0-9a-fA-F]{6}$/.test(next.accentColor)
          ? next.accentColor
          : DEFAULT_SITE_DESIGN.accentColor,
        showBotanicals: Boolean(next.showBotanicals),
        fontScale: next.fontScale,
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'siteConfig', 'design'), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteConfig/design');
    } finally {
      setDesignSaving(false);
    }
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isAuthor,
        siteDesign,
        designSaving,
        signInWithGoogle,
        signOutUser,
        saveSiteDesign,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebase() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) throw new Error('useFirebase must be used inside FirebaseProvider');
  return ctx;
}
