import React, { useEffect, useState } from 'react';
import { getSubjectMeta } from '../domain/questionGenerator';
import { MatchState } from '../domain/types';
import { BattleVfxCanvas } from './BattleVfxCanvas';
import { FighterAvatar } from './FighterAvatar';

interface BattleStageProps {
  match: MatchState;
  now: number;
  muted: boolean;
  onToggleMute: () => void;
  onReset: () => void;
  onMenu: () => void;
}

export const BattleStage: React.FC<BattleStageProps> = ({
  match,
  now,
  muted,
  onToggleMute,
  onReset,
  onMenu,
}) => {
  const { p1, p2 } = match.players;
  const event = match.lastEvent;
  const subjectMeta = getSubjectMeta(match.subject);

  // Classic fighting-game lagging damage-trail HP values
  const [trailHp, setTrailHp] = useState<{ p1: number; p2: number }>({
    p1: p1.hp,
    p2: p2.hp,
  });

  useEffect(() => {
    // Snap upward immediately on reset
    if (p1.hp > trailHp.p1 || p2.hp > trailHp.p2) {
      setTrailHp({ p1: p1.hp, p2: p2.hp });
      return;
    }
    if (p1.hp === trailHp.p1 && p2.hp === trailHp.p2) {
      return;
    }
    const timer = window.setTimeout(() => {
      setTrailHp({ p1: p1.hp, p2: p2.hp });
    }, 280);
    return () => window.clearTimeout(timer);
  }, [p1.hp, p2.hp, trailHp.p1, trailHp.p2]);

  const isEventFresh = event !== null && now - event.timestamp < 750;
  const isHitStop =
    event !== null &&
    now - event.timestamp < 75 &&
    (event.kind === 'hit' || event.kind === 'counter' || event.kind === 'ko');
  const isShake =
    isEventFresh &&
    (event.kind === 'hit' || event.kind === 'counter' || event.kind === 'ko');

  const p1HpPct = Math.max(0, Math.min(100, (p1.hp / p1.maxHp) * 100));
  const p2HpPct = Math.max(0, Math.min(100, (p2.hp / p2.maxHp) * 100));
  const p1TrailPct = Math.max(0, Math.min(100, (trailHp.p1 / p1.maxHp) * 100));
  const p2TrailPct = Math.max(0, Math.min(100, (trailHp.p2 / p2.maxHp) * 100));

  return (
    <section
      className={`battle-stage ${isShake ? 'stage-shake' : ''} ${
        isHitStop ? 'stage-hitstop' : ''
      }`}
      aria-label="Battle Arena"
    >
      {/* High-Contrast Esports Crimson/Obsidian Banner Band */}
      <div className="stage-crimson-band" aria-hidden="true" />
      <div className="stage-scanlines" aria-hidden="true" />

      {/* Background Esports Watermark */}
      <div className="stage-watermark" aria-hidden="true">
        {subjectMeta.watermark}
      </div>
      <div className="stage-grid-floor" aria-hidden="true" />

      {/* 60fps Canvas 2D VFX Overlay (sparks, slash arcs, shockwaves, hex shield) */}
      <BattleVfxCanvas event={event} />

      {/* Top HUD: Health Bars + VS Badge + Utility buttons */}
      <header className="hud-top">
        {/* P1 Health Block */}
        <div className="hud-fighter hud-p1">
          <div className="hud-name-row">
            <span className="hud-name">
              <span className="hud-tag tag-p1">P1</span> {p1.name}
            </span>
            <span className="hud-hp-num">
              {p1.hp}
              <small>/{p1.maxHp}</small>
            </span>
          </div>
          <div className="hp-bar-track">
            <div
              className="hp-bar-trail hp-trail-p1"
              style={{ width: `${p1TrailPct}%` }}
            />
            <div
              className="hp-bar-fill hp-fill-p1"
              style={{ width: `${p1HpPct}%` }}
            />
          </div>
          <div className="hud-status-row">
            {p1.combo > 1 && (
              <span className="combo-pill combo-p1">{p1.combo} HIT COMBO</span>
            )}
            {p1.hasShield && <span className="shield-pill">SHIELD READY</span>}
          </div>
        </div>

        {/* Center VS Badge & Controls */}
        <div className="hud-center">
          <div className="vs-badge">VS</div>
          <div className="hud-controls">
            <button
              type="button"
              className="mini-btn"
              onClick={onMenu}
              title="Back to Main Menu"
            >
              MENU
            </button>
            <button
              type="button"
              className="mini-btn"
              onClick={onToggleMute}
              title={muted ? 'Unmute SFX' : 'Mute SFX'}
            >
              {muted ? 'SFX OFF' : 'SFX ON'}
            </button>
            <button
              type="button"
              className="mini-btn"
              onClick={onReset}
              title="Restart match"
            >
              RESET
            </button>
          </div>
        </div>

        {/* P2 Health Block */}
        <div className="hud-fighter hud-p2">
          <div className="hud-name-row hud-name-row-p2">
            <span className="hud-hp-num">
              {p2.hp}
              <small>/{p2.maxHp}</small>
            </span>
            <span className="hud-name">
              {p2.name} <span className="hud-tag tag-p2">P2</span>
            </span>
          </div>
          <div className="hp-bar-track">
            <div
              className="hp-bar-trail hp-trail-p2"
              style={{ width: `${p2TrailPct}%` }}
            />
            <div
              className="hp-bar-fill hp-fill-p2"
              style={{ width: `${p2HpPct}%` }}
            />
          </div>
          <div className="hud-status-row hud-status-row-p2">
            {p2.hasShield && <span className="shield-pill">SHIELD READY</span>}
            {p2.combo > 1 && (
              <span className="combo-pill combo-p2">{p2.combo} HIT COMBO</span>
            )}
          </div>
        </div>
      </header>

      {/* Arena Fighters & VFX */}
      <div className="arena-floor">
        <div className="fighter-slot slot-left">
          <FighterAvatar
            playerId="p1"
            pose={p1.pose}
            hasShield={p1.hasShield}
            isVulnerable={now < p1.vulnerableUntil}
          />
          <div className="floor-nameplate nameplate-p1" aria-hidden="true">
            <span className="nameplate-code">01 //</span> {p1.name}
          </div>
          {isEventFresh && event.defender === 'p1' && event.damage > 0 && (
            <div
              key={event.id}
              className={`damage-popup ${
                event.kind === 'counter' ? 'damage-counter' : ''
              }`}
            >
              -{event.damage}
            </div>
          )}
        </div>

        {/* Energy Projectile VFX */}
        {isEventFresh &&
          (event.kind === 'hit' ||
            event.kind === 'counter' ||
            event.kind === 'block' ||
            event.kind === 'ko') && (
            <div
              key={`proj-${event.id}`}
              className={`projectile ${
                event.attacker === 'p1' ? 'proj-p1-to-p2' : 'proj-p2-to-p1'
              } ${event.kind === 'counter' ? 'proj-counter' : ''}`}
            />
          )}

        {/* Center Callout Banner (COUNTER! / BLOCK / K.O.) */}
        {isEventFresh && event.label && (
          <div
            key={`banner-${event.id}`}
            className={`callout-banner callout-${event.kind}`}
          >
            {event.label}
          </div>
        )}

        <div className="fighter-slot slot-right">
          <FighterAvatar
            playerId="p2"
            pose={p2.pose}
            hasShield={p2.hasShield}
            isVulnerable={now < p2.vulnerableUntil}
          />
          <div className="floor-nameplate nameplate-p2" aria-hidden="true">
            {p2.name} <span className="nameplate-code">// 02</span>
          </div>
          {isEventFresh && event.defender === 'p2' && event.damage > 0 && (
            <div
              key={event.id}
              className={`damage-popup ${
                event.kind === 'counter' ? 'damage-counter' : ''
              }`}
            >
              -{event.damage}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
