import {
  CustomQuestionItem,
  CustomTemario,
  OptionLetter,
  QuizOption,
  QuizQuestion,
} from './types';

const STORAGE_KEY = 'brain-fighter:custom-temarios:v1';
const LETTERS: OptionLetter[] = ['A', 'B', 'C', 'D'];
let customSeq = 0;

export const SAMPLE_TEMARIO_CSV = [
  'pregunta;correcta;opcion2;opcion3;opcion4;categoria',
  '¿Qué orgánulo produce la mayor parte del ATP celular?;Mitocondria;Ribosoma;Aparato de Golgi;Lisosoma;Célula',
  '¿Dónde se realiza la fotosíntesis en las células vegetales?;Cloroplasto;Vacuola;Centriolo;Núcleo;Botánica',
  '¿Qué molécula transporta la información genética?;ADN;Glucosa;Colesterol;Hemoglobina;Genética',
  '¿Qué orgánulo sintetiza proteínas a partir del ARNm?;Ribosoma;Peroxisoma;Lisosoma;Citoesqueleto;Célula',
  '¿Cómo se llama la división celular que produce gametos?;Meiosis;Mitosis;Ósmosis;Fagocitosis;Genética',
].join('\n');

export type ParseTemarioResult =
  | { ok: true; items: CustomQuestionItem[] }
  | { ok: false; error: string };

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function detectDelimiter(line: string): string {
  if (line.includes(';')) return ';';
  if (line.includes('\t')) return '\t';
  return ',';
}

function parseDelimitedLine(line: string, delimiter: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === delimiter && !inQuotes) {
      fields.push(current.trim());
      current = '';
      continue;
    }

    current += char;
  }

  fields.push(current.trim());
  return fields;
}

function isHeaderRow(fields: string[]): boolean {
  const first = (fields[0] ?? '').toLowerCase();
  return [
    'pregunta',
    'question',
    'word',
    'palabra',
    'termino',
    'término',
    'enunciado',
  ].includes(first);
}

/**
 * Parses a teacher-uploaded .txt or .csv syllabus into validated question items.
 * Supports 2-3 columns (prompt;correct[;category]) and 5-6 columns
 * (prompt;correct;distractor1;distractor2;distractor3[;category]).
 */
export function parseTemarioText(raw: string): ParseTemarioResult {
  const normalized = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const rawLines = normalized.split('\n');

  const nonEmptyLines: { lineNum: number; text: string }[] = [];
  rawLines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    nonEmptyLines.push({ lineNum: idx + 1, text: trimmed });
  });

  if (nonEmptyLines.length === 0) {
    return { ok: false, error: 'El archivo está vacío o solo contiene comentarios.' };
  }

  const delimiter = detectDelimiter(nonEmptyLines[0].text);
  const items: CustomQuestionItem[] = [];

  for (let i = 0; i < nonEmptyLines.length; i += 1) {
    const { lineNum, text } = nonEmptyLines[i];
    const cols = parseDelimitedLine(text, delimiter);

    if (i === 0 && isHeaderRow(cols)) {
      continue;
    }

    if (cols.length !== 2 && cols.length !== 3 && cols.length !== 5 && cols.length !== 6) {
      return {
        ok: false,
        error: `Línea ${lineNum}: se esperaban 2-3 columnas (pregunta;correcta[;categoría]) o 5-6 columnas (pregunta;correcta;opción2;opción3;opción4[;categoría]).`,
      };
    }

    const prompt = cols[0];
    const correct = cols[1];

    if (!prompt || !correct) {
      return {
        ok: false,
        error: `Línea ${lineNum}: la pregunta y la respuesta correcta son obligatorias.`,
      };
    }

    if (cols.length <= 3) {
      items.push({
        prompt,
        correct,
        category: cols[2] || 'general',
      });
      continue;
    }

    const d1 = cols[2];
    const d2 = cols[3];
    const d3 = cols[4];

    if (!d1 || !d2 || !d3) {
      return {
        ok: false,
        error: `Línea ${lineNum}: las 3 opciones incorrectas no pueden estar vacías.`,
      };
    }

    const uniqueOptions = new Set([correct, d1, d2, d3].map((v) => v.toLowerCase()));
    if (uniqueOptions.size < 4) {
      return {
        ok: false,
        error: `Línea ${lineNum}: las 4 opciones deben ser distintas entre sí.`,
      };
    }

    items.push({
      prompt,
      correct,
      distractors: [d1, d2, d3],
      category: cols[5] || 'general',
    });
  }

  if (items.length === 0) {
    return { ok: false, error: 'No se encontraron preguntas válidas después de la cabecera.' };
  }

  const usesAutoDistractors = items.some((item) => !item.distractors);
  if (usesAutoDistractors) {
    const distinctAnswers = new Set(items.map((item) => item.correct.toLowerCase()));
    if (distinctAnswers.size < 4) {
      return {
        ok: false,
        error:
          'Para usar el formato de 2-3 columnas hacen falta al menos 4 respuestas distintas para poder generar las 4 opciones.',
      };
    }
  }

  return { ok: true, items };
}

export function loadCustomTemarios(): CustomTemario[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CustomTemario =>
        Boolean(item && typeof item.id === 'string' && typeof item.name === 'string' && Array.isArray(item.items))
    );
  } catch {
    return [];
  }
}

function persistCustomTemarios(temarios: CustomTemario[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(temarios));
}

export function saveCustomTemario(input: {
  name: string;
  items: CustomQuestionItem[];
}): CustomTemario {
  const cleanName = input.name.trim() || 'Temario personalizado';
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const watermark = cleanName
    .replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ]/g, '')
    .slice(0, 6)
    .toUpperCase() || 'QUIZ';

  const temario: CustomTemario = {
    id,
    name: cleanName.toUpperCase(),
    tag: `${input.items.length} PREG.`,
    description: `Temario personalizado con ${input.items.length} preguntas.`,
    watermark,
    items: input.items,
    createdAt: Date.now(),
  };

  const existing = loadCustomTemarios();
  persistCustomTemarios([temario, ...existing]);
  return temario;
}

export function deleteCustomTemario(temarioId: string): CustomTemario[] {
  const remaining = loadCustomTemarios().filter((t) => t.id !== temarioId);
  persistCustomTemarios(remaining);
  return remaining;
}

function pickPoolDistractors(
  target: CustomQuestionItem,
  allItems: CustomQuestionItem[]
): [string, string, string] {
  const seen = new Set([target.correct.toLowerCase()]);
  const candidates: string[] = [];

  for (const item of shuffle(allItems)) {
    const key = item.correct.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      candidates.push(item.correct);
      if (candidates.length === 3) break;
    }
  }

  return [
    candidates[0] ?? 'Opción B',
    candidates[1] ?? 'Opción C',
    candidates[2] ?? 'Opción D',
  ];
}

export function generateCustomQuestion(
  temario: CustomTemario,
  excludePrompts: string[] = []
): QuizQuestion {
  const excluded = new Set(excludePrompts);
  const candidates = temario.items.filter((item) => !excluded.has(item.prompt));
  const pool = candidates.length > 0 ? candidates : temario.items;
  const chosen = pool[Math.floor(Math.random() * pool.length)];

  const distractors = chosen.distractors ?? pickPoolDistractors(chosen, temario.items);

  const rawOptions = shuffle([
    { text: chosen.correct, isCorrect: true },
    ...distractors.map((text) => ({ text, isCorrect: false })),
  ]);

  const options: QuizOption[] = rawOptions.map((opt, idx) => ({
    letter: LETTERS[idx],
    text: opt.text,
    isCorrect: opt.isCorrect,
  }));

  customSeq += 1;
  return {
    id: `c-${temario.id}-${customSeq}`,
    word: chosen.prompt,
    category: chosen.category || temario.name,
    options,
  };
}
