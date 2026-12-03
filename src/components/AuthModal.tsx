import React, { useState } from 'react';
import { Crown, LogOut, Sparkles, UserCheck, X } from 'lucide-react';
import { AUTHOR_EMAIL } from '../firebase';
import { useFirebase } from '../context/FirebaseContext';

interface AuthModalProps {
  isOpen: boolean;
  promptReason?: string | null;
  onClose: () => void;
  onOpenDesignStudio?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  promptReason,
  onClose,
  onOpenDesignStudio,
}) => {
  const { user, isAuthor, signInWithGoogle, signOutUser } = useFirebase();
  const [loadingRole, setLoadingRole] = useState<'author' | 'visitor' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLogin = async (intendedRole: 'author' | 'visitor') => {
    setErrorMsg(null);
    setLoadingRole(intendedRole);
    try {
      const loggedInUser = await signInWithGoogle();
      if (intendedRole === 'author' && loggedInUser.email !== AUTHOR_EMAIL) {
        setErrorMsg(
          `Signed in as ${loggedInUser.displayName || loggedInUser.email} (Visitor access). Only the site author account can edit the website design and publish entries.`
        );
      } else {
        onClose();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in was cancelled.';
      setErrorMsg(msg);
    } finally {
      setLoadingRole(null);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setErrorMsg(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C140E]/65 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Account Sign In"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#FCF8F0] border border-[#DECFAF] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#F3E9D8] border-b border-[#DFD1BC]">
          <h2 className="font-serif text-xl font-semibold text-[#231B15]">
            {user ? 'Desk Account' : 'Sign In to Sunlit Desk'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="p-2 rounded-lg text-[#5E4936] hover:bg-[#E7D8C0] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {promptReason && !user && (
            <div className="px-4 py-3 rounded-xl bg-[#F5ECD9] border border-[#DEC9A2] text-sm text-[#4A3623]">
              {promptReason}
            </div>
          )}

          {errorMsg && (
            <div className="px-4 py-3 rounded-xl bg-[#F9EAEA] border border-[#DFB5B5] text-xs text-[#6E252A] leading-relaxed">
              {errorMsg}
            </div>
          )}

          {user ? (
            <div className="space-y-5">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-[#F4ECDC] border border-[#E0D2BC]">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User avatar'}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full object-cover border border-[#CBB89A]"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[#23473B] text-[#FAF4E8] flex items-center justify-center font-serif text-lg font-semibold">
                    {(user.displayName || 'G')[0]}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-lg font-semibold text-[#231B15] truncate">
                    {user.displayName || 'Desk Guest'}
                  </p>
                  <p className="text-xs text-[#6B543E] truncate">
                    {isAuthor ? 'Author & Sanctuary Owner' : 'Signed-in Visitor'} · {user.email}
                  </p>
                </div>
              </div>

              {isAuthor && onOpenDesignStudio && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDesignStudio();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#23473B] text-[#FAF4E8] hover:bg-[#19352C] transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Edit Website Design</span>
                </button>
              )}

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E6D9C4]">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-[#8C2F39] hover:bg-[#F6E4E6] transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-[#5E4936] hover:bg-[#EFE4D2] cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Author Login Option */}
              <div className="p-4 rounded-xl bg-[#F4ECE0] border border-[#DCCBB0]">
                <div className="flex items-start gap-3 mb-3">
                  <Crown className="w-5 h-5 text-[#A87522] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-serif text-base font-semibold text-[#231B15]">
                      Author Sign-In
                    </h3>
                    <p className="text-xs text-[#65503B] mt-0.5 leading-relaxed">
                      Sign in with your author Google account to customize the website design, publish new works, and reply to private messages.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={loadingRole !== null}
                  onClick={() => handleLogin('author')}
                  className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold bg-[#23473B] text-[#FAF4E8] hover:bg-[#19352C] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {loadingRole === 'author' ? 'Signing in...' : 'Sign In as Author'}
                </button>
              </div>

              {/* Visitor Login Option */}
              <div className="p-4 rounded-xl bg-[#FAF4E9] border border-[#E4D6C0]">
                <div className="flex items-start gap-3 mb-3">
                  <UserCheck className="w-5 h-5 text-[#45613E] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-serif text-base font-semibold text-[#231B15]">
                      Visitor Sign-In
                    </h3>
                    <p className="text-xs text-[#65503B] mt-0.5 leading-relaxed">
                      Sign in with Google to send a private message directly to the author, or create and join community chatboxes.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={loadingRole !== null}
                  onClick={() => handleLogin('visitor')}
                  className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold bg-white border border-[#CEBD9F] text-[#2B2017] hover:bg-[#F3E9D8] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {loadingRole === 'visitor' ? 'Signing in...' : 'Sign In as Visitor'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
