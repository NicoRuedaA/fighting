import React, { useEffect, useState } from 'react';
import { FighterPose, PlayerId } from '../domain/types';

interface FighterAvatarProps {
  playerId: PlayerId;
  pose: FighterPose;
  hasShield: boolean;
  isVulnerable: boolean;
}

const BASE = import.meta.env.BASE_URL;

const IDLE_FRAMES: Record<PlayerId, [string, string]> = {
  p1: [`${BASE}sprites/astra.png`, `${BASE}sprites/astra_idle_2.png`],
  p2: [`${BASE}sprites/gale.png`, `${BASE}sprites/gale_idle_2.png`],
};

const POSE_SPRITES: Record<PlayerId, Record<Exclude<FighterPose, 'idle'>, string>> = {
  p1: {
    attack: `${BASE}sprites/astra_attack.png`,
    hit: `${BASE}sprites/astra_hit.png`,
    block: `${BASE}sprites/astra.png`,
    ko: `${BASE}sprites/astra_hit.png`,
  },
  p2: {
    attack: `${BASE}sprites/gale_attack.png`,
    hit: `${BASE}sprites/gale_hit.png`,
    block: `${BASE}sprites/gale.png`,
    ko: `${BASE}sprites/gale_hit.png`,
  },
};

const ALL_SPRITE_URLS = Array.from(
  new Set([
    ...IDLE_FRAMES.p1,
    ...IDLE_FRAMES.p2,
    ...Object.values(POSE_SPRITES.p1),
    ...Object.values(POSE_SPRITES.p2),
  ])
);

let spritesPreloaded = false;

export const FighterAvatar: React.FC<FighterAvatarProps> = ({
  playerId,
  pose,
  hasShield,
  isVulnerable,
}) => {
  const [idleFrame, setIdleFrame] = useState<0 | 1>(playerId === 'p1' ? 0 : 1);

  useEffect(() => {
    if (spritesPreloaded) return;
    spritesPreloaded = true;
    ALL_SPRITE_URLS.forEach((url) => {
      const img = new Image();
      img.src = url;
    });
  }, []);

  // 2-frame arcade breathing/wind idle loop (slightly offset between P1 & P2)
  useEffect(() => {
    if (pose !== 'idle') return;
    const intervalMs = playerId === 'p1' ? 420 : 460;
    const timer = window.setInterval(() => {
      setIdleFrame((prev) => (prev === 0 ? 1 : 0));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [pose, playerId]);

  const isP1 = playerId === 'p1';
  const primary = isP1 ? '#f43f5e' : '#06b6d4';
  const accentGlow = isP1
    ? 'rgba(244, 63, 94, 0.55)'
    : 'rgba(6, 182, 212, 0.55)';

  const spriteSrc =
    pose === 'idle'
      ? IDLE_FRAMES[playerId][idleFrame]
      : POSE_SPRITES[playerId][pose];
  const idleSrc = IDLE_FRAMES[playerId][0];
  const spriteAlt = isP1 ? 'SOL Fighter' : 'OPUS Fighter';

  return (
    <div
      className={`fighter-wrap ${isP1 ? 'fighter-p1' : 'fighter-p2'} pose-${pose}`}
      data-testid={`fighter-${playerId}`}
    >
      {/* Ground energy ring */}
      <div
        className="fighter-shadow"
        style={{
          boxShadow: `0 0 28px ${accentGlow}`,
          borderColor: primary,
        }}
      />

      {/* Afterimage ghost visible during attack lunge */}
      {pose === 'attack' && (
        <img
          src={idleSrc}
          alt=""
          aria-hidden="true"
          className="fighter-sprite fighter-afterimage"
          draggable={false}
        />
      )}

      {/* Main anime character sprite */}
      <img
        src={spriteSrc}
        alt={spriteAlt}
        className="fighter-sprite"
        draggable={false}
      />

      {/* Active Shield Ring */}
      {(hasShield || pose === 'block') && (
        <div
          className={`hex-shield ${pose === 'block' ? 'hex-shield-flash' : ''}`}
        >
          <svg viewBox="0 0 120 120" className="hex-shield-svg">
            <polygon
              points="60,6 108,33 108,87 60,114 12,87 12,33"
              fill="rgba(6, 182, 212, 0.16)"
              stroke="#22d3ee"
              strokeWidth="4"
            />
          </svg>
          {pose === 'block' && <span className="block-label">BLOCK</span>}
        </div>
      )}

      {/* Vulnerable / Guard Open indicator */}
      {isVulnerable && pose !== 'ko' && (
        <div className="vulnerable-tag">OPEN!</div>
      )}
    </div>
  );
};
