export type PlayerId = 'p1' | 'p2';

export type OptionLetter = 'A' | 'B' | 'C' | 'D';

export type BuiltInSubjectId = 'english' | 'math';

export type SubjectId = BuiltInSubjectId | `custom:${string}`;

export interface CustomQuestionItem {
  prompt: string;
  correct: string;
  distractors?: [string, string, string];
  category?: string;
}

export interface CustomTemario {
  id: string;
  name: string;
  tag: string;
  description: string;
  watermark: string;
  items: CustomQuestionItem[];
  createdAt: number;
}

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  tag: string;
  description: string;
  watermark: string;
}

export interface VocabEntry {
  word: string;
  translation: string;
  category: string;
}

export interface QuizOption {
  letter: OptionLetter;
  text: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: string;
  word: string;
  category: string;
  options: QuizOption[];
}

export type FighterPose = 'idle' | 'attack' | 'hit' | 'block' | 'ko';

export interface PlayerState {
  id: PlayerId;
  name: string;
  subtitle: string;
  accent: 'crimson' | 'cyan';
  hp: number;
  maxHp: number;
  combo: number;
  maxCombo: number;
  hasShield: boolean;
  vulnerableUntil: number;
  lockedUntil: number;
  lastWrongOption: OptionLetter | null;
  correctCount: number;
  totalAttempts: number;
  pose: FighterPose;
  question: QuizQuestion;
}

export type CombatEventKind = 'hit' | 'counter' | 'block' | 'miss' | 'ko';

export interface CombatEvent {
  id: number;
  kind: CombatEventKind;
  attacker: PlayerId;
  defender: PlayerId;
  damage: number;
  timestamp: number;
  label?: string;
}

export interface MatchState {
  subject: SubjectId;
  status: 'playing' | 'finished';
  winner: PlayerId | null;
  players: Record<PlayerId, PlayerState>;
  lastEvent: CombatEvent | null;
  eventCounter: number;
}
