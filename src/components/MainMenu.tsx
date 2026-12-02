import React from 'react';
import { SUBJECTS } from '../domain/questionGenerator';
import { SubjectId } from '../domain/types';

interface MainMenuProps {
  selectedSubject: SubjectId;
  onSelectSubject: (subject: SubjectId) => void;
  onStart: (subject: SubjectId) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  selectedSubject,
  onSelectSubject,
  onStart,
}) => {
  return (
    <main className="menu-shell">
      <div className="menu-crimson-band" aria-hidden="true" />
      <div className="stage-scanlines" aria-hidden="true" />
      <div className="menu-watermark" aria-hidden="true">
        VS
      </div>

      {/* Flanking Fighter Silhouettes / Sprites */}
      <img
        src={`${import.meta.env.BASE_URL}sprites/astra.png`}
        alt=""
        aria-hidden="true"
        className="menu-fighter menu-fighter-left"
        draggable={false}
      />
      <img
        src={`${import.meta.env.BASE_URL}sprites/gale.png`}
        alt=""
        aria-hidden="true"
        className="menu-fighter menu-fighter-right"
        draggable={false}
      />

      <div className="menu-content">
        <div className="menu-eyebrow">2P TOUCH ARENA // SOL VS OPUS</div>
        <h1 className="menu-title">
          <span className="text-crimson">BRAIN</span>{' '}
          <span className="text-cyan">FIGHTER</span>
        </h1>
        <p className="menu-subtitle">
          Elige una materia y compite en la misma pantalla: acierta rápido para
          atacar, encadena 3 para escudo y castiga los fallos con{' '}
          <strong>COUNTER!</strong>
        </p>

        <div className="menu-section-label">ELIGE MATERIA</div>

        <div className="subject-grid" role="radiogroup" aria-label="Materias">
          {SUBJECTS.map((subject) => {
            const isSelected = selectedSubject === subject.id;
            const isEnglish = subject.id === 'english';
            return (
              <button
                key={subject.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`subject-card ${
                  isEnglish ? 'subject-crimson' : 'subject-cyan'
                } ${isSelected ? 'subject-selected' : ''}`}
                onClick={() => onSelectSubject(subject.id)}
                data-testid={`subject-${subject.id}`}
              >
                <div className="subject-card-top">
                  <span className="subject-tag">{subject.tag}</span>
                  <span className="subject-check">
                    {isSelected ? 'SELECTED' : 'SELECT'}
                  </span>
                </div>
                <div className="subject-name">{subject.name}</div>
                <p className="subject-desc">{subject.description}</p>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="start-fight-btn"
          onClick={() => onStart(selectedSubject)}
          data-testid="start-fight-btn"
        >
          ¡A LUCHAR!
        </button>

        <div className="menu-footer-hint">
          P1 SOL: táctil izq. o Q/W/A/S &nbsp;·&nbsp; P2 OPUS: táctil der. o
          I/O/J/K
        </div>
      </div>
    </main>
  );
};
