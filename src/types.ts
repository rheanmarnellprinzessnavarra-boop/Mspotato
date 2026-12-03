export type DeskSection = 'desk' | 'journals' | 'crochet' | 'cinema' | 'messages';

export type WashiColor = 'sage' | 'ochre' | 'rose' | 'cobalt' | 'lavender';

export type PoemMotif = 'botanical' | 'celestial' | 'coastal' | 'hearth';

export type ThemePreset =
  | 'honey-oak'
  | 'moonlit-botanical'
  | 'rosewater-atelier'
  | 'seafoam-cottage';

export type BookCoverColor = 'emerald' | 'burgundy' | 'midnight' | 'terracotta';

export type FontScale = 'cozy' | 'classic' | 'editorial';

export interface SiteDesign {
  siteTitle: string;
  deskSubtitle: string;
  deskWelcomeHeading: string;
  deskWelcomeLead: string;
  themePreset: ThemePreset;
  bookCoverColor: BookCoverColor;
  accentColor: string;
  showBotanicals: boolean;
  fontScale: FontScale;
}

export interface PoemEntry {
  id: string;
  title: string;
  writtenAt: string;
  epigraph?: string;
  motif: PoemMotif;
  body: string;
  isCustom?: boolean;
  authorUid?: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  date: string;
  mood: 'Serene' | 'Inspired' | 'Nostalgic' | 'Cozy';
  washiColor: WashiColor;
  location?: string;
  imageUrl?: string;
  body: string;
  isCustom?: boolean;
  authorUid?: string;
}

export interface CrochetPattern {
  id: string;
  title: string;
  yarnWeight: string;
  hookSize: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Heirloom';
  estimatedTime: string;
  paletteColors: string[];
  imageUrl?: string;
  materials: string[];
  steps: string[];
  notes?: string;
  isCustom?: boolean;
  authorUid?: string;
}

export interface MovieRecommendation {
  id: string;
  title: string;
  director: string;
  year: number;
  genre: string;
  rating: number;
  posterUrl?: string;
  accentGradient: string;
  review: string;
  pairingSnack?: string;
  isCustom?: boolean;
  authorUid?: string;
}

export interface PortfolioData {
  poems: PoemEntry[];
  journals: JournalEntry[];
  crochetPatterns: CrochetPattern[];
  movies: MovieRecommendation[];
}

export interface PrivateThread {
  id: string;
  visitorUid: string;
  visitorName: string;
  visitorPhoto?: string;
  lastMessagePreview: string;
  lastSenderUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PrivateMessage {
  id: string;
  threadVisitorUid: string;
  senderUid: string;
  senderName: string;
  senderRole: 'author' | 'visitor';
  text: string;
  createdAt?: unknown;
}

export type ChatboxThemeColor = 'emerald' | 'ochre' | 'rose' | 'cobalt';

export interface Chatbox {
  id: string;
  title: string;
  description: string;
  themeColor: ChatboxThemeColor;
  creatorUid: string;
  creatorName: string;
  isPublic: boolean;
  lastMessagePreview: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatboxMessage {
  id: string;
  chatboxId: string;
  senderUid: string;
  senderName: string;
  senderPhoto?: string;
  senderRole: 'author' | 'visitor';
  text: string;
  isPublic: boolean;
  createdAt?: unknown;
}
