import { OptionLetter, QuizOption, QuizQuestion, VocabEntry } from './types';

export const VOCABULARY_BANK: VocabEntry[] = [
  { word: 'never', translation: 'nunca', category: 'frequency' },
  { word: 'always', translation: 'siempre', category: 'frequency' },
  { word: 'often', translation: 'a menudo', category: 'frequency' },
  { word: 'sometimes', translation: 'a veces', category: 'frequency' },
  { word: 'weekday', translation: 'día laboral', category: 'time' },
  { word: 'weekend', translation: 'fin de semana', category: 'time' },
  { word: 'tomorrow', translation: 'mañana', category: 'time' },
  { word: 'yesterday', translation: 'ayer', category: 'time' },
  { word: 'hurt', translation: 'herir / doler', category: 'verbs' },
  { word: 'strike', translation: 'golpear', category: 'verbs' },
  { word: 'defend', translation: 'defender', category: 'verbs' },
  { word: 'dodge', translation: 'esquivar', category: 'verbs' },
  { word: 'discover', translation: 'descubrir', category: 'verbs' },
  { word: 'improve', translation: 'mejorar', category: 'verbs' },
  { word: 'remember', translation: 'recordar', category: 'verbs' },
  { word: 'forget', translation: 'olvidar', category: 'verbs' },
  { word: 'achieve', translation: 'lograr', category: 'verbs' },
  { word: 'choose', translation: 'elegir', category: 'verbs' },
  { word: 'strength', translation: 'fuerza', category: 'nouns' },
  { word: 'shield', translation: 'escudo', category: 'nouns' },
  { word: 'shadow', translation: 'sombra', category: 'nouns' },
  { word: 'storm', translation: 'tormenta', category: 'nouns' },
  { word: 'challenge', translation: 'desafío', category: 'nouns' },
  { word: 'knowledge', translation: 'conocimiento', category: 'nouns' },
  { word: 'journey', translation: 'viaje', category: 'nouns' },
  { word: 'weather', translation: 'clima', category: 'nouns' },
  { word: 'bridge', translation: 'puente', category: 'nouns' },
  { word: 'schedule', translation: 'horario', category: 'nouns' },
  { word: 'brave', translation: 'valiente', category: 'adjectives' },
  { word: 'swift', translation: 'veloz', category: 'adjectives' },
  { word: 'fierce', translation: 'feroz', category: 'adjectives' },
  { word: 'ancient', translation: 'antiguo', category: 'adjectives' },
  { word: 'bright', translation: 'brillante', category: 'adjectives' },
  { word: 'quiet', translation: 'silencioso', category: 'adjectives' },
  { word: 'heavy', translation: 'pesado', category: 'adjectives' },
  { word: 'sharp', translation: 'afilado', category: 'adjectives' },
  { word: 'steady', translation: 'firme', category: 'adjectives' },
  { word: 'clever', translation: 'astuto', category: 'adjectives' },
  { word: 'although', translation: 'aunque', category: 'connectors' },
  { word: 'however', translation: 'sin embargo', category: 'connectors' },
  { word: 'meanwhile', translation: 'mientras tanto', category: 'connectors' },
  { word: 'therefore', translation: 'por lo tanto', category: 'connectors' },
];

const LETTERS: OptionLetter[] = ['A', 'B', 'C', 'D'];

let questionSeq = 0;

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateQuestion(excludeWords: string[] = []): QuizQuestion {
  const excluded = new Set(excludeWords);
  const candidates = VOCABULARY_BANK.filter((entry) => !excluded.has(entry.word));
  const pool = candidates.length > 0 ? candidates : VOCABULARY_BANK;
  const target = pool[Math.floor(Math.random() * pool.length)];

  const distractors = shuffle(
    VOCABULARY_BANK.filter((entry) => entry.word !== target.word)
  )
    .slice(0, 3)
    .map((entry) => entry.translation);

  const rawOptions = shuffle([
    { text: target.translation, isCorrect: true },
    ...distractors.map((text) => ({ text, isCorrect: false })),
  ]);

  const options: QuizOption[] = rawOptions.map((opt, idx) => ({
    letter: LETTERS[idx],
    text: opt.text,
    isCorrect: opt.isCorrect,
  }));

  questionSeq += 1;
  return {
    id: `q-${questionSeq}-${target.word}`,
    word: target.word,
    category: target.category,
    options,
  };
}
