import React, { useEffect, useRef } from 'react';

interface SnowCanvasProps {
  enabled: boolean;
  tintHex?: string;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vxBase: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  opacity: number;
}

const MAX_FLAKES = 96;
const PILE_BINS = 56;
const MAX_PILE_HEIGHT = 15;

export const SnowCanvas: React.FC<SnowCanvasProps> = ({ enabled, tintHex = '#FFFFFF' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tintRef = useRef(tintHex);
  tintRef.current = tintHex;

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const makeFlake = (randomY: boolean): Snowflake => {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12 - Math.random() * 40,
        r: 1.2 + depth * 2.5,
        vy: 0.45 + depth * 1.15,
        vxBase: (Math.random() - 0.5) * 0.28,
        swayAmp: 0.25 + depth * 0.75,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.38 + depth * 0.58,
      };
    };

    const flakes: Snowflake[] = Array.from({ length: MAX_FLAKES }, () => makeFlake(true));

    // Snow pile resting on top of the Dynamic Island
    const pile = new Float32Array(PILE_BINS);
    let lastIslandW = 0;
    let lastIslandTop = 0;

    // Seed a crisp multi-bump snowdrift cap so it reads clearly right away
    const seedGentleCap = () => {
      for (let i = 0; i < PILE_BINS; i++) {
        const u = i / (PILE_BINS - 1);
        const edgeFade = Math.sin(u * Math.PI);
        pile[i] = Math.pow(edgeFade, 0.58) * (5.6 + Math.sin(u * 13) * 1.1 + Math.cos(u * 23) * 0.45);
      }
    };
    seedGentleCap();

    let rafId = 0;
    let tick = 0;

    const depositSnow = (normX: number, amount: number) => {
      const center = Math.round(normX * (PILE_BINS - 1));
      const spread = 3;
      for (let k = -spread; k <= spread; k++) {
        const idx = center + k;
        if (idx < 0 || idx >= PILE_BINS) continue;
        const u = idx / (PILE_BINS - 1);
        const edgeFade = Math.sin(u * Math.PI);
        const maxHere = MAX_PILE_HEIGHT * Math.pow(edgeFade, 0.55);
        const weight = 1 - Math.abs(k) / (spread + 1);
        pile[idx] = Math.min(maxHere, pile[idx] + amount * weight);
      }
    };

    const smoothPile = () => {
      for (let i = 1; i < PILE_BINS - 1; i++) {
        const avg = (pile[i - 1] + pile[i] * 2 + pile[i + 1]) * 0.25;
        pile[i] = avg;
      }
    };

    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      const islandEl = document.querySelector('[data-testid="dynamic-island"]');
      const rect = islandEl ? islandEl.getBoundingClientRect() : null;

      // Smoothly adapt pile when Dynamic Island toggles expanded <-> collapsed
      if (rect && rect.width > 40) {
        if (Math.abs(rect.width - lastIslandW) > 36 || Math.abs(rect.top - lastIslandTop) > 24) {
          seedGentleCap();
        }
        lastIslandW = rect.width;
        lastIslandTop = rect.top;
      }

      const isNotchFlush = Boolean(rect && rect.top < 12);
      const insetX = rect ? Math.min(26, rect.width * 0.08) : 0;
      const capLeft = rect ? rect.left + insetX : 0;
      const capRight = rect ? rect.right - insetX : 0;
      const capWidth = Math.max(0, capRight - capLeft);
      const capBaseY = rect ? rect.top + 1 : 0;

      // Slightly settle snow over time for natural crispness
      if (tick % 4 === 0) {
        smoothPile();
      }

      // Draw accumulated snowdrift cap resting cleanly above the top edge of floating Dynamic Island,
      // or a delicate frost rim along the bottom edge when docked flush as a Notch.
      if (rect && capWidth > 32 && !isNotchFlush) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(capLeft, capBaseY + 0.5);
        for (let i = 0; i < PILE_BINS; i++) {
          const u = i / (PILE_BINS - 1);
          const px = capLeft + u * capWidth;
          const py = capBaseY - pile[i];
          ctx.lineTo(px, py);
        }
        ctx.lineTo(capRight, capBaseY + 0.5);
        ctx.closePath();
        ctx.fillStyle = tintRef.current;
        ctx.globalAlpha = 0.96;
        ctx.fill();

        // Crisp subtle ice-blue bottom rim
        ctx.beginPath();
        ctx.moveTo(capLeft + 3, capBaseY);
        ctx.lineTo(capRight - 3, capBaseY);
        ctx.strokeStyle = '#BFDDF5';
        ctx.lineWidth = 1.2;
        ctx.globalAlpha = 0.7;
        ctx.stroke();
        ctx.restore();
      } else if (rect && capWidth > 32 && isNotchFlush) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(rect.left + 20, rect.bottom - 0.5);
        ctx.lineTo(rect.right - 20, rect.bottom - 0.5);
        ctx.strokeStyle = '#DCEEFF';
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.65;
        ctx.stroke();
        ctx.restore();
      }

      // Update & draw snowflakes
      ctx.fillStyle = tintRef.current;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy;
        f.x += f.vxBase + Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp;

        if (f.x < -12) f.x = width + 10;
        if (f.x > width + 12) f.x = -10;

        // Collision with top edge of floating Dynamic Island
        if (
          rect &&
          !isNotchFlush &&
          capWidth > 32 &&
          f.x >= capLeft &&
          f.x <= capRight
        ) {
          const normX = (f.x - capLeft) / capWidth;
          const binIdx = Math.min(PILE_BINS - 1, Math.max(0, Math.round(normX * (PILE_BINS - 1))));
          const surfaceY = capBaseY - pile[binIdx];
          if (f.y >= surfaceY - 1 && f.y <= capBaseY + 10) {
            depositSnow(normX, f.r * 0.34);
            flakes[i] = makeFlake(false);
            continue;
          }
        }

        if (f.y > height + 12) {
          flakes[i] = makeFlake(false);
          continue;
        }

        ctx.globalAlpha = f.opacity;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      data-testid="snow-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[52]"
    />
  );
};
