import React, { useState } from 'react';
import { motion } from 'motion/react';
import type { MotionConfig } from '../types/studio';

interface KineticBlockProps {
  children: React.ReactNode;
  motionConfig: MotionConfig;
  reducedMotion: boolean;
  replaySeed?: number;
  index?: number;
  isRtl?: boolean;
  enableTilt?: boolean;
  className?: string;
  as?: 'div' | 'article';
}

export const KineticBlock: React.FC<KineticBlockProps> = ({
  children,
  motionConfig,
  reducedMotion,
  replaySeed = 0,
  index = 0,
  isRtl = false,
  enableTilt = false,
  className = '',
  as = 'div',
}) => {
  const [tilt, setTilt] = useState<{ rx: number; ry: number; gx: number; gy: number; active: boolean }>({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
    active: false,
  });

  const canTilt =
    enableTilt &&
    motionConfig.tiltEnabled &&
    motionConfig.tiltAngle > 0 &&
    !reducedMotion;

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!canTilt || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const maxAngle = motionConfig.tiltAngle;
    const ry = (px - 0.5) * maxAngle * 1.4;
    const rx = -(py - 0.5) * maxAngle * 1.4;
    setTilt({
      rx: Number(rx.toFixed(2)),
      ry: Number(ry.toFixed(2)),
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handlePointerLeave = () => {
    if (!canTilt) return;
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const getInitial = () => {
    if (reducedMotion) return false as const;
    switch (motionConfig.entranceStyle) {
      case 'spring':
        return { opacity: 0, scale: 0.9, y: 24 };
      case 'flip3d':
        return { opacity: 0, rotateX: -16, y: 22, scale: 0.96 };
      case 'glide':
        return { opacity: 0, x: isRtl ? 32 : -32 };
      case 'blur':
        return { opacity: 0, filter: 'blur(8px)', y: 12 };
      case 'rise':
      default:
        return { opacity: 0, y: 20 };
    }
  };

  const getAnimateTarget = () => {
    if (reducedMotion) return { opacity: 1 };
    return {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      rotateX: canTilt && tilt.active ? tilt.rx : 0,
      rotateY: canTilt && tilt.active ? tilt.ry : 0,
      filter: 'blur(0px)',
    };
  };

  const duration = Number((0.34 / Math.max(0.4, motionConfig.speed)).toFixed(3));
  const delay = reducedMotion
    ? 0
    : Number((Math.min(index * 0.05, 0.22) / Math.max(0.4, motionConfig.speed)).toFixed(3));

  const transition =
    motionConfig.entranceStyle === 'spring'
      ? {
          type: 'spring' as const,
          stiffness: motionConfig.stiffness,
          damping: motionConfig.damping,
          delay,
        }
      : {
          duration,
          delay,
          ease: [0.16, 1, 0.3, 1] as const,
        };

  const Component = as === 'article' ? motion.article : motion.div;

  return (
    <Component
      key={`${motionConfig.entranceStyle}-${replaySeed}`}
      initial={getInitial()}
      whileInView={getAnimateTarget()}
      viewport={{ once: true, amount: 'some' }}
      animate={canTilt && tilt.active ? getAnimateTarget() : undefined}
      whileHover={
        reducedMotion
          ? undefined
          : {
              y: -5,
              transition: {
                type: 'spring',
                stiffness: motionConfig.stiffness,
                damping: motionConfig.damping,
              },
            }
      }
      transition={transition}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transformPerspective: 900,
        borderRadius: 'var(--fa-radius)',
      }}
      className={`relative ${className}`}
    >
      {canTilt && tilt.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-200"
          style={{
            background: `radial-gradient(240px circle at ${tilt.gx}% ${tilt.gy}%, color-mix(in srgb, var(--fa-accent) 16%, transparent), transparent 72%)`,
          }}
        />
      )}
      {children}
    </Component>
  );
};
