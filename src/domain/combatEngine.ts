import {
  CombatEvent,
  MatchState,
  OptionLetter,
  PlayerId,
  PlayerState,
  SubjectId,
} from './types';
import { generateQuestionForSubject } from './questionGenerator';

export const MAX_HP = 1000;
export const BASE_DAMAGE = 140;
export const COMBO_BONUS = 25;
export const MAX_COMBO_BONUS = 100;
export const COUNTER_MULTIPLIER = 1.45;
export const SHIELD_STREAK_REQUIREMENT = 3;
export const WRONG_LOCKOUT_MS = 750;
export const VULNERABLE_WINDOW_MS = 2600;

export function getOpponentId(playerId: PlayerId): PlayerId {
  return playerId === 'p1' ? 'p2' : 'p1';
}

export function createInitialMatchState(subject: SubjectId = 'english'): MatchState {
  const q1 = generateQuestionForSubject(subject);
  const q2 = generateQuestionForSubject(subject, [q1.word]);

  const p1: PlayerState = {
    id: 'p1',
    name: 'SOL',
    subtitle: 'CRIMSON BLADE',
    accent: 'crimson',
    hp: MAX_HP,
    maxHp: MAX_HP,
    combo: 0,
    maxCombo: 0,
    hasShield: false,
    vulnerableUntil: 0,
    lockedUntil: 0,
    lastWrongOption: null,
    correctCount: 0,
    totalAttempts: 0,
    pose: 'idle',
    question: q1,
  };

  const p2: PlayerState = {
    id: 'p2',
    name: 'OPUS',
    subtitle: 'CYAN TEMPEST',
    accent: 'cyan',
    hp: MAX_HP,
    maxHp: MAX_HP,
    combo: 0,
    maxCombo: 0,
    hasShield: false,
    vulnerableUntil: 0,
    lockedUntil: 0,
    lastWrongOption: null,
    correctCount: 0,
    totalAttempts: 0,
    pose: 'idle',
    question: q2,
  };

  return {
    subject,
    status: 'playing',
    winner: null,
    players: { p1, p2 },
    lastEvent: null,
    eventCounter: 0,
  };
}

export function submitAnswer(
  state: MatchState,
  playerId: PlayerId,
  letter: OptionLetter,
  now: number
): MatchState {
  if (state.status !== 'playing') {
    return state;
  }

  const attacker = state.players[playerId];
  const defenderId = getOpponentId(playerId);
  const defender = state.players[defenderId];

  if (now < attacker.lockedUntil) {
    return state;
  }

  const chosen = attacker.question.options.find((o) => o.letter === letter);
  if (!chosen) {
    return state;
  }

  const nextEventId = state.eventCounter + 1;

  if (!chosen.isCorrect) {
    const updatedAttacker: PlayerState = {
      ...attacker,
      combo: 0,
      lockedUntil: now + WRONG_LOCKOUT_MS,
      vulnerableUntil: now + VULNERABLE_WINDOW_MS,
      lastWrongOption: letter,
      totalAttempts: attacker.totalAttempts + 1,
      pose: 'hit',
    };

    const missEvent: CombatEvent = {
      id: nextEventId,
      kind: 'miss',
      attacker: playerId,
      defender: defenderId,
      damage: 0,
      timestamp: now,
      label: 'GUARD OPEN',
    };

    return {
      ...state,
      players: {
        ...state.players,
        [playerId]: updatedAttacker,
      },
      lastEvent: missEvent,
      eventCounter: nextEventId,
    };
  }

  // Correct answer
  const nextCombo = attacker.combo + 1;
  const nextMaxCombo = Math.max(attacker.maxCombo, nextCombo);
  const earnedShield =
    attacker.hasShield || nextCombo % SHIELD_STREAK_REQUIREMENT === 0;
  const nextQuestion = generateQuestionForSubject(state.subject, [
    attacker.question.word,
    defender.question.word,
  ]);

  // Check if defender blocks the incoming strike
  if (defender.hasShield) {
    const updatedAttacker: PlayerState = {
      ...attacker,
      combo: nextCombo,
      maxCombo: nextMaxCombo,
      hasShield: earnedShield,
      lastWrongOption: null,
      correctCount: attacker.correctCount + 1,
      totalAttempts: attacker.totalAttempts + 1,
      pose: 'attack',
      question: nextQuestion,
    };

    const updatedDefender: PlayerState = {
      ...defender,
      hasShield: false,
      pose: 'block',
    };

    const blockEvent: CombatEvent = {
      id: nextEventId,
      kind: 'block',
      attacker: playerId,
      defender: defenderId,
      damage: 0,
      timestamp: now,
      label: 'BLOCK',
    };

    return {
      ...state,
      players: {
        ...state.players,
        [playerId]: updatedAttacker,
        [defenderId]: updatedDefender,
      },
      lastEvent: blockEvent,
      eventCounter: nextEventId,
    };
  }

  // Calculate damage (with combo + counter multiplier)
  const isCounter = now < defender.vulnerableUntil;
  const comboExtra = Math.min((nextCombo - 1) * COMBO_BONUS, MAX_COMBO_BONUS);
  const rawDamage = BASE_DAMAGE + comboExtra;
  const finalDamage = isCounter
    ? Math.round(rawDamage * COUNTER_MULTIPLIER)
    : rawDamage;

  const nextDefenderHp = Math.max(0, defender.hp - finalDamage);
  const isKo = nextDefenderHp === 0;

  const updatedAttacker: PlayerState = {
    ...attacker,
    combo: nextCombo,
    maxCombo: nextMaxCombo,
    hasShield: earnedShield,
    lastWrongOption: null,
    correctCount: attacker.correctCount + 1,
    totalAttempts: attacker.totalAttempts + 1,
    pose: 'attack',
    question: nextQuestion,
  };

  const updatedDefender: PlayerState = {
    ...defender,
    hp: nextDefenderHp,
    vulnerableUntil: 0,
    pose: isKo ? 'ko' : 'hit',
  };

  const combatEvent: CombatEvent = {
    id: nextEventId,
    kind: isKo ? 'ko' : isCounter ? 'counter' : 'hit',
    attacker: playerId,
    defender: defenderId,
    damage: finalDamage,
    timestamp: now,
    label: isKo ? 'K.O.' : isCounter ? 'COUNTER!' : undefined,
  };

  return {
    ...state,
    status: isKo ? 'finished' : 'playing',
    winner: isKo ? playerId : null,
    players: {
      ...state.players,
      [playerId]: updatedAttacker,
      [defenderId]: updatedDefender,
    },
    lastEvent: combatEvent,
    eventCounter: nextEventId,
  };
}

export function resetTransientPoses(state: MatchState): MatchState {
  if (state.status !== 'playing') {
    return state;
  }

  return {
    ...state,
    players: {
      p1: { ...state.players.p1, pose: 'idle' },
      p2: { ...state.players.p2, pose: 'idle' },
    },
  };
}
