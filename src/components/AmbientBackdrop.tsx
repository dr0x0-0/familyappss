import React, { useEffect, useRef } from 'react';

interface AmbientBackdropProps {
  enabled: boolean;
  particleCount: number;
  speed: number;
  reducedMotion: boolean;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  accent: boolean;
}

export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({
  enabled,
  particleCount,
  speed,
  reducedMotion,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });

  const configRef = useRef({ enabled, particleCount, speed, reducedMotion });
  configRef.current = { enabled, particleCount, speed, reducedMotion };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: Particle[] = [];
    const ensureCount = (target: number) => {
      while (particles.length < target) {
        particles.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 0.00028,
          vy: (Math.random() - 0.5) * 0.00028,
          size: 1.5 + Math.random() * 2.2,
          accent: Math.random() > 0.35,
        });
      }
      if (particles.length > target) {
        particles.length = target;
      }
    };

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        pointerRef.current = {
          x: (e.clientX - rect.left) / rect.width,
          y: (e.clientY - rect.top) / rect.height,
          active: true,
        };
      } else {
        pointerRef.current.active = false;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(48, Math.max(4, now - lastTime));
      lastTime = now;

      const { enabled: isOn, particleCount: count, speed: spd, reducedMotion: rm } =
        configRef.current;

      const rect = canvas.getBoundingClientRect();
      const w = rect.width || 1200;
      const h = rect.height || 640;

      ctx.clearRect(0, 0, w, h);

      if (isOn && !rm && count > 0) {
        ensureCount(count);

        const styles = getComputedStyle(document.documentElement);
        const accentColor = styles.getPropertyValue('--fa-accent').trim() || '#C6A96A';
        const primaryColor = styles.getPropertyValue('--fa-primary').trim() || '#174D38';

        const stepScale = dt * 0.06 * spd;
        const ptr = pointerRef.current;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx * stepScale * 16;
          p.y += p.vy * stepScale * 16;

          if (p.x < 0) p.x += 1;
          if (p.x > 1) p.x -= 1;
          if (p.y < 0) p.y += 1;
          if (p.y > 1) p.y -= 1;

          if (ptr.active) {
            const dx = p.x - ptr.x;
            const dy = p.y - ptr.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 0.025 && distSq > 0.0001) {
              p.x += dx * 0.003 * spd;
              p.y += dy * 0.003 * spd;
            }
          }
        }

        // Draw constellation edges
        ctx.lineWidth = 0.85;
        for (let i = 0; i < particles.length; i++) {
          const a = particles[i];
          const ax = a.x * w;
          const ay = a.y * h;

          for (let j = i + 1; j < particles.length; j++) {
            const b = particles[j];
            const bx = b.x * w;
            const by = b.y * h;
            const dist = Math.hypot(ax - bx, ay - by);
            if (dist < 145) {
              ctx.globalAlpha = (1 - dist / 145) * 0.24;
              ctx.strokeStyle = a.accent ? accentColor : primaryColor;
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(bx, by);
              ctx.stroke();
            }
          }

          // Pointer link
          if (ptr.active) {
            const px = ptr.x * w;
            const py = ptr.y * h;
            const pDist = Math.hypot(ax - px, ay - py);
            if (pDist < 170) {
              ctx.globalAlpha = (1 - pDist / 170) * 0.36;
              ctx.strokeStyle = accentColor;
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(px, py);
              ctx.stroke();
            }
          }
        }

        // Draw geometric nodes (diamonds & dots)
        for (const p of particles) {
          const px = p.x * w;
          const py = p.y * h;
          ctx.globalAlpha = p.accent ? 0.55 : 0.42;
          ctx.fillStyle = p.accent ? accentColor : primaryColor;
          ctx.beginPath();
          if (p.accent) {
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(Math.PI / 4);
            ctx.fillRect(-p.size, -p.size, p.size * 2, p.size * 2);
            ctx.restore();
          } else {
            ctx.arc(px, py, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  if (!enabled || reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      data-testid="ambient-particles-canvas"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
};
