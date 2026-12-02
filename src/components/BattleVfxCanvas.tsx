import React, { useEffect, useRef } from 'react';
import { CombatEvent } from '../domain/types';

interface BattleVfxCanvasProps {
  event: CombatEvent | null;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
  lineWidth: number;
  isHex?: boolean;
}

interface SlashArc {
  x: number;
  y: number;
  radius: number;
  startAngle: number;
  endAngle: number;
  color: string;
  alpha: number;
  direction: 1 | -1;
}

interface AmbientMote {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  color: string;
  alpha: number;
}

export const BattleVfxCanvas: React.FC<BattleVfxCanvasProps> = ({ event }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>([]);
  const wavesRef = useRef<Shockwave[]>([]);
  const slashesRef = useRef<SlashArc[]>([]);
  const motesRef = useRef<AmbientMote[]>([]);
  const flashAlphaRef = useRef<number>(0);
  const flashColorRef = useRef<string>('#ffffff');
  const lastProcessedIdRef = useRef<number>(0);

  // Spawn combat VFX whenever a new CombatEvent arrives
  useEffect(() => {
    if (!event || event.id === lastProcessedIdRef.current) return;
    lastProcessedIdRef.current = event.id;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;

    const defenderX = event.defender === 'p1' ? width * 0.25 : width * 0.75;
    const defenderY = height * 0.58;
    const dir: 1 | -1 = event.attacker === 'p1' ? 1 : -1;

    const primaryColor =
      event.kind === 'counter'
        ? '#facc15'
        : event.attacker === 'p1'
          ? '#f43f5e'
          : '#06b6d4';

    if (event.kind === 'block') {
      wavesRef.current.push({
        x: defenderX,
        y: defenderY,
        radius: 26,
        maxRadius: 118,
        color: '#22d3ee',
        alpha: 0.95,
        lineWidth: 5,
        isHex: true,
      });

      for (let i = 0; i < 20; i += 1) {
        const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.3;
        const speed = 3 + Math.random() * 6;
        sparksRef.current.push({
          x: defenderX,
          y: defenderY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2.5 + Math.random() * 2.5,
          color: i % 2 === 0 ? '#67e8f9' : '#ffffff',
          alpha: 1,
          decay: 0.035 + Math.random() * 0.02,
        });
      }
      return;
    }

    if (event.kind === 'miss') {
      return;
    }

    // Hit / Counter / KO VFX
    const isHeavy = event.kind === 'counter' || event.kind === 'ko';
    flashAlphaRef.current = isHeavy ? 0.32 : 0.16;
    flashColorRef.current = isHeavy ? '#fef08a' : '#ffffff';

    // Impact shockwaves
    wavesRef.current.push({
      x: defenderX,
      y: defenderY,
      radius: 14,
      maxRadius: isHeavy ? 155 : 105,
      color: primaryColor,
      alpha: 0.95,
      lineWidth: isHeavy ? 6 : 4,
    });

    if (isHeavy) {
      wavesRef.current.push({
        x: defenderX,
        y: defenderY,
        radius: 8,
        maxRadius: 195,
        color: '#ffffff',
        alpha: 0.8,
        lineWidth: 3,
      });
    }

    // Glowing slash arc across target
    slashesRef.current.push({
      x: defenderX - dir * 18,
      y: defenderY,
      radius: isHeavy ? 88 : 66,
      startAngle: dir === 1 ? -0.95 : Math.PI - 0.95,
      endAngle: dir === 1 ? 0.95 : Math.PI + 0.95,
      color: primaryColor,
      alpha: 1,
      direction: dir,
    });

    // Directional sparks burst
    const sparkCount = isHeavy ? 38 : 24;
    for (let i = 0; i < sparkCount; i += 1) {
      const spread = (Math.random() - 0.5) * 1.9;
      const baseAngle = dir === 1 ? 0 : Math.PI;
      const angle = baseAngle + spread;
      const speed = (isHeavy ? 6 : 4) + Math.random() * (isHeavy ? 11 : 7);

      sparksRef.current.push({
        x: defenderX,
        y: defenderY + (Math.random() - 0.5) * 32,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 2,
        size: 2 + Math.random() * (isHeavy ? 4.5 : 3),
        color:
          i % 3 === 0
            ? '#ffffff'
            : isHeavy && i % 2 === 0
              ? '#facc15'
              : primaryColor,
        alpha: 1,
        decay: 0.028 + Math.random() * 0.025,
      });
    }
  }, [event]);

  // 60fps animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    const seedMotes = (w: number, h: number) => {
      if (motesRef.current.length > 0) return;
      for (let i = 0; i < 18; i += 1) {
        const isLeft = i % 2 === 0;
        motesRef.current.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -0.25 - Math.random() * 0.45,
          size: 1.2 + Math.random() * 2,
          color: isLeft ? '#fb7185' : '#67e8f9',
          alpha: 0.16 + Math.random() * 0.28,
        });
      }
    };

    const drawHexagon = (
      context: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      r: number
    ) => {
      context.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const px = cx + r * Math.cos(angle);
        const py = cy + r * Math.sin(angle);
        if (i === 0) context.moveTo(px, py);
        else context.lineTo(px, py);
      }
      context.closePath();
    };

    const render = () => {
      resize();
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      seedMotes(w, h);

      ctx.clearRect(0, 0, w, h);

      // Ambient drifting embers
      for (const m of motesRef.current) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -6) {
          m.y = h + 6;
          m.x = Math.random() * w;
        }
        ctx.save();
        ctx.globalAlpha = m.alpha;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Additive glow blending for combat VFX
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Impact screen flash
      if (flashAlphaRef.current > 0.01) {
        ctx.globalAlpha = flashAlphaRef.current;
        ctx.fillStyle = flashColorRef.current;
        ctx.fillRect(0, 0, w, h);
        flashAlphaRef.current *= 0.78;
      }

      // Shockwaves & Hex Shields
      wavesRef.current = wavesRef.current.filter((wave) => {
        wave.radius += (wave.maxRadius - wave.radius) * 0.22;
        wave.alpha -= 0.055;
        if (wave.alpha <= 0) return false;

        ctx.globalAlpha = wave.alpha;
        ctx.strokeStyle = wave.color;
        ctx.lineWidth = wave.lineWidth * wave.alpha;
        ctx.shadowColor = wave.color;
        ctx.shadowBlur = 16;

        if (wave.isHex) {
          drawHexagon(ctx, wave.x, wave.y, wave.radius);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        return true;
      });

      // Slash Arcs
      slashesRef.current = slashesRef.current.filter((slash) => {
        slash.alpha -= 0.075;
        slash.radius += 3.5;
        if (slash.alpha <= 0) return false;

        ctx.globalAlpha = slash.alpha;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 7 * slash.alpha;
        ctx.lineCap = 'round';
        ctx.shadowColor = slash.color;
        ctx.shadowBlur = 22;

        ctx.beginPath();
        ctx.arc(
          slash.x,
          slash.y,
          slash.radius,
          slash.startAngle,
          slash.endAngle
        );
        ctx.stroke();
        return true;
      });

      // Directional Sparks
      sparksRef.current = sparksRef.current.filter((spark) => {
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.vx *= 0.91;
        spark.vy = spark.vy * 0.91 + 0.14;
        spark.alpha -= spark.decay;
        if (spark.alpha <= 0) return false;

        ctx.globalAlpha = spark.alpha;
        ctx.strokeStyle = spark.color;
        ctx.lineWidth = spark.size;
        ctx.lineCap = 'round';
        ctx.shadowColor = spark.color;
        ctx.shadowBlur = 10;

        ctx.beginPath();
        ctx.moveTo(spark.x, spark.y);
        ctx.lineTo(spark.x - spark.vx * 2.2, spark.y - spark.vy * 2.2);
        ctx.stroke();
        return true;
      });

      ctx.restore();
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return <canvas ref={canvasRef} className="vfx-canvas" aria-hidden="true" />;
};
