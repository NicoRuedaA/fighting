import React from 'react';
import { OptionLetter, PlayerState } from '../domain/types';

interface QuizPanelProps {
  player: PlayerState;
  now: number;
  disabled: boolean;
  onSelect: (letter: OptionLetter) => void;
}

const KEY_HINTS: Record<'p1' | 'p2', Record<OptionLetter, string>> = {
  p1: { A: 'Q', B: 'W', C: 'A', D: 'S' },
  p2: { A: 'I', B: 'O', C: 'J', D: 'K' },
};

export const QuizPanel: React.FC<QuizPanelProps> = ({
  player,
  now,
  disabled,
  onSelect,
}) => {
  const isLocked = now < player.lockedUntil;
  const isP1 = player.id === 'p1';

  const handlePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    letter: OptionLetter
  ) => {
    e.preventDefault();
    if (disabled || isLocked) return;
    onSelect(letter);
  };

  return (
    <div
      className={`quiz-panel ${isP1 ? 'quiz-p1' : 'quiz-p2'} ${
        isLocked ? 'quiz-locked' : ''
      }`}
      data-testid={`quiz-${player.id}`}
    >
      <div className="quiz-header">
        <div className="quiz-word-group">
          <span className={`quiz-player-badge ${isP1 ? 'tag-p1' : 'tag-p2'}`}>
            {isP1 ? 'P1' : 'P2'}
          </span>
          <h2 className="quiz-word">{player.question.word}</h2>
        </div>
        <span className="quiz-category">
          {isLocked ? 'STUNNED!' : player.question.category.toUpperCase()}
        </span>
      </div>

      <div className="quiz-grid">
        {player.question.options.map((opt) => {
          const isWrongFeedback =
            isLocked && player.lastWrongOption === opt.letter;

          return (
            <button
              key={`${player.question.id}-${opt.letter}`}
              type="button"
              className={`option-btn ${isWrongFeedback ? 'option-wrong' : ''}`}
              disabled={disabled || isLocked}
              onPointerDown={(e) => handlePointerDown(e, opt.letter)}
              data-testid={`opt-${player.id}-${opt.letter}`}
            >
              <span className="option-letter">{opt.letter}</span>
              <span className="option-text">{opt.text}</span>
              <span className="option-key-hint">
                {KEY_HINTS[player.id][opt.letter]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
