import { OptionLetter, QuizOption, QuizQuestion, SubjectId, SubjectMeta } from './types';
import {
  generateCustomQuestion,
  loadCustomTemarios,
} from './customTemario';
import { generateQuestion as generateEnglishQuestion } from './vocabularyBank';

export const SUBJECTS: SubjectMeta[] = [
  {
    id: 'english',
    name: 'INGLÉS',
    tag: 'VOCABULARY',
    description: 'Traduce vocabulario en inglés al español antes que tu rival.',
    watermark: 'WORD',
  },
  {
    id: 'math',
    name: 'MATEMÁTICAS',
    tag: 'MENTAL MATH',
    description: 'Sumas, restas, multiplicaciones, divisiones y potencias rápidas.',
    watermark: 'MATH',
  },
];

export function getSubjectMeta(id: SubjectId): SubjectMeta {
  if (id.startsWith('custom:')) {
    const customId = id.slice('custom:'.length);
    const custom = loadCustomTemarios().find((t) => t.id === customId);
    if (custom) {
      return {
        id,
        name: custom.name,
        tag: custom.tag,
        description: custom.description,
        watermark: custom.watermark,
      };
    }
  }
  return SUBJECTS.find((s) => s.id === id) ?? SUBJECTS[0];
}

const LETTERS: OptionLetter[] = ['A', 'B', 'C', 'D'];
let mathSeq = 0;

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildNumericDistractors(answer: number): number[] {
  const offsets = shuffle([-10, -5, -3, -2, -1, 1, 2, 3, 5, 10]);
  const set = new Set<number>();

  for (const offset of offsets) {
    const candidate = answer + offset;
    if (candidate !== answer && candidate >= 0) {
      set.add(candidate);
    }
    if (set.size === 3) break;
  }

  let fallback = 1;
  while (set.size < 3) {
    const candidate = answer + fallback;
    if (candidate !== answer) set.add(candidate);
    fallback += 1;
  }

  return Array.from(set);
}

function generateMathQuestion(excludePrompts: string[] = []): QuizQuestion {
  const excluded = new Set(excludePrompts);
  let prompt = '';
  let answer = 0;
  let category = 'arithmetic';

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const roll = randInt(1, 5);
    if (roll === 1) {
      const a = randInt(12, 68);
      const b = randInt(9, 49);
      prompt = `${a} + ${b}`;
      answer = a + b;
      category = 'suma';
    } else if (roll === 2) {
      const a = randInt(25, 95);
      const b = randInt(8, a - 5);
      prompt = `${a} − ${b}`;
      answer = a - b;
      category = 'resta';
    } else if (roll === 3) {
      const a = randInt(3, 12);
      const b = randInt(3, 12);
      prompt = `${a} × ${b}`;
      answer = a * b;
      category = 'producto';
    } else if (roll === 4) {
      const divisor = randInt(3, 12);
      const quotient = randInt(2, 12);
      const dividend = divisor * quotient;
      prompt = `${dividend} ÷ ${divisor}`;
      answer = quotient;
      category = 'división';
    } else {
      const base = randInt(3, 12);
      const extra = randInt(2, 15);
      if (Math.random() < 0.5) {
        prompt = `${base}²`;
        answer = base * base;
        category = 'potencia';
      } else {
        const a = randInt(2, 9);
        const b = randInt(2, 8);
        prompt = `${a} × ${b} + ${extra}`;
        answer = a * b + extra;
        category = 'combinada';
      }
    }

    if (!excluded.has(prompt)) break;
  }

  const distractors = buildNumericDistractors(answer);
  const rawOptions = shuffle([
    { text: String(answer), isCorrect: true },
    ...distractors.map((val) => ({ text: String(val), isCorrect: false })),
  ]);

  const options: QuizOption[] = rawOptions.map((opt, idx) => ({
    letter: LETTERS[idx],
    text: opt.text,
    isCorrect: opt.isCorrect,
  }));

  mathSeq += 1;
  return {
    id: `m-${mathSeq}-${prompt}`,
    word: prompt,
    category,
    options,
  };
}

export function generateQuestionForSubject(
  subject: SubjectId,
  excludePrompts: string[] = []
): QuizQuestion {
  if (subject.startsWith('custom:')) {
    const customId = subject.slice('custom:'.length);
    const custom = loadCustomTemarios().find((t) => t.id === customId);
    if (custom && custom.items.length > 0) {
      return generateCustomQuestion(custom, excludePrompts);
    }
  }
  if (subject === 'math') {
    return generateMathQuestion(excludePrompts);
  }
  return generateEnglishQuestion(excludePrompts);
}
