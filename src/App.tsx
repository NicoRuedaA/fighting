import React, { useCallback, useEffect, useState } from 'react';
import { arcadeAudio } from './audio/soundEffects';
import { BattleStage } from './components/BattleStage';
import { MainMenu } from './components/MainMenu';
import { QuizPanel } from './components/QuizPanel';
import { VictoryOverlay } from './components/VictoryOverlay';
import {
  createInitialMatchState,
  resetTransientPoses,
  submitAnswer,
} from './domain/combatEngine';
import { MatchState, OptionLetter, PlayerId, SubjectId } from './domain/types';

const KEY_MAP: Record<string, { player: PlayerId; letter: OptionLetter }> = {
  q: { player: 'p1', letter: 'A' },
  w: { player: 'p1', letter: 'B' },
  a: { player: 'p1', letter: 'C' },
  s: { player: 'p1', letter: 'D' },
  i: { player: 'p2', letter: 'A' },
  o: { player: 'p2', letter: 'B' },
  j: { player: 'p2', letter: 'C' },
  k: { player: 'p2', letter: 'D' },
};

export const App: React.FC = () => {
  const [screen, setScreen] = useState<'menu' | 'battle'>('menu');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('english');
  const [match, setMatch] = useState<MatchState>(() =>
    createInitialMatchState('english')
  );
  const [now, setNow] = useState<number>(() => Date.now());
  const [muted, setMuted] = useState(false);

  // Heartbeat to expire lockouts, vulnerable windows, and VFX cleanly
  useEffect(() => {
    if (screen !== 'battle') return;
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 100);
    return () => window.clearInterval(interval);
  }, [screen]);

  // Reset transient attack/hit/block poses back to idle shortly after each event
  useEffect(() => {
    if (screen !== 'battle' || !match.lastEvent || match.status !== 'playing') {
      return;
    }
    const timer = window.setTimeout(() => {
      setMatch((prev) => resetTransientPoses(prev));
    }, 420);
    return () => window.clearTimeout(timer);
  }, [screen, match.lastEvent, match.status]);

  const handleStartMatch = useCallback((subject: SubjectId) => {
    setSelectedSubject(subject);
    setMatch(createInitialMatchState(subject));
    setNow(Date.now());
    setScreen('battle');
  }, []);

  const handleReturnMenu = useCallback(() => {
    setScreen('menu');
  }, []);

  const handleAnswer = useCallback(
    (playerId: PlayerId, letter: OptionLetter) => {
      if (screen !== 'battle') return;
      const timestamp = Date.now();
      setNow(timestamp);
      setMatch((prev) => {
        const next = submitAnswer(prev, playerId, letter, timestamp);
        if (next.lastEvent && next.lastEvent.id !== prev.lastEvent?.id) {
          arcadeAudio.play(next.lastEvent.kind);
        }
        return next;
      });
    },
    [screen]
  );

  const handleReset = useCallback(() => {
    setMatch(createInitialMatchState(selectedSubject));
    setNow(Date.now());
  }, [selectedSubject]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      arcadeAudio.muted = next;
      return next;
    });
  }, []);

  // Optional desktop keyboard shortcuts
  useEffect(() => {
    if (screen !== 'battle') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const mapped = KEY_MAP[e.key.toLowerCase()];
      if (!mapped) return;
      e.preventDefault();
      handleAnswer(mapped.player, mapped.letter);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, handleAnswer]);

  if (screen === 'menu') {
    return (
      <MainMenu
        selectedSubject={selectedSubject}
        onSelectSubject={setSelectedSubject}
        onStart={handleStartMatch}
      />
    );
  }

  return (
    <main className="game-shell">
      <BattleStage
        match={match}
        now={now}
        muted={muted}
        onToggleMute={handleToggleMute}
        onReset={handleReset}
        onMenu={handleReturnMenu}
      />

      <section className="quiz-split" aria-label="Player Quiz Controls">
        <QuizPanel
          player={match.players.p1}
          now={now}
          disabled={match.status !== 'playing'}
          onSelect={(letter) => handleAnswer('p1', letter)}
        />
        <div className="split-divider" aria-hidden="true" />
        <QuizPanel
          player={match.players.p2}
          now={now}
          disabled={match.status !== 'playing'}
          onSelect={(letter) => handleAnswer('p2', letter)}
        />
      </section>

      <VictoryOverlay
        match={match}
        onRematch={handleReset}
        onMenu={handleReturnMenu}
      />
    </main>
  );
};

export default App;
