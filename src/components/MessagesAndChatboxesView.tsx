import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Crown,
  Lock,
  Mail,
  MessageSquarePlus,
  MessagesSquare,
  Send,
  Trash2,
} from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  Chatbox,
  ChatboxMessage,
  ChatboxThemeColor,
  PrivateMessage,
  PrivateThread,
} from '../types';

interface MessagesAndChatboxesViewProps {
  onBackToDesk: () => void;
  onRequestSignIn: (reason?: string) => void;
}

type ParlorTab = 'private' | 'chatboxes';

const CHATBOX_SWATCHES: Record<ChatboxThemeColor, { bg: string; border: string; badge: string }> = {
  emerald: {
    bg: 'bg-[#E9F1EC]',
    border: 'border-[#B9CFC2]',
    badge: 'bg-[#23473B] text-[#FAF4E8]',
  },
  ochre: {
    bg: 'bg-[#F8EFE0]',
    border: 'border-[#E0C79B]',
    badge: 'bg-[#A67222] text-[#FAF4E8]',
  },
  rose: {
    bg: 'bg-[#F8EAEB]',
    border: 'border-[#DFB8BC]',
    badge: 'bg-[#943440] text-[#FAF4E8]',
  },
  cobalt: {
    bg: 'bg-[#EAEFF7]',
    border: 'border-[#BCC8DF]',
    badge: 'bg-[#2A3F63] text-[#FAF4E8]',
  },
};

function toMillis(ts: unknown): number {
  if (!ts) return 0;
  if (ts instanceof Timestamp) return ts.toMillis();
  if (typeof ts === 'object' && ts !== null && 'seconds' in ts) {
    return Number((ts as { seconds: number }).seconds) * 1000;
  }
  return 0;
}

function formatTime(ts: unknown): string {
  const ms = toMillis(ts);
  if (!ms) return 'Just now';
  return new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export const MessagesAndChatboxesView: React.FC<MessagesAndChatboxesViewProps> = ({
  onBackToDesk,
  onRequestSignIn,
}) => {
  const { user, isAuthor } = useFirebase();
  const [activeTab, setActiveTab] = useState<ParlorTab>('private');

  // --- Private Messaging State ---
  const [threads, setThreads] = useState<PrivateThread[]>([]);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [privateMessages, setPrivateMessages] = useState<PrivateMessage[]>([]);
  const [privateInput, setPrivateInput] = useState('');
  const [sendingPrivate, setSendingPrivate] = useState(false);

  // --- Chatboxes State ---
  const [chatboxes, setChatboxes] = useState<Chatbox[]>([]);
  const [selectedChatboxId, setSelectedChatboxId] = useState<string | null>(null);
  const [chatboxMessages, setChatboxMessages] = useState<ChatboxMessage[]>([]);
  const [chatboxInput, setChatboxInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  // --- Create Chatbox Form State ---
  const [showCreateChatbox, setShowCreateChatbox] = useState(false);
  const [newBoxTitle, setNewBoxTitle] = useState('');
  const [newBoxDesc, setNewBoxDesc] = useState('');
  const [newBoxColor, setNewBoxColor] = useState<ChatboxThemeColor>('emerald');
  const [creatingBox, setCreatingBox] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // 1. Subscribe to Private Threads (Author sees all threads; Visitor sees their own thread)
  useEffect(() => {
    if (!user) {
      setThreads([]);
      setSelectedThreadId(null);
      return;
    }

    if (isAuthor) {
      const q = collection(db, 'privateThreads');
      const unsub = onSnapshot(
        q,
        (snap) => {
          const list: PrivateThread[] = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PrivateThread, 'id'>),
          }));
          list.sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
          setThreads(list);
          if (!selectedThreadId && list.length > 0) {
            setSelectedThreadId(list[0].id);
          }
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'privateThreads')
      );
      return () => unsub();
    } else {
      // Visitor always targets their own deterministic thread doc (uid)
      setSelectedThreadId(user.uid);
      const threadRef = doc(db, 'privateThreads', user.uid);
      const unsub = onSnapshot(
        threadRef,
        (snap) => {
          if (snap.exists()) {
            setThreads([{ id: snap.id, ...(snap.data() as Omit<PrivateThread, 'id'>) }]);
          } else {
            setThreads([]);
          }
        },
        (err) => handleFirestoreError(err, OperationType.GET, `privateThreads/${user.uid}`)
      );
      return () => unsub();
    }
  }, [user?.uid, isAuthor]);

  // 2. Subscribe to messages inside the selected Private Thread
  useEffect(() => {
    if (!user || !selectedThreadId) {
      setPrivateMessages([]);
      return;
    }

    const activeThreadId = isAuthor ? selectedThreadId : user.uid;
    const msgsCollection = collection(db, 'privateThreads', activeThreadId, 'messages');
    const msgsQuery = isAuthor
      ? msgsCollection
      : query(msgsCollection, where('threadVisitorUid', '==', user.uid));

    const unsub = onSnapshot(
      msgsQuery,
      (snap) => {
        const list: PrivateMessage[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PrivateMessage, 'id'>),
        }));
        list.sort((a, b) => toMillis(a.createdAt) - toMillis(b.createdAt));
        setPrivateMessages(list);
      },
      (err) =>
        handleFirestoreError(err, OperationType.LIST, `privateThreads/${activeThreadId}/messages`)
    );

    return () => unsub();
  }, [user?.uid, isAuthor, selectedThreadId]);

  // 3. Subscribe to Public Chatboxes
  useEffect(() => {
    const q = query(collection(db, 'chatboxes'), where('isPublic', '==', true));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: Chatbox[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Chatbox, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
        setChatboxes(list);
        if (!selectedChatboxId && list.length > 0) {
          setSelectedChatboxId(list[0].id);
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'chatboxes')
    );
    return () => unsub();
  }, []);

  // 4. Subscribe to messages inside the selected Chatbox (when signed in)
  useEffect(() => {
    if (!user || !selectedChatboxId) {
      setChatboxMessages([]);
      return;
    }

    const q = query(
      collection(db, 'chatboxes', selectedChatboxId, 'messages'),
      where('isPublic', '==', true)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ChatboxMessage[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ChatboxMessage, 'id'>),
        }));
        list.sort((a, b) => toMillis(a.createdAt) - toMillis(b.createdAt));
        setChatboxMessages(list);
      },
      (err) =>
        handleFirestoreError(err, OperationType.LIST, `chatboxes/${selectedChatboxId}/messages`)
    );
    return () => unsub();
  }, [user?.uid, selectedChatboxId]);

  const activeChatbox = useMemo(
    () => chatboxes.find((b) => b.id === selectedChatboxId) || null,
    [chatboxes, selectedChatboxId]
  );

  const activeThread = useMemo(
    () => threads.find((t) => t.id === selectedThreadId) || null,
    [threads, selectedThreadId]
  );

  const handleSendPrivateMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequestSignIn('Please sign in to send a private letter to the author.');
      return;
    }
    const text = privateInput.trim();
    if (!text) return;
    const targetThreadId = isAuthor ? selectedThreadId : user.uid;
    if (!targetThreadId) return;

    setErrorBanner(null);
    setSendingPrivate(true);
    try {
      const threadRef = doc(db, 'privateThreads', targetThreadId);
      const preview = text.slice(0, 180);
      const senderName = (user.displayName || (isAuthor ? 'Author' : 'Visitor')).slice(0, 80);

      if (!isAuthor) {
        const existingThread = threads.find((t) => t.id === user.uid);
        if (!existingThread) {
          await setDoc(threadRef, {
            visitorUid: user.uid,
            visitorName: senderName,
            visitorPhoto: (user.photoURL || '').slice(0, 500),
            lastMessagePreview: preview,
            lastSenderUid: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(
            threadRef,
            {
              visitorName: senderName,
              visitorPhoto: (user.photoURL || '').slice(0, 500),
              lastMessagePreview: preview,
              lastSenderUid: user.uid,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        }
      } else {
        await setDoc(
          threadRef,
          {
            lastMessagePreview: preview,
            lastSenderUid: user.uid,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }

      await addDoc(collection(db, 'privateThreads', targetThreadId, 'messages'), {
        threadVisitorUid: targetThreadId,
        senderUid: user.uid,
        senderName,
        senderRole: isAuthor ? 'author' : 'visitor',
        text: text.slice(0, 2000),
        createdAt: serverTimestamp(),
      });

      setPrivateInput('');
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      setErrorBanner('Could not send your private message. Please verify you are signed in.');
      handleFirestoreError(err, OperationType.WRITE, `privateThreads/${targetThreadId}/messages`);
    } finally {
      setSendingPrivate(false);
    }
  };

  const handleCreateChatbox = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequestSignIn('Sign in to create a new chatbox.');
      return;
    }
    const title = newBoxTitle.trim();
    if (title.length < 2) {
      setErrorBanner('Please give your chatbox a title of at least 2 characters.');
      return;
    }

    setErrorBanner(null);
    setCreatingBox(true);
    try {
      const creatorName = (user.displayName || (isAuthor ? 'Author' : 'Visitor')).slice(0, 80);
      const docRef = await addDoc(collection(db, 'chatboxes'), {
        title: title.slice(0, 80),
        description: newBoxDesc.trim().slice(0, 240),
        themeColor: newBoxColor,
        creatorUid: user.uid,
        creatorName,
        isPublic: true,
        lastMessagePreview: 'Chatbox opened — say hello!',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewBoxTitle('');
      setNewBoxDesc('');
      setShowCreateChatbox(false);
      setSelectedChatboxId(docRef.id);
    } catch (err) {
      setErrorBanner('Could not create chatbox.');
      handleFirestoreError(err, OperationType.CREATE, 'chatboxes');
    } finally {
      setCreatingBox(false);
    }
  };

  const handleSendChatboxMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequestSignIn('Sign in to chat inside this chatbox.');
      return;
    }
    if (!selectedChatboxId) return;
    const text = chatboxInput.trim();
    if (!text) return;

    setErrorBanner(null);
    setSendingChat(true);
    try {
      const senderName = (user.displayName || (isAuthor ? 'Author' : 'Visitor')).slice(0, 80);
      await addDoc(collection(db, 'chatboxes', selectedChatboxId, 'messages'), {
        chatboxId: selectedChatboxId,
        senderUid: user.uid,
        senderName,
        senderPhoto: (user.photoURL || '').slice(0, 500),
        senderRole: isAuthor ? 'author' : 'visitor',
        text: text.slice(0, 2000),
        isPublic: true,
        createdAt: serverTimestamp(),
      });

      await setDoc(
        doc(db, 'chatboxes', selectedChatboxId),
        {
          lastMessagePreview: `${senderName}: ${text}`.slice(0, 200),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setChatboxInput('');
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      setErrorBanner('Could not send chat message.');
      handleFirestoreError(err, OperationType.WRITE, `chatboxes/${selectedChatboxId}/messages`);
    } finally {
      setSendingChat(false);
    }
  };

  const handleDeleteChatbox = async (boxId: string) => {
    try {
      await deleteDoc(doc(db, 'chatboxes', boxId));
      if (selectedChatboxId === boxId) {
        setSelectedChatboxId(null);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `chatboxes/${boxId}`);
    }
  };

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6EFE3] py-8 sm:py-12 px-4 sm:px-8">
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
              Letters &amp; Community Chatboxes
            </h1>
            <p className="mt-1.5 text-sm sm:text-[15px] text-[#66503C]">
              Write a private letter straight to the author, or create and join cozy topic chatboxes with other visitors.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#ECE1CE] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('private')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'private'
                  ? 'bg-[#FCF9F2] text-[#231B15] shadow-sm'
                  : 'text-[#6A5440] hover:text-[#231B15]'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{isAuthor ? 'Author Inbox' : 'Private Message Author'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('chatboxes')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'chatboxes'
                  ? 'bg-[#FCF9F2] text-[#231B15] shadow-sm'
                  : 'text-[#6A5440] hover:text-[#231B15]'
              }`}
            >
              <MessagesSquare className="w-3.5 h-3.5" />
              <span>Chatboxes ({chatboxes.length})</span>
            </button>
          </div>
        </div>

        {errorBanner && (
          <div className="mt-4 px-4 py-3 rounded-xl bg-[#F9EAEA] border border-[#DFB5B5] text-sm text-[#6E252A]">
            {errorBanner}
          </div>
        )}

        {/* TAB 1: PRIVATE MESSAGING */}
        {activeTab === 'private' && (
          <div className="mt-8">
            {!user ? (
              <div className="rounded-2xl bg-[#FCF8F0] border border-[#E0D2BC] p-10 text-center max-w-xl mx-auto shadow-sm">
                <div className="w-12 h-12 rounded-full bg-[#EFE3CE] text-[#6B533E] flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-5 h-5" />
                </div>
                <h2 className="font-serif text-2xl font-semibold text-[#231B15] mb-2">
                  Send a Private Letter
                </h2>
                <p className="text-sm text-[#65503B] mb-6 leading-relaxed">
                  Sign in with Google so your private conversation with the author stays secure and only visible to you and the author.
                </p>
                <button
                  type="button"
                  onClick={() => onRequestSignIn('Sign in to send a private message to the author.')}
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#23473B] text-[#FAF4E8] hover:bg-[#19352C] transition-colors cursor-pointer"
                >
                  Sign In to Message Author
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Author Inbox Thread List (or Visitor Private Envelope Card) */}
                <div className="lg:col-span-4 rounded-2xl bg-[#FCF8F0] border border-[#E0D2BC] p-4 flex flex-col">
                  <h2 className="font-serif text-lg font-semibold text-[#231B15] px-2 pb-3 border-b border-[#EAE0CE]">
                    {isAuthor ? `Visitor Letters (${threads.length})` : 'Your Private Envelope'}
                  </h2>

                  {isAuthor ? (
                    threads.length === 0 ? (
                      <p className="text-sm text-[#705A45] p-4">
                        No private messages from visitors yet.
                      </p>
                    ) : (
                      <ul className="mt-3 space-y-1.5 overflow-y-auto max-h-[460px]">
                        {threads.map((thread) => (
                          <li key={thread.id}>
                            <button
                              type="button"
                              onClick={() => setSelectedThreadId(thread.id)}
                              className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                                selectedThreadId === thread.id
                                  ? 'bg-[#EFE4D2] border-[#CBB492]'
                                  : 'bg-transparent border-transparent hover:bg-[#F5ECE0]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-serif text-base font-semibold text-[#231B15] truncate">
                                  {thread.visitorName}
                                </span>
                                <span className="text-[11px] text-[#7A634C] shrink-0">
                                  {formatTime(thread.updatedAt)}
                                </span>
                              </div>
                              <p className="text-xs text-[#65503B] truncate mt-1">
                                {thread.lastMessagePreview}
                              </p>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )
                  ) : (
                    <div className="p-4 mt-3 rounded-xl bg-[#F4ECE0] border border-[#E2D4BF] space-y-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#23473B]">
                        <Mail className="w-4 h-4" />
                        <span>Direct to the Author</span>
                      </div>
                      <p className="text-xs text-[#614D3B] leading-relaxed">
                        Messages sent here are private between you ({user.displayName || 'Visitor'}) and the website author.
                      </p>
                    </div>
                  )}
                </div>

                {/* Conversation Thread */}
                <div className="lg:col-span-8 rounded-2xl bg-[#FCF9F2] border border-[#E0D2BC] flex flex-col min-h-[500px] max-h-[600px] overflow-hidden shadow-sm">
                  <div className="px-6 py-4 bg-[#F5ECDC] border-b border-[#E5D7C3] flex items-center justify-between">
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-[#231B15]">
                        {isAuthor
                          ? activeThread
                            ? `Private letter with ${activeThread.visitorName}`
                            : 'Select a visitor thread'
                          : 'Private Letter to the Author'}
                      </h3>
                      <p className="text-xs text-[#6E5742]">
                        Encrypted &amp; restricted to sender and author
                      </p>
                    </div>
                  </div>

                  <div className="flex-1 p-6 overflow-y-auto space-y-4">
                    {isAuthor && !selectedThreadId ? (
                      <p className="text-sm text-[#705A45] text-center my-auto pt-16">
                        Choose a visitor conversation on the left to read and reply.
                      </p>
                    ) : privateMessages.length === 0 ? (
                      <p className="font-serif italic text-base text-[#745E49] text-center pt-16">
                        Begin your private note below—write a thought, question, or kind hello.
                      </p>
                    ) : (
                      privateMessages.map((msg) => {
                        const isMine = msg.senderUid === user.uid;
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                          >
                            <div className="flex items-center gap-2 text-[11px] text-[#7A634C] mb-1 px-1">
                              <span className="font-semibold text-[#3D2E20]">
                                {msg.senderName}
                              </span>
                              {msg.senderRole === 'author' && (
                                <span className="inline-flex items-center gap-1 text-[#A87522] font-semibold">
                                  <Crown className="w-3 h-3" /> Author
                                </span>
                              )}
                              <span>·</span>
                              <span>{formatTime(msg.createdAt)}</span>
                            </div>
                            <div
                              className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                                isMine
                                  ? 'bg-[#23473B] text-[#FAF4E8]'
                                  : 'bg-[#F0E6D5] text-[#261D15] border border-[#E0D0B6]'
                              }`}
                            >
                              {msg.text}
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {(!isAuthor || selectedThreadId) && (
                    <form
                      onSubmit={handleSendPrivateMessage}
                      className="p-4 bg-[#F5ECDC] border-t border-[#E5D7C3] flex items-center gap-3"
                    >
                      <input
                        type="text"
                        maxLength={2000}
                        value={privateInput}
                        onChange={(e) => setPrivateInput(e.target.value)}
                        placeholder="Write a private message..."
                        className="flex-1 px-4 py-2.5 rounded-xl border border-[#D7C6AD] bg-white text-sm text-[#231B15] focus:outline-none focus:ring-2 focus:ring-[#23473B]"
                      />
                      <button
                        type="submit"
                        disabled={sendingPrivate || !privateInput.trim()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#23473B] text-[#FAF4E8] hover:bg-[#19352C] disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        <span>Send</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CUSTOM CHATBOXES */}
        {activeTab === 'chatboxes' && (
          <div className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-[#5E4936]">
                Create a themed chatbox for poetry prompts, craft circles, or film discussions—or join an existing one.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    onRequestSignIn('Sign in to create your own chatbox.');
                    return;
                  }
                  setShowCreateChatbox((v) => !v);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[#23473B] text-[#FAF4E8] hover:bg-[#19352C] transition-colors cursor-pointer"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>{showCreateChatbox ? 'Close Creator' : 'Create Chatbox'}</span>
              </button>
            </div>

            {showCreateChatbox && (
              <form
                onSubmit={handleCreateChatbox}
                className="rounded-2xl bg-[#FCF8F0] border border-[#D8C6A9] p-6 shadow-sm space-y-4"
              >
                <h2 className="font-serif text-xl font-semibold text-[#231B15]">
                  Open a New Community Chatbox
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                      Chatbox Title
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={newBoxTitle}
                      onChange={(e) => setNewBoxTitle(e.target.value)}
                      placeholder="e.g., Sunday Yarn & Tea Circle"
                      className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                      Stationery Color
                    </label>
                    <select
                      value={newBoxColor}
                      onChange={(e) => setNewBoxColor(e.target.value as ChatboxThemeColor)}
                      className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                    >
                      <option value="emerald">Forest Emerald</option>
                      <option value="ochre">Honey Ochre</option>
                      <option value="rose">Dusty Rose</option>
                      <option value="cobalt">Twilight Cobalt</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2C1E] mb-1">
                    Topic Description (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={240}
                    value={newBoxDesc}
                    onChange={(e) => setNewBoxDesc(e.target.value)}
                    placeholder="What is this chatbox about?"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D7C6AD] bg-white text-sm text-[#231B15]"
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateChatbox(false)}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-[#5E4936] hover:bg-[#EFE4D2] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingBox}
                    className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#23473B] text-[#FAF4E8] hover:bg-[#19352C] disabled:opacity-50 cursor-pointer"
                  >
                    {creatingBox ? 'Opening...' : 'Launch Chatbox'}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Chatboxes Directory */}
              <div className="lg:col-span-4 space-y-3">
                {chatboxes.length === 0 ? (
                  <div className="rounded-2xl bg-[#FCF8F0] border border-[#E0D2BC] p-6 text-center">
                    <p className="font-serif text-lg text-[#231B15] mb-1">
                      No chatboxes opened yet
                    </p>
                    <p className="text-xs text-[#6B543E]">
                      Click “Create Chatbox” to start the very first conversation room!
                    </p>
                  </div>
                ) : (
                  chatboxes.map((box) => {
                    const palette = CHATBOX_SWATCHES[box.themeColor] || CHATBOX_SWATCHES.emerald;
                    const isSelected = selectedChatboxId === box.id;
                    const canDelete = user && (isAuthor || box.creatorUid === user.uid);
                    return (
                      <div
                        key={box.id}
                        className={`rounded-2xl border p-4 transition-all ${
                          isSelected
                            ? `${palette.bg} ${palette.border} shadow-sm`
                            : 'bg-[#FCF8F0] border-[#E0D2BC] hover:border-[#C7B293]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedChatboxId(box.id)}
                            className="flex-1 text-left cursor-pointer"
                          >
                            <h3 className="font-serif text-lg font-semibold text-[#231B15]">
                              {box.title}
                            </h3>
                            <p className="text-xs text-[#6B543E] mt-0.5">
                              Created by {box.creatorName}
                            </p>
                            {box.description && (
                              <p className="text-xs text-[#4A3828] mt-2 line-clamp-2">
                                {box.description}
                              </p>
                            )}
                            <p className="text-[11px] text-[#7D6650] mt-2 truncate">
                              {box.lastMessagePreview}
                            </p>
                          </button>

                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDeleteChatbox(box.id)}
                              aria-label={`Delete ${box.title}`}
                              className="p-1.5 rounded-md text-[#9E3540] hover:bg-white/70 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Active Chatbox Conversation */}
              <div className="lg:col-span-8 rounded-2xl bg-[#FCF9F2] border border-[#E0D2BC] flex flex-col min-h-[500px] max-h-[600px] overflow-hidden shadow-sm">
                {activeChatbox ? (
                  <>
                    <div className="px-6 py-4 bg-[#F5ECDC] border-b border-[#E5D7C3] flex items-center justify-between gap-4">
                      <div>
                        <h3 className="font-serif text-xl font-semibold text-[#231B15]">
                          {activeChatbox.title}
                        </h3>
                        <p className="text-xs text-[#6E5742]">
                          {activeChatbox.description || `Hosted by ${activeChatbox.creatorName}`}
                        </p>
                      </div>
                    </div>

                    {!user ? (
                      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                        <p className="font-serif text-xl text-[#231B15] mb-2">
                          Sign in to join “{activeChatbox.title}”
                        </p>
                        <p className="text-sm text-[#65503B] mb-5 max-w-md">
                          Sign in with Google to read messages and chat with everyone in this room.
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            onRequestSignIn(`Sign in to join the "${activeChatbox.title}" chatbox.`)
                          }
                          className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#23473B] text-[#FAF4E8] hover:bg-[#19352C] transition-colors cursor-pointer"
                        >
                          Sign In to Chat
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex-1 p-6 overflow-y-auto space-y-4">
                          {chatboxMessages.length === 0 ? (
                            <p className="font-serif italic text-base text-[#745E49] text-center pt-16">
                              This chatbox is quiet right now—say hello below!
                            </p>
                          ) : (
                            chatboxMessages.map((msg) => {
                              const isMine = msg.senderUid === user.uid;
                              return (
                                <div
                                  key={msg.id}
                                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                                >
                                  <div className="flex items-center gap-2 text-[11px] text-[#7A634C] mb-1 px-1">
                                    <span className="font-semibold text-[#3D2E20]">
                                      {msg.senderName}
                                    </span>
                                    {msg.senderRole === 'author' && (
                                      <span className="inline-flex items-center gap-1 text-[#A87522] font-semibold">
                                        <Crown className="w-3 h-3" /> Author
                                      </span>
                                    )}
                                    <span>·</span>
                                    <span>{formatTime(msg.createdAt)}</span>
                                  </div>
                                  <div
                                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                                      isMine
                                        ? 'bg-[#23473B] text-[#FAF4E8]'
                                        : 'bg-[#F0E6D5] text-[#261D15] border border-[#E0D0B6]'
                                    }`}
                                  >
                                    {msg.text}
                                  </div>
                                </div>
                              );
                            })
                          )}
                          <div ref={messagesEndRef} />
                        </div>

                        <form
                          onSubmit={handleSendChatboxMessage}
                          className="p-4 bg-[#F5ECDC] border-t border-[#E5D7C3] flex items-center gap-3"
                        >
                          <input
                            type="text"
                            maxLength={2000}
                            value={chatboxInput}
                            onChange={(e) => setChatboxInput(e.target.value)}
                            placeholder={`Message #${activeChatbox.title}...`}
                            className="flex-1 px-4 py-2.5 rounded-xl border border-[#D7C6AD] bg-white text-sm text-[#231B15] focus:outline-none focus:ring-2 focus:ring-[#23473B]"
                          />
                          <button
                            type="submit"
                            disabled={sendingChat || !chatboxInput.trim()}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#23473B] text-[#FAF4E8] hover:bg-[#19352C] disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            <Send className="w-4 h-4" />
                            <span>Send</span>
                          </button>
                        </form>
                      </>
                    )}
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center p-8 text-center text-sm text-[#705A45]">
                    Select a chatbox on the left or create a new one to start chatting.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
