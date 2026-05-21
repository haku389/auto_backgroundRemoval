export interface Meaning {
  pos: string;
  ja: string;
}

export interface Word {
  id: number;
  word: string;
  meanings: Meaning[];
  group: number;
}

export interface QuizQuestion {
  wordId: number;
  word: string;
  pos: string;
  correctAnswer: string;
  choices: string[];
  correctIndex: number;
}

export interface QuizAnswer {
  question: QuizQuestion;
  selectedIndex: number;
  isCorrect: boolean;
}

export interface WordProgress {
  correct: number;
  total: number;
  lastTested: string;
}

export interface SessionRecord {
  date: string;
  group: number;
  score: number;
  total: number;
}

export interface GroupStat {
  sessions: number;
  bestScore: number;
  lastPlayed: string;
  lastScore: number;
}

export interface ProgressData {
  words: Record<string, WordProgress>;
  sessions: SessionRecord[];
  groupStats: Record<string, GroupStat>;
}
