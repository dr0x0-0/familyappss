import React, { useEffect, useRef } from 'react';
import type {
  CommandMotionConfig,
  PerformanceMode,
} from '../../types/commandCenter';
import type { InteractiveEffectId } from '../../types/creativeStudio';
import { scaleMotionForPerformance } from '../../data/commandCenterData';
import { hexToRgba } from '../../utils/colorIntelligence';

interface CommandMotionCanvasProps {
  motion: CommandMotionConfig;
  isDark: boolean;
  primaryHex: string;
  accentHex: string;
  secondaryHex?: string;
  backgroundIntensity: number; // 0 - 100
  performanceMode: PerformanceMode;
  osReducedMotion: boolean;
  focusModeActive: boolean;
  zenModeActive?: boolean;
  interactiveEffects?: InteractiveEffectId[];
  disableCursorInteractions?: boolean;
  pauseWhenTabInactive?: boolean;
  previewMode?: boolean;
}

interface NodeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  layer: number;
  sides: number;
  rot: number;
  rotSpeed: number;
}

interface TrailDot {
  x: number;
  y: number;
  life: number;
}

export const CommandMotionCanvas: React.FC<CommandMotionCanvasProps> = ({
  motion,
  isDark,
  primaryHex,
  accentHex,
  secondaryHex = '#2B6E52',
  backgroundIntensity,
  performanceMode,
  osReducedMotion,
  focusModeActive,
  zenModeActive = false,
  interactiveEffects = [],
  disableCursorInteractions = false,
  pauseWhenTabInactive = true,
  previewMode = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; px: number; py: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    px: 0,
    py: 0,
    active: false,
  });

  const scaled = scaleMotionForPerformance(
    motion,
    performanceMode,
    osReducedMotion,
    focusModeActive || zenModeActive
  );

  const allowPointer =
    !disableCursorInteractions &&
    !osReducedMotion &&
    performanceMode !== 'reduced' &&
    (scaled.allowCursor ||
      interactiveEffects.includes('cursor_spotlight') ||
      interactiveEffects.includes('liquid_cursor_trail') ||
      interactiveEffects.includes('interactive_particles'));

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let pausedByTab = pauseWhenTabInactive && document.hidden;
    let pausedByVisibility = false;
    let lastFrameTime = performance.now();
    const targetFps = performanceMode === 'efficient' ? 24 : performanceMode === 'balanced' ? 42 : 60;
    const frameInterval = 1000 / targetFps;
    const trail: TrailDot[] = [];

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, performanceMode === 'premium' ? 1.75 : 1.25);
      width = Math.max(160, Math.floor(rect.width));
      height = Math.max(120, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        pausedByVisibility = !entries[0]?.isIntersecting;
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const onVisibility = () => {
      pausedByTab = pauseWhenTabInactive && document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onPointerMove = (e: PointerEvent) => {
      if (!allowPointer) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      pointerRef.current = {
        x: Math.max(0, Math.min(1, px / rect.width)),
        y: Math.max(0, Math.min(1, py / rect.height)),
        px,
        py,
        active: true,
      };
      if (interactiveEffects.includes('liquid_cursor_trail')) {
        trail.push({ x: px, y: py, life: 1 });
        if (trail.length > 20) trail.shift();
      }
    };

    if (allowPointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    const baseCount = previewMode ? 28 : 56;
    const count = Math.round(baseCount * Math.max(0.18, scaled.effectiveParticleRatio || 0.35));
    const nodes: NodeParticle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      r: 1.4 + Math.random() * 2.5,
      phase: Math.random() * Math.PI * 2,
      layer: 0.3 + (idx % 4) * 0.25,
      sides: 3 + (idx % 4),
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.014,
    }));

    const zenDampen = zenModeActive ? 0.45 : 1;
    const intensityFactor =
      Math.max(0.08, (motion.intensity / 100) * (backgroundIntensity / 100)) * zenDampen;
    const moveFactor = (motion.backgroundMovement / 100) * scaled.effectiveSpeed * zenDampen;
    const glowAlpha = scaled.allowGlow ? (motion.glowIntensity / 100) * (isDark ? 0.24 : 0.15) : 0.05;

    const preset = motion.presetId;

    const drawFrame = (now: number, staticOnce = false) => {
      const elapsed = now - lastFrameTime;
      if (!staticOnce && elapsed < frameInterval) {
        rafId = window.requestAnimationFrame((t) => drawFrame(t, false));
        return;
      }
      lastFrameTime = now;
      ctx.clearRect(0, 0, width, height);

      if (!scaled.allowCanvas && !staticOnce) return;

      const t = now * 0.001 * Math.max(0.12, moveFactor);
      const pxOff = allowPointer ? (pointerRef.current.x - 0.5) * (motion.parallaxStrength * 0.55) : 0;
      const pyOff = allowPointer ? (pointerRef.current.y - 0.5) * (motion.parallaxStrength * 0.55) : 0;

      // ---------------------------------------------------------------------
      // Engine Family A: Radial Mist, Nebula, Forest Light & Fog
      // ---------------------------------------------------------------------
      if (
        preset === 'emerald_atmosphere' ||
        preset === 'ambient_nature' ||
        preset === 'forest_light' ||
        preset === 'soft_nebula'
      ) {
        const orbs = preset === 'soft_nebula' ? 4 : 3;
        for (let i = 0; i < orbs; i++) {
          const cx = width * (0.2 + i * 0.26) + Math.sin(t * 0.42 + i * 1.9) * 65 + pxOff * (i + 1) * 0.3;
          const cy = height * (0.25 + (i % 2) * 0.44) + Math.cos(t * 0.36 + i) * 48 + pyOff * (i + 1) * 0.3;
          const rad = Math.min(width, height) * (preset === 'soft_nebula' ? 0.46 : 0.36 + i * 0.05);
          const color = i % 3 === 0 ? primaryHex : i % 3 === 1 ? accentHex : secondaryHex;
          const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
          g.addColorStop(0, hexToRgba(color, glowAlpha * intensityFactor * 1.15));
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, width, height);
        }

        if (preset === 'forest_light' || preset === 'ambient_nature') {
          ctx.save();
          ctx.globalAlpha = 0.085 * intensityFactor;
          ctx.fillStyle = accentHex;
          for (let b = 0; b < 3; b++) {
            const xStart = width * (0.14 + b * 0.32) + Math.sin(t * 0.28 + b) * 32;
            ctx.beginPath();
            ctx.moveTo(xStart, 0);
            ctx.lineTo(xStart + 95, 0);
            ctx.lineTo(xStart - 135, height);
            ctx.lineTo(xStart - 220, height);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }
      } else if (
        preset === 'aurora_flow' ||
        preset === 'organic_drift' ||
        preset === 'flowing_silk' ||
        preset === 'light_waves' ||
        preset === 'chromatic_waves'
      ) {
        const bands = preset === 'chromatic_waves' || preset === 'flowing_silk' ? 4 : 3;
        for (let band = 0; band < bands; band++) {
          ctx.beginPath();
          const baseY = height * (0.22 + band * 0.19) + pyOff * 0.35;
          if (preset === 'light_waves') {
            for (let x = 0; x <= width; x += 18) {
              const y =
                baseY +
                Math.sin(x * 0.008 + t * (0.8 + band * 0.22) + band * 1.1) * 34 * intensityFactor;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = hexToRgba(
              band % 2 === 0 ? primaryHex : accentHex,
              (isDark ? 0.3 : 0.22) * intensityFactor
            );
            ctx.lineWidth = 1.8;
            ctx.stroke();
          } else {
            ctx.moveTo(0, height);
            for (let x = 0; x <= width; x += 24) {
              const freq = preset === 'organic_drift' ? 0.0038 : 0.0055;
              const y =
                baseY +
                Math.sin(x * freq + t * (0.55 + band * 0.18) + band) * 48 * intensityFactor +
                Math.cos(x * 0.009 - t * 0.36) * 22;
              ctx.lineTo(x, y);
            }
            ctx.lineTo(width, height);
            ctx.closePath();
            const c =
              preset === 'chromatic_waves'
                ? band === 0
                  ? primaryHex
                  : band === 1
                  ? accentHex
                  : band === 2
                  ? secondaryHex
                  : '#38BDF8'
                : band % 2 === 1
                ? accentHex
                : primaryHex;
            ctx.fillStyle = hexToRgba(c, (isDark ? 0.11 : 0.075) * intensityFactor);
            ctx.fill();
          }
        }
      } else if (preset === 'atmospheric_fog') {
        for (let s = 0; s < 5; s++) {
          const y = height * (0.14 + s * 0.18) + Math.sin(t * 0.3 + s) * 16;
          const xShift = ((t * (18 + s * 8)) % (width * 0.4)) - width * 0.2;
          const g = ctx.createLinearGradient(xShift, y, xShift + width * 0.85, y + 60);
          g.addColorStop(0, 'rgba(0,0,0,0)');
          g.addColorStop(0.5, hexToRgba(s % 2 === 0 ? primaryHex : accentHex, 0.11 * intensityFactor));
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, y - 40, width, 120);
        }
      } else if (preset === 'liquid_motion' || preset === 'liquid_glass') {
        for (let i = 0; i < 4; i++) {
          const cx = width * (0.2 + i * 0.22) + Math.sin(t * 0.55 + i * 1.6) * 65 + pxOff * 0.5;
          const cy = height * (0.35 + (i % 2) * 0.3) + Math.cos(t * 0.5 + i * 1.4) * 48 + pyOff * 0.5;
          const rx = 125 + Math.sin(t + i) * 28;
          const ry = 86 + Math.cos(t * 0.85 + i) * 24;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.18 * (i % 2 === 0 ? 1 : -1));
          const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, rx);
          grad.addColorStop(0, hexToRgba(i % 2 === 0 ? accentHex : primaryHex, 0.17 * intensityFactor));
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = hexToRgba(accentHex, 0.18 * intensityFactor);
          ctx.lineWidth = 1.1;
          ctx.stroke();
          ctx.restore();
        }
      } else if (preset === 'ambient_shimmer') {
        const sweepX = ((t * 140) % (width + 420)) - 210;
        const grad = ctx.createLinearGradient(sweepX, 0, sweepX + 260, height);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.5, hexToRgba(accentHex, (isDark ? 0.16 : 0.12) * intensityFactor));
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        ctx.strokeStyle = hexToRgba(primaryHex, 0.06 * intensityFactor);
        ctx.lineWidth = 1;
        for (let gx = 0; gx < width; gx += 48) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, height);
          ctx.stroke();
        }
      } else if (
        preset === 'abstract_rings' ||
        preset === 'geometric_motion' ||
        preset === 'spatial_grid' ||
        preset === 'cinematic_depth'
      ) {
        const cx = width * 0.5 + pxOff;
        const cy = height * 0.5 + pyOff;
        if (preset === 'spatial_grid' || preset === 'cinematic_depth') {
          ctx.save();
          ctx.strokeStyle = hexToRgba(primaryHex, (isDark ? 0.18 : 0.11) * intensityFactor);
          ctx.lineWidth = 1;
          const horizonY = height * 0.42 + pyOff * 0.25;
          for (let line = -6; line <= 6; line++) {
            ctx.beginPath();
            ctx.moveTo(cx + line * 22, horizonY);
            ctx.lineTo(cx + line * 165, height);
            ctx.stroke();
          }
          for (let h = 1; h <= 6; h++) {
            const y = horizonY + Math.pow(h / 6, 1.7) * (height - horizonY);
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
          }
          ctx.restore();
        }
        if (preset !== 'spatial_grid') {
          const ringCount = preset === 'abstract_rings' ? 5 : 4;
          for (let r = 1; r <= ringCount; r++) {
            const radius = Math.min(width, height) * (0.12 * r) + Math.sin(t + r) * 6;
            ctx.beginPath();
            const start = t * 0.18 * (r % 2 === 0 ? 1 : -1);
            ctx.arc(cx, cy, radius, start, start + Math.PI * 1.45);
            ctx.strokeStyle = hexToRgba(
              r % 2 === 0 ? accentHex : primaryHex,
              (isDark ? 0.24 : 0.15) * intensityFactor
            );
            ctx.lineWidth = 1.25;
            ctx.stroke();
          }
        }
      } else if (preset === 'dynamic_mesh') {
        const cols = 7;
        const rows = 4;
        const dx = width / (cols - 1);
        const dy = height / (rows - 1);
        ctx.strokeStyle = hexToRgba(primaryHex, (isDark ? 0.22 : 0.14) * intensityFactor);
        ctx.lineWidth = 1;
        const pts: Array<Array<{ x: number; y: number }>> = [];
        for (let r = 0; r < rows; r++) {
          const rowArr: Array<{ x: number; y: number }> = [];
          for (let c = 0; c < cols; c++) {
            rowArr.push({
              x: c * dx + Math.sin(t * 0.9 + r + c) * 14 * intensityFactor + pxOff * 0.3,
              y: r * dy + Math.cos(t * 0.8 + c * 1.2) * 14 * intensityFactor + pyOff * 0.3,
            });
          }
          pts.push(rowArr);
        }
        for (let r = 0; r < rows - 1; r++) {
          for (let c = 0; c < cols - 1; c++) {
            const p0 = pts[r][c];
            const p1 = pts[r][c + 1];
            const p2 = pts[r + 1][c];
            const p3 = pts[r + 1][c + 1];
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.lineTo(p3.x, p3.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.closePath();
            ctx.stroke();
          }
        }
      } else if (preset === 'minimal_ambient' || preset === 'minimal_motion') {
        const pulse = 0.06 + 0.04 * Math.sin(t * 0.8);
        ctx.fillStyle = hexToRgba(primaryHex, pulse);
        for (let gx = 18; gx < width; gx += 34) {
          for (let gy = 18; gy < height; gy += 34) {
            ctx.fillRect(gx, gy, 1.5, 1.5);
          }
        }
      }

      // ---------------------------------------------------------------------
      // Particle / Polygon / Constellation / Neural / Deep Space Layer
      // ---------------------------------------------------------------------
      const needsNodes =
        preset === 'particle_universe' ||
        preset === 'neural_network' ||
        preset === 'digital_constellation' ||
        preset === 'floating_geometry' ||
        preset === 'deep_space' ||
        preset === 'developer_matrix' ||
        preset === 'emerald_atmosphere' ||
        preset === 'forest_light' ||
        interactiveEffects.includes('interactive_particles');

      if (needsNodes) {
        const speedScalar = scaled.effectiveSpeed * (0.35 + motion.intensity / 130) * zenDampen;
        for (let i = 0; i < nodes.length; i++) {
          const p = nodes[i];
          if (!staticOnce) {
            if (preset === 'deep_space') {
              p.x -= (0.4 + p.layer * 0.9) * speedScalar;
              if (p.x < -8) {
                p.x = width + 8;
                p.y = Math.random() * height;
              }
            } else {
              p.x += p.vx * speedScalar;
              p.y += p.vy * speedScalar;
              p.rot += p.rotSpeed * speedScalar;
              if (p.x < 0) p.x = width;
              if (p.x > width) p.x = 0;
              if (p.y < 0) p.y = height;
              if (p.y > height) p.y = 0;
            }
          }

          let drawX = p.x + pxOff * p.layer;
          let drawY = p.y + pyOff * p.layer;

          // Interactive cursor particle gentle repulsion
          if (allowPointer && pointerRef.current.active && interactiveEffects.includes('interactive_particles')) {
            const dx = drawX - pointerRef.current.px;
            const dy = drawY - pointerRef.current.py;
            const dist = Math.hypot(dx, dy);
            if (dist < 110 && dist > 1) {
              const push = (1 - dist / 110) * 18;
              drawX += (dx / dist) * push;
              drawY += (dy / dist) * push;
            }
          }

          if (preset === 'floating_geometry') {
            ctx.save();
            ctx.translate(drawX, drawY);
            ctx.rotate(p.rot);
            const size = 8 + p.r * 3;
            ctx.beginPath();
            for (let s = 0; s < p.sides; s++) {
              const ang = (s / p.sides) * Math.PI * 2;
              const vx = Math.cos(ang) * size;
              const vy = Math.sin(ang) * size;
              if (s === 0) ctx.moveTo(vx, vy);
              else ctx.lineTo(vx, vy);
            }
            ctx.closePath();
            ctx.strokeStyle = hexToRgba(i % 2 === 0 ? accentHex : primaryHex, 0.25 * intensityFactor);
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.restore();
          } else {
            ctx.beginPath();
            ctx.arc(drawX, drawY, p.r, 0, Math.PI * 2);
            const alpha = (0.3 + 0.24 * Math.sin(t * 1.4 + p.phase)) * intensityFactor;
            ctx.fillStyle = hexToRgba(i % 4 === 0 ? accentHex : primaryHex, isDark ? alpha * 1.25 : alpha);
            ctx.fill();
          }

          if (preset === 'neural_network' || preset === 'digital_constellation' || preset === 'particle_universe') {
            const maxDist = preset === 'neural_network' ? 120 : preset === 'digital_constellation' ? 105 : 82;
            for (let j = i + 1; j < nodes.length; j++) {
              const q = nodes[j];
              const qx = q.x + pxOff * q.layer;
              const qy = q.y + pyOff * q.layer;
              const d = Math.hypot(drawX - qx, drawY - qy);
              if (d < maxDist) {
                ctx.beginPath();
                ctx.moveTo(drawX, drawY);
                ctx.lineTo(qx, qy);
                ctx.strokeStyle = hexToRgba(
                  (i + j) % 5 === 0 ? accentHex : primaryHex,
                  (1 - d / maxDist) * (isDark ? 0.24 : 0.14) * intensityFactor
                );
                ctx.lineWidth = 0.85;
                ctx.stroke();
              }
            }
          }
        }
      }

      // ---------------------------------------------------------------------
      // Interactive Cursor Spotlight & Liquid Trail Overlay
      // ---------------------------------------------------------------------
      if (allowPointer && pointerRef.current.active && interactiveEffects.includes('cursor_spotlight')) {
        const sx = pointerRef.current.px;
        const sy = pointerRef.current.py;
        const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, 210);
        g.addColorStop(0, hexToRgba(accentHex, isDark ? 0.14 : 0.09));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      if (allowPointer && interactiveEffects.includes('liquid_cursor_trail') && trail.length > 1) {
        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].life -= 0.045;
          if (trail[i].life <= 0) {
            trail.splice(i, 1);
            continue;
          }
          const dot = trail[i];
          ctx.beginPath();
          ctx.arc(dot.x, dot.y, 4 * dot.life, 0, Math.PI * 2);
          ctx.fillStyle = hexToRgba(accentHex, dot.life * 0.28);
          ctx.fill();
        }
      }

      if (!staticOnce && !pausedByTab && !pausedByVisibility && scaled.allowCanvas) {
        rafId = window.requestAnimationFrame((nextT) => drawFrame(nextT, false));
      }
    };

    if (scaled.allowCanvas && !pausedByTab) {
      rafId = window.requestAnimationFrame((nextT) => drawFrame(nextT, false));
    } else {
      drawFrame(performance.now(), true);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [
    motion,
    isDark,
    primaryHex,
    accentHex,
    secondaryHex,
    backgroundIntensity,
    performanceMode,
    osReducedMotion,
    focusModeActive,
    zenModeActive,
    allowPointer,
    pauseWhenTabInactive,
    interactiveEffects,
    previewMode,
    scaled.allowCanvas,
    scaled.allowGlow,
    scaled.effectiveParticleRatio,
    scaled.effectiveSpeed,
  ]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={
        previewMode
          ? 'absolute inset-0 pointer-events-none overflow-hidden rounded-[inherit]'
          : 'fixed inset-0 pointer-events-none z-0 overflow-hidden'
      }
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
