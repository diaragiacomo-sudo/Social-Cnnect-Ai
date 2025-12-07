import { User, Post, Quiz, UserPlan, Mood, BlogPost } from './types';

export const PLAN_LIMITS: Record<UserPlan, number> = {
  FREE: 20,
  PRO: 50,
  ELITE: 100
};

export const MOODS: Record<Mood, { label: string; icon: string }> = {
  happy: { label: 'Felice', icon: '😃' },
  excited: { label: 'Entusiasta', icon: '🤩' },
  neutral: { label: 'Normale', icon: '😐' },
  tired: { label: 'Stanco', icon: '😴' },
  sad: { label: 'Triste', icon: '😢' },
  angry: { label: 'Arrabbiato', icon: '😠' }
};

export const LANGUAGES = [
  { code: 'it', label: '🇮🇹 Italiano' },
  { code: 'en', label: '🇬🇧 English' },
  { code: 'es', label: '🇪🇸 Español' },
  { code: 'fr', label: '🇫🇷 Français' }
];

// Manteniamo alcuni utenti base "esistenti" sulla piattaforma per poter testare chat e blocco
export const MOCK_USERS: Record<string, User> = {
  'user1': {
    id: 'user1',
    name: 'Marco Rossi',
    handle: '@marcorossi',
    avatarUrl: 'https://picsum.photos/150/150?random=1',
    bio: 'Utente della piattaforma.',
    blockedUserIds: [],
    plan: 'FREE',
    dailyPostCount: 0,
    lastPostDate: new Date().toDateString()
  },
  'user2': {
    id: 'user2',
    name: 'Giulia Bianchi',
    handle: '@giuliab',
    avatarUrl: 'https://picsum.photos/150/150?random=2',
    bio: 'Amo la fotografia.',
    blockedUserIds: [],
    plan: 'PRO',
    dailyPostCount: 12,
    lastPostDate: new Date().toDateString()
  },
  'user3': {
    id: 'user3',
    name: 'Luca Neri',
    handle: '@lucaneri',
    avatarUrl: 'https://picsum.photos/150/150?random=4',
    bio: 'Gamer e Streamer.',
    blockedUserIds: [],
    plan: 'ELITE',
    dailyPostCount: 5,
    lastPostDate: new Date().toDateString()
  }
};

export const MOCK_BLOG_POSTS: BlogPost[] = [
  {
    id: 'b1',
    userId: 'user2',
    title: 'I segreti della fotografia notturna',
    content: 'La fotografia notturna richiede pazienza e la giusta attrezzatura. Ecco alcuni consigli...',
    imageUrl: 'https://picsum.photos/800/400?random=10',
    timestamp: new Date().toISOString(),
    tags: ['Fotografia', 'Arte', 'Tutorial']
  }
];

// Nessun post iniziale simulato
export const INITIAL_POSTS: Post[] = [];

export const MOCK_QUIZZES: Quiz[] = [
  {
    id: 'q1',
    title: 'Maestro di React',
    category: 'Sviluppo',
    description: 'Metti alla prova la tua conoscenza di React, Hooks e Componenti.',
    questions: [
      {
        id: 'q1_1',
        question: 'Quale hook viene utilizzato per gestire lo stato in un componente funzionale?',
        options: ['useEffect', 'useState', 'useContext', 'useReducer'],
        correctAnswerIndex: 1
      },
      {
        id: 'q1_2',
        question: 'Cosa restituisce ReactDOM.createRoot?',
        options: ['Un elemento DOM', 'Un componente React', 'Una Root per il rendering', 'Null'],
        correctAnswerIndex: 2
      },
      {
        id: 'q1_3',
        question: 'In React, come si passano i dati da un genitore a un figlio?',
        options: ['State', 'Props', 'Events', 'Functions'],
        correctAnswerIndex: 1
      }
    ]
  },
  {
    id: 'q2',
    title: 'Storia Antica',
    category: 'Storia',
    description: 'Quanto ne sai sull\'Impero Romano e la Grecia Antica?',
    questions: [
      {
        id: 'q2_1',
        question: 'Chi fu il primo imperatore romano?',
        options: ['Giulio Cesare', 'Nerone', 'Augusto', 'Traiano'],
        correctAnswerIndex: 2
      },
      {
        id: 'q2_2',
        question: 'In che anno cadde l\'Impero Romano d\'Occidente?',
        options: ['476 d.C.', '1492 d.C.', '313 d.C.', '1000 d.C.'],
        correctAnswerIndex: 0
      }
    ]
  },
  {
    id: 'q3',
    title: 'Curiosità Scientifiche',
    category: 'Scienza',
    description: 'Domande flash su fisica, chimica e biologia.',
    questions: [
      {
        id: 'q3_1',
        question: 'Qual è l\'elemento chimico con simbolo "O"?',
        options: ['Oro', 'Osmio', 'Ossigeno', 'Oganesson'],
        correctAnswerIndex: 2
      },
      {
        id: 'q3_2',
        question: 'Qual è il pianeta più grande del sistema solare?',
        options: ['Terra', 'Marte', 'Saturno', 'Giove'],
        correctAnswerIndex: 3
      },
      {
        id: 'q3_3',
        question: 'A che temperatura bolle l\'acqua a livello del mare?',
        options: ['90°C', '100°C', '110°C', '120°C'],
        correctAnswerIndex: 1
      }
    ]
  }
];