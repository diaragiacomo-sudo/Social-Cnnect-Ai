export type UserPlan = 'FREE' | 'PRO' | 'ELITE';
export type PageType = 'PAGE' | 'GROUP';
export type Mood = 'happy' | 'sad' | 'excited' | 'tired' | 'angry' | 'neutral';

export interface User {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string;
  bio?: string;
  videoBioUrl?: string;
  blockedUserIds: string[];
  plan: UserPlan;
  dailyPostCount: number;
  lastPostDate: string; // Data dell'ultimo post per reset giornaliero (toDateString)
}

export interface Comment {
  id: string;
  userId: string;
  content: string;
  timestamp: string;
}

export interface Post {
  id: string;
  userId: string;
  pageId?: string; // Se il post appartiene a una pagina
  content: string;
  imageUrl?: string;
  videoUrl?: string; // Nuovo campo video
  mood?: Mood; // Nuovo campo stato d'animo
  likes: string[];
  comments: Comment[];
  timestamp: string;
  shares: number;
}

export interface Page {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  imageUrl: string;
  followers: string[];
  type: PageType; // Distinzione tra Pagina e Gruppo
}

export interface BlogPost {
  id: string;
  userId: string;
  title: string;
  content: string;
  imageUrl?: string;
  timestamp: string;
  tags: string[];
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface Quiz {
  id: string;
  title: string;
  category: string;
  description: string;
  questions: QuizQuestion[];
}

export enum PageView {
  FEED = 'FEED',
  PROFILE = 'PROFILE',
  LOGIN = 'LOGIN',
  MESSAGES = 'MESSAGES',
  PAGES = 'PAGES',
  SUPPORT = 'SUPPORT',
  QUIZ = 'QUIZ',
  PLANS = 'PLANS',
  BLOG = 'BLOG',
  WEATHER = 'WEATHER',
  CALENDAR = 'CALENDAR'
}