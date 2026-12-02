import React from 'react';
import { MatchState } from '../domain/types';

interface VictoryOverlayProps {
  match: MatchState;
  onRematch: () => void;
  onMenu: () => void;
}

export const VictoryOverlay: React.FC<VictoryOverlayProps> = ({
  match,
  onRematch,
  onMenu,
}) => {
  if (match.status !== 'finished' || !match.winner) {
    return null;
  }

  const winner = match.players[match.winner];
  const { p1, p2 } = match.players;

  const accuracy = (correct: number, total: number) =>
    total === 0 ? '0%' : `${Math.round((correct / total) * 100)}%`;

  return (
    <div className="victory-backdrop" role="dialog" aria-modal="true">
      <div className="victory-card">
        <div className="victory-ko">K.O.</div>
        <h2
          className={`victory-title ${
            winner.id === 'p1' ? 'text-crimson' : 'text-cyan'
          }`}
        >
          {winner.name} WINS!
        </h2>

        <div className="victory-stats">
          <div className="stat-col">
            <span className="stat-name text-crimson">P1 {p1.name}</span>
            <span>Precisión: {accuracy(p1.correctCount, p1.totalAttempts)}</span>
            <span>Max Combo: {p1.maxCombo}</span>
          </div>
          <div className="stat-col">
            <span className="stat-name text-cyan">P2 {p2.name}</span>
            <span>Precisión: {accuracy(p2.correctCount, p2.totalAttempts)}</span>
            <span>Max Combo: {p2.maxCombo}</span>
          </div>
        </div>

        <div className="victory-actions">
          <button
            type="button"
            className="rematch-btn"
            onPointerDown={(e) => {
              e.preventDefault();
              onRematch();
            }}
            onClick={onRematch}
          >
            REMATCH
          </button>
          <button
            type="button"
            className="menu-back-btn"
            onClick={onMenu}
          >
            MENÚ PRINCIPAL
          </button>
        </div>
      </div>
    </div>
  );
};
