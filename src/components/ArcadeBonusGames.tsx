import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Cpu,
  Play,
  RotateCcw,
  Target,
  Trophy,
  Undo2,
  Users,
  Zap,
} from 'lucide-react';
import type { Language } from '../types/ecosystem';
import { playGameTone } from '../utils/sound';

// ---------------------------------------------------------------------------
// Shared Storage Helpers
// ---------------------------------------------------------------------------
export const BEST_2048_KEY = 'fa_best_arcade_2048';
export const BEST_REFLEX_KEY = 'fa_best_arcade_reflex';
export const BEST_TTT_STREAK_KEY = 'fa_best_arcade_ttt';

function readBest(key: string): number {
  try {
    const val = Number(window.localStorage.getItem(key) || 0);
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

function writeBest(key: string, val: number): void {
  try {
    window.localStorage.setItem(key, String(val));
  } catch {
    // Ignore storage restriction
  }
}

interface SharedGameProps {
  lang: Language;
  muted: boolean;
  reducedMotion: boolean;
  onTrackGameStart?: () => void;
  onBestUpdated?: () => void;
}

// ===========================================================================
// GAME 6: 2048 GOLD FUSION
// ===========================================================================
type Grid4x4 = number[][];
type Dir2048 = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

function emptyGrid(): Grid4x4 {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
}

function cloneGrid(g: Grid4x4): Grid4x4 {
  return g.map((r) => [...r]);
}

function spawnTile(grid: Grid4x4): Grid4x4 {
  const empty: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      if (grid[r][c] === 0) empty.push({ r, c });
    }
  }
  if (empty.length === 0) return grid;
  const pick = empty[Math.floor(Math.random() * empty.length)];
  const next = cloneGrid(grid);
  next[pick.r][pick.c] = Math.random() < 0.88 ? 2 : 4;
  return next;
}

function createInitial2048(): Grid4x4 {
  return spawnTile(spawnTile(emptyGrid()));
}

function slideRowLeft(row: number[]): { row: number[]; gained: number; moved: boolean } {
  const compact = row.filter((v) => v !== 0);
  const merged: number[] = [];
  let gained = 0;
  let i = 0;
  while (i < compact.length) {
    if (i + 1 < compact.length && compact[i] === compact[i + 1]) {
      const val = compact[i] * 2;
      merged.push(val);
      gained += val;
      i += 2;
    } else {
      merged.push(compact[i]);
      i += 1;
    }
  }
  while (merged.length < 4) merged.push(0);
  const moved = merged.some((v, idx) => v !== row[idx]);
  return { row: merged, gained, moved };
}

function applyMove2048(grid: Grid4x4, dir: Dir2048): { next: Grid4x4; gained: number; moved: boolean } {
  let work = cloneGrid(grid);
  let totalGained = 0;
  let anyMoved = false;

  const rotateCW = (g: Grid4x4): Grid4x4 => {
    const res = emptyGrid();
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        res[c][3 - r] = g[r][c];
      }
    }
    return res;
  };

  const rotations = dir === 'LEFT' ? 0 : dir === 'DOWN' ? 1 : dir === 'RIGHT' ? 2 : 3;
  for (let i = 0; i < rotations; i += 1) work = rotateCW(work);

  for (let r = 0; r < 4; r += 1) {
    const { row, gained, moved } = slideRowLeft(work[r]);
    work[r] = row;
    totalGained += gained;
    if (moved) anyMoved = true;
  }

  for (let i = 0; i < (4 - rotations) % 4; i += 1) work = rotateCW(work);

  if (anyMoved) {
    work = spawnTile(work);
  }
  return { next: work, gained: totalGained, moved: anyMoved };
}

function hasMovesLeft(grid: Grid4x4): boolean {
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      if (grid[r][c] === 0) return true;
      if (r < 3 && grid[r][c] === grid[r + 1][c]) return true;
      if (c < 3 && grid[r][c] === grid[r][c + 1]) return true;
    }
  }
  return false;
}

function getTileStyle(val: number): string {
  switch (val) {
    case 0:
      return 'bg-[var(--fa-surface)] text-transparent border-[var(--fa-border)]';
    case 2:
      return 'bg-[var(--fa-bg)] text-[var(--fa-text)] border-[var(--fa-border-strong)]';
    case 4:
      return 'bg-[var(--fa-bg-alt)] text-[var(--fa-text)] border-[var(--fa-border-strong)]';
    case 8:
      return 'bg-[var(--fa-accent)]/25 text-[var(--fa-text)] border-[var(--fa-accent)]/50';
    case 16:
      return 'bg-[var(--fa-accent)]/45 text-[var(--fa-text)] border-[var(--fa-accent)]';
    case 32:
      return 'bg-[var(--fa-accent)] text-[var(--fa-on-accent)] border-[var(--fa-accent)]';
    case 64:
      return 'bg-[var(--fa-primary)]/75 text-[var(--fa-on-primary)] border-[var(--fa-primary)]';
    case 128:
    case 256:
      return 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)] border-[var(--fa-accent)]';
    default:
      return 'bg-[var(--fa-primary-deep)] text-[var(--fa-accent)] border-[var(--fa-accent)] ring-1 ring-[var(--fa-accent)]';
  }
}

export const Game2048Gold: React.FC<SharedGameProps> = ({
  lang,
  muted,
  reducedMotion,
  onTrackGameStart,
  onBestUpdated,
}) => {
  const isAr = lang === 'ar';
  const [grid, setGrid] = useState<Grid4x4>(() => createInitial2048());
  const [prevSnapshot, setPrevSnapshot] = useState<{ grid: Grid4x4; score: number } | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => readBest(BEST_2048_KEY));
  const [gameOver, setGameOver] = useState(false);
  const [wonAck, setWonAck] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const startedRef = useRef(false);

  const has2048 = grid.some((row) => row.some((v) => v >= 2048));

  const triggerMove = useCallback(
    (dir: Dir2048) => {
      if (gameOver) return;
      const { next, gained, moved } = applyMove2048(grid, dir);
      if (!moved) return;

      if (!startedRef.current) {
        startedRef.current = true;
        onTrackGameStart?.();
      }
      setPrevSnapshot({ grid, score });
      setGrid(next);

      const nextScore = score + gained;
      setScore(nextScore);
      if (gained > 0) {
        playGameTone(gained >= 32 ? 'gold' : 'match', muted);
      } else {
        playGameTone('flip', muted);
      }

      if (nextScore > best) {
        setBest(nextScore);
        writeBest(BEST_2048_KEY, nextScore);
        onBestUpdated?.();
      }

      if (!hasMovesLeft(next)) {
        setGameOver(true);
        playGameTone('hit', muted);
      }
    },
    [grid, score, best, gameOver, muted, onTrackGameStart, onBestUpdated]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        triggerMove('UP');
      } else if (e.key === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        triggerMove('DOWN');
      } else if (e.key === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        triggerMove('LEFT');
      } else if (e.key === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        triggerMove('RIGHT');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerMove]);

  const handleRestart = () => {
    setGrid(createInitial2048());
    setPrevSnapshot(null);
    setScore(0);
    setGameOver(false);
    setWonAck(false);
    startedRef.current = false;
    playGameTone('snap', muted);
  };

  const handleUndo = () => {
    if (!prevSnapshot) return;
    setGrid(prevSnapshot.grid);
    setScore(prevSnapshot.score);
    setPrevSnapshot(null);
    setGameOver(false);
    playGameTone('flip', muted);
  };

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
      style={{ borderRadius: 'var(--fa-radius)' }}
      className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--fa-border)] pb-4">
        <div className="flex flex-wrap items-center gap-6 tabular-nums">
          <div>
            <span className="block text-[11px] text-[var(--fa-muted)]">
              {isAr ? 'النقاط' : 'Score'}
            </span>
            <span className="font-display text-2xl font-semibold text-[var(--fa-primary)]">
              {score}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-[var(--fa-muted)]">
              {isAr ? 'أعلى رقم' : 'Best'}
            </span>
            <span className="font-display text-2xl font-semibold text-[var(--fa-accent)] flex items-center gap-1.5">
              <Trophy size={16} />
              {best}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!prevSnapshot}
            onClick={handleUndo}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--fa-text)] disabled:opacity-40 cursor-pointer"
          >
            <Undo2 size={14} />
            <span>{isAr ? 'تراجع' : 'Undo'}</span>
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--fa-primary)] px-4 py-2 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>{isAr ? 'لعبة جديدة' : 'New Game'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <div
            onTouchStart={(e) => {
              const t = e.touches[0];
              touchStartRef.current = { x: t.clientX, y: t.clientY };
            }}
            onTouchEnd={(e) => {
              if (!touchStartRef.current) return;
              const t = e.changedTouches[0];
              const dx = t.clientX - touchStartRef.current.x;
              const dy = t.clientY - touchStartRef.current.y;
              touchStartRef.current = null;
              if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
              if (Math.abs(dx) > Math.abs(dy)) {
                triggerMove(dx > 0 ? 'RIGHT' : 'LEFT');
              } else {
                triggerMove(dy > 0 ? 'DOWN' : 'UP');
              }
            }}
            className="relative mx-auto aspect-square max-w-[380px] rounded-2xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3 select-none touch-none"
          >
            <div className="grid grid-cols-4 grid-rows-4 gap-2.5 h-full w-full" dir="ltr">
              {grid.flat().map((val, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-center rounded-xl border font-mono tabular-nums font-bold transition-colors ${
                    val >= 1024 ? 'text-lg' : val >= 128 ? 'text-xl' : 'text-2xl'
                  } ${getTileStyle(val)}`}
                >
                  {val > 0 ? val : ''}
                </div>
              ))}
            </div>

            {(gameOver || (has2048 && !wonAck)) && (
              <div className="absolute inset-0 bg-black/65 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-6 text-center space-y-3">
                <h3 className="font-display text-2xl font-bold text-white">
                  {has2048 && !wonAck
                    ? isAr
                      ? 'إنجاز ذهبي: 2048!'
                      : 'Golden Milestone: 2048!'
                    : isAr
                    ? 'انتهت الحركات!'
                    : 'No Moves Left!'}
                </h3>
                <p className="text-xs text-white/80">
                  {isAr ? `النتيجة النهائية: ${score}` : `Final Score: ${score}`}
                </p>
                <div className="flex gap-2">
                  {has2048 && !wonAck && (
                    <button
                      type="button"
                      onClick={() => setWonAck(true)}
                      className="rounded-xl bg-[var(--fa-accent)] px-4 py-2 text-xs font-semibold text-[var(--fa-on-accent)] cursor-pointer"
                    >
                      {isAr ? 'مواصلة اللعب' : 'Keep Playing'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="rounded-xl bg-[var(--fa-primary)] px-5 py-2 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
                  >
                    {isAr ? 'إعادة البدء' : 'Play Again'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="space-y-2">
            <h3 className="font-display text-2xl font-semibold">
              {isAr ? 'تحدي الدمج الذهبي 2048' : '2048 Gold Fusion'}
            </h3>
            <p className="text-sm text-[var(--fa-muted)] leading-relaxed">
              {isAr
                ? 'حرّك البلاطات المتشابهة لدمجها ومضاعفة القيم حتى الوصول إلى 2048. يدعم السحب باللمس أو الأسهم.'
                : 'Slide matching numbers to fuse them into higher powers until you forge 2048. Supports swipe, arrow keys, and WASD.'}
            </p>
          </div>

          <div className="flex flex-col items-center gap-2 pt-2" dir="ltr">
            <button
              type="button"
              onClick={() => triggerMove('UP')}
              className="w-12 h-11 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] text-[var(--fa-primary)] font-semibold hover:bg-[var(--fa-primary)] hover:text-white transition-colors cursor-pointer"
              aria-label="Move Up"
            >
              ▲
            </button>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => triggerMove('LEFT')}
                className="w-12 h-11 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] text-[var(--fa-primary)] font-semibold hover:bg-[var(--fa-primary)] hover:text-white transition-colors cursor-pointer"
                aria-label="Move Left"
              >
                ◀
              </button>
              <button
                type="button"
                onClick={() => triggerMove('DOWN')}
                className="w-12 h-11 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] text-[var(--fa-primary)] font-semibold hover:bg-[var(--fa-primary)] hover:text-white transition-colors cursor-pointer"
                aria-label="Move Down"
              >
                ▼
              </button>
              <button
                type="button"
                onClick={() => triggerMove('RIGHT')}
                className="w-12 h-11 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] text-[var(--fa-primary)] font-semibold hover:bg-[var(--fa-primary)] hover:text-white transition-colors cursor-pointer"
                aria-label="Move Right"
              >
                ▶
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ===========================================================================
// GAME 7: REFLEX ARENA SPRINT (30s Target & Decoy Reaction Challenge)
// ===========================================================================
type TargetType = 'gold' | 'emerald' | 'decoy';

export const GameReflexSprint: React.FC<SharedGameProps> = ({
  lang,
  muted,
  reducedMotion,
  onTrackGameStart,
  onBestUpdated,
}) => {
  const isAr = lang === 'ar';
  const [status, setStatus] = useState<'idle' | 'playing' | 'finished'>('idle');
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(() => readBest(BEST_REFLEX_KEY));
  const [activeSlot, setActiveSlot] = useState<number>(4);
  const [targetType, setTargetType] = useState<TargetType>('gold');
  const [avgMs, setAvgMs] = useState<number>(0);
  const spawnedAtRef = useRef<number>(Date.now());
  const reactionSumRef = useRef<{ total: number; count: number }>({ total: 0, count: 0 });

  const spawnNextTarget = useCallback((excludeSlot?: number) => {
    let slot = Math.floor(Math.random() * 12);
    if (slot === excludeSlot) slot = (slot + 5) % 12;
    const roll = Math.random();
    const kind: TargetType = roll < 0.18 ? 'decoy' : roll < 0.42 ? 'emerald' : 'gold';
    setActiveSlot(slot);
    setTargetType(kind);
    spawnedAtRef.current = Date.now();
  }, []);

  const handleStart = () => {
    setScore(0);
    setCombo(0);
    setTimeLeft(30);
    setAvgMs(0);
    reactionSumRef.current = { total: 0, count: 0 };
    setStatus('playing');
    spawnNextTarget();
    playGameTone('snap', muted);
    onTrackGameStart?.();
  };

  useEffect(() => {
    if (status !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setStatus('finished');
          playGameTone('win', muted);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status, muted]);

  // Auto-cycle decoy targets if left untouched
  useEffect(() => {
    if (status !== 'playing' || targetType !== 'decoy') return;
    const id = window.setTimeout(() => {
      spawnNextTarget(activeSlot);
    }, 1150);
    return () => window.clearTimeout(id);
  }, [status, targetType, activeSlot, spawnNextTarget]);

  const handleCellTap = (idx: number) => {
    if (status !== 'playing') return;
    if (idx !== activeSlot) {
      setCombo(0);
      playGameTone('hit', muted);
      return;
    }

    if (targetType === 'decoy') {
      playGameTone('hit', muted);
      setCombo(0);
      setScore((prev) => Math.max(0, prev - 15));
      spawnNextTarget(idx);
      return;
    }

    const elapsed = Math.max(80, Date.now() - spawnedAtRef.current);
    reactionSumRef.current.total += elapsed;
    reactionSumRef.current.count += 1;
    setAvgMs(Math.round(reactionSumRef.current.total / reactionSumRef.current.count));

    const nextCombo = combo + 1;
    setCombo(nextCombo);
    const mult = nextCombo >= 8 ? 3 : nextCombo >= 4 ? 2 : 1;
    const pts = (targetType === 'emerald' ? 25 : 10) * mult;
    playGameTone(targetType === 'emerald' ? 'gold' : 'match', muted);

    setScore((prev) => {
      const nextScore = prev + pts;
      if (nextScore > best) {
        setBest(nextScore);
        writeBest(BEST_REFLEX_KEY, nextScore);
        onBestUpdated?.();
      }
      return nextScore;
    });
    spawnNextTarget(idx);
  };

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
      style={{ borderRadius: 'var(--fa-radius)' }}
      className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--fa-border)] pb-4">
        <div className="flex flex-wrap items-center gap-6 tabular-nums">
          <div>
            <span className="block text-[11px] text-[var(--fa-muted)]">
              {isAr ? 'الوقت' : 'Time'}
            </span>
            <span className="font-display text-2xl font-semibold text-[var(--fa-primary)]">
              {timeLeft}s
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-[var(--fa-muted)]">
              {isAr ? 'النقاط' : 'Score'}
            </span>
            <span className="font-display text-2xl font-semibold">{score}</span>
          </div>
          <div>
            <span className="block text-[11px] text-[var(--fa-muted)]">
              {isAr ? 'التتابع' : 'Combo'}
            </span>
            <span className="font-display text-2xl font-semibold text-[var(--fa-accent)]">
              x{combo}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-[var(--fa-muted)]">
              {isAr ? 'سرعة الرد' : 'Avg Speed'}
            </span>
            <span className="font-display text-2xl font-semibold">
              {avgMs > 0 ? `${avgMs}ms` : '—'}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-[var(--fa-muted)]">
              {isAr ? 'الأعلى' : 'Best'}
            </span>
            <span className="font-display text-2xl font-semibold text-[var(--fa-accent)]">
              {best}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleStart}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[var(--fa-primary)] px-5 py-2 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
        >
          {status === 'playing' ? <RotateCcw size={14} /> : <Play size={14} />}
          <span>
            {status === 'idle'
              ? isAr
                ? 'ابدأ السباق (30ث)'
                : 'Start 30s Sprint'
              : isAr
              ? 'إعادة السباق'
              : 'Restart Sprint'}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <div className="relative mx-auto max-w-[440px] rounded-2xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-4">
            <div className="grid grid-cols-4 gap-3">
              {Array.from({ length: 12 }).map((_, idx) => {
                const isActive = status === 'playing' && idx === activeSlot;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={status !== 'playing'}
                    onClick={() => handleCellTap(idx)}
                    aria-label={`Target ${idx + 1}`}
                    className={`aspect-square rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                      isActive
                        ? targetType === 'decoy'
                          ? 'border-red-500 bg-red-500/20 text-red-500 scale-105'
                          : targetType === 'emerald'
                          ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)] scale-105'
                          : 'border-[var(--fa-accent)] bg-[var(--fa-accent)] text-[var(--fa-on-accent)] scale-105'
                        : 'border-[var(--fa-border)] bg-[var(--fa-surface)] text-[var(--fa-muted)]'
                    }`}
                  >
                    {isActive && (
                      <>
                        {targetType === 'decoy' ? (
                          <span className="font-mono text-xs font-bold">-15</span>
                        ) : targetType === 'emerald' ? (
                          <Zap size={20} />
                        ) : (
                          <Target size={20} />
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            {status !== 'playing' && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-6 text-center space-y-3">
                <h3 className="font-display text-xl font-bold text-white">
                  {status === 'finished'
                    ? isAr
                      ? `انتهى الوقت! نتيجتك: ${score}`
                      : `Time Up! Score: ${score}`
                    : isAr
                    ? 'سباق سرعة البديهة'
                    : 'Reflex Arena Sprint'}
                </h3>
                <p className="text-xs text-white/80 max-w-xs">
                  {isAr
                    ? 'التقط الأهداف الذهبية (+10) والزمردية (+25) بسرعة لرفع المضاعف، وتجنب الفخ الأحمر (-15)!'
                    : 'Tap gold (+10) and emerald (+25) targets rapidly for combo multipliers. Avoid red decoys (-15)!'}
                </p>
                <button
                  type="button"
                  onClick={handleStart}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--fa-primary)] px-6 py-2.5 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
                >
                  <Play size={14} />
                  <span>{status === 'finished' ? (isAr ? 'العب مجدداً' : 'Play Again') : (isAr ? 'انطلق الآن' : 'Start Now')}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-display text-2xl font-semibold">
            {isAr ? 'ميدان سرعة البديهة' : 'Reflex Target Sprint'}
          </h3>
          <p className="text-sm text-[var(--fa-muted)] leading-relaxed">
            {isAr
              ? 'اختبار دقيق لسرعة استجابتك خلال 30 ثانية. التتابع المستمر يضاعف النقاط حتى x3!'
              : 'Test your reaction speed over 30 seconds. Consecutive hits boost your multiplier up to 3x!'}
          </p>
          <div className="space-y-2 border-t border-[var(--fa-border)] pt-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[var(--fa-muted)]">{isAr ? 'الهدف الذهبي' : 'Gold Target'}</span>
              <strong className="font-mono text-[var(--fa-accent)]">+10 pts</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--fa-muted)]">{isAr ? 'الهدف الزمردي' : 'Emerald Target'}</span>
              <strong className="font-mono text-[var(--fa-primary)]">+25 pts</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--fa-muted)]">{isAr ? 'الفخ الأحمر (انتظار 1ث)' : 'Red Decoy (Wait 1s)'}</span>
              <strong className="font-mono text-red-500">-15 pts</strong>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ===========================================================================
// GAME 8: SMART TIC-TAC-TOE (Minimax AI + 2-Player Local Mode)
// ===========================================================================
type Mark = 'X' | 'O' | null;
type TttMode = 'ai-casual' | 'ai-pro' | 'pvp';

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function evaluateBoard(board: Mark[]): { winner: 'X' | 'O' | 'draw' | null; line: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: 'draw', line: null };
  }
  return { winner: null, line: null };
}

function minimax(board: Mark[], depth: number, isMaximizing: boolean): number {
  const { winner } = evaluateBoard(board);
  if (winner === 'O') return 10 - depth;
  if (winner === 'X') return depth - 10;
  if (winner === 'draw') return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i += 1) {
      if (!board[i]) {
        board[i] = 'O';
        best = Math.max(best, minimax(board, depth + 1, false));
        board[i] = null;
      }
    }
    return best;
  }
  let best = Infinity;
  for (let i = 0; i < 9; i += 1) {
    if (!board[i]) {
      board[i] = 'X';
      best = Math.min(best, minimax(board, depth + 1, true));
      board[i] = null;
    }
  }
  return best;
}

function pickAiMove(board: Mark[], mode: TttMode): number {
  const emptyIndices = board
    .map((v, i) => (v === null ? i : -1))
    .filter((i) => i !== -1);
  if (emptyIndices.length === 0) return -1;

  if (mode === 'ai-casual' && Math.random() < 0.55) {
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }

  let bestScore = -Infinity;
  let bestMove = emptyIndices[0];
  for (const idx of emptyIndices) {
    const copy = [...board];
    copy[idx] = 'O';
    const score = minimax(copy, 0, false);
    if (score > bestScore) {
      bestScore = score;
      bestMove = idx;
    }
  }
  return bestMove;
}

export const GameSmartTicTacToe: React.FC<SharedGameProps> = ({
  lang,
  muted,
  reducedMotion,
  onTrackGameStart,
  onBestUpdated,
}) => {
  const isAr = lang === 'ar';
  const [board, setBoard] = useState<Mark[]>(Array(9).fill(null));
  const [mode, setMode] = useState<TttMode>('ai-pro');
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [wins, setWins] = useState(0);
  const [draws, setDraws] = useState(0);
  const streakRef = useRef(0);
  const [bestStreak, setBestStreak] = useState(() => readBest(BEST_TTT_STREAK_KEY));
  const startedRef = useRef(false);

  const { winner, line } = evaluateBoard(board);

  const resetBoard = useCallback(() => {
    setBoard(Array(9).fill(null));
    setTurn('X');
    playGameTone('snap', muted);
  }, [muted]);

  const recordOutcome = useCallback(
    (w: 'X' | 'O' | 'draw') => {
      if (w === 'X') {
        playGameTone('win', muted);
        setWins((prev) => prev + 1);
        const next = streakRef.current + 1;
        streakRef.current = next;
        if (next > bestStreak) {
          setBestStreak(next);
          writeBest(BEST_TTT_STREAK_KEY, next);
          onBestUpdated?.();
        }
      } else if (w === 'draw') {
        playGameTone('flip', muted);
        setDraws((prev) => prev + 1);
      } else {
        playGameTone('hit', muted);
        streakRef.current = 0;
      }
    },
    [bestStreak, muted, onBestUpdated]
  );

  // Trigger AI move automatically when O's turn
  useEffect(() => {
    if (mode === 'pvp' || winner || turn !== 'O') return;
    const id = window.setTimeout(() => {
      setBoard((prev) => {
        if (evaluateBoard(prev).winner) return prev;
        const move = pickAiMove(prev, mode);
        if (move < 0) return prev;
        const next = [...prev];
        next[move] = 'O';
        const outcome = evaluateBoard(next);
        if (outcome.winner) {
          recordOutcome(outcome.winner);
        } else {
          playGameTone('flip', muted);
        }
        return next;
      });
      setTurn('X');
    }, 300);
    return () => window.clearTimeout(id);
  }, [mode, turn, winner, muted, recordOutcome]);

  const handleCellClick = (idx: number) => {
    if (board[idx] || winner) return;
    if (mode !== 'pvp' && turn === 'O') return;

    if (!startedRef.current) {
      startedRef.current = true;
      onTrackGameStart?.();
    }

    const next = [...board];
    next[idx] = turn;
    setBoard(next);

    const outcome = evaluateBoard(next);
    if (outcome.winner) {
      recordOutcome(outcome.winner);
      return;
    }

    playGameTone('match', muted);
    setTurn(turn === 'X' ? 'O' : 'X');
  };

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
      style={{ borderRadius: 'var(--fa-radius)' }}
      className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--fa-border)] pb-4">
        <div className="flex flex-wrap items-center gap-6 tabular-nums">
          <div>
            <span className="block text-[11px] text-[var(--fa-muted)]">
              {isAr ? 'الانتصارات' : 'Wins'}
            </span>
            <span className="font-display text-2xl font-semibold text-[var(--fa-primary)]">
              {wins}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-[var(--fa-muted)]">
              {isAr ? 'التعادل' : 'Draws'}
            </span>
            <span className="font-display text-2xl font-semibold">{draws}</span>
          </div>
          <div>
            <span className="block text-[11px] text-[var(--fa-muted)]">
              {isAr ? 'أطول سلسلة فوز' : 'Best Streak'}
            </span>
            <span className="font-display text-2xl font-semibold text-[var(--fa-accent)]">
              {bestStreak}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'ai-casual', label: isAr ? 'ذكاء هادئ' : 'Casual AI', icon: Cpu },
              { id: 'ai-pro', label: isAr ? 'ذكاء لا يُقهر' : 'Pro AI', icon: Cpu },
              { id: 'pvp', label: isAr ? 'لاعبان' : '2 Players', icon: Users },
            ] as const
          ).map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  setBoard(Array(9).fill(null));
                  setTurn('X');
                }}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                    : 'border border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)]'
                }`}
              >
                <Icon size={13} />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <div className="mx-auto aspect-square max-w-[340px] grid grid-cols-3 gap-3 rounded-2xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3">
            {board.map((cell, idx) => {
              const isWinningCell = Boolean(line?.includes(idx));
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(cell) || Boolean(winner)}
                  onClick={() => handleCellClick(idx)}
                  aria-label={`Cell ${idx + 1}`}
                  className={`aspect-square rounded-xl border font-display text-4xl font-bold flex items-center justify-center transition-all cursor-pointer ${
                    isWinningCell
                      ? 'border-[var(--fa-accent)] bg-[var(--fa-accent)] text-[var(--fa-on-accent)] scale-[1.03]'
                      : cell === 'X'
                      ? 'border-[var(--fa-primary)]/40 bg-[var(--fa-surface)] text-[var(--fa-primary)]'
                      : cell === 'O'
                      ? 'border-[var(--fa-accent)]/40 bg-[var(--fa-surface)] text-[var(--fa-accent)]'
                      : 'border-[var(--fa-border)] bg-[var(--fa-surface)] hover:border-[var(--fa-primary)]'
                  }`}
                >
                  {cell || ''}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2">
            <h3 className="font-display text-2xl font-semibold">
              {isAr ? 'تحدي إكس أو الذكي (XO)' : 'Smart Tic-Tac-Toe'}
            </h3>
            <p className="text-sm text-[var(--fa-muted)] leading-relaxed">
              {isAr
                ? 'واجه خوارزمية الذكاء الاصطناعي أو تحدَّ صديقاً على نفس الجهاز مع احتساب سلسة الانتصارات.'
                : 'Challenge the Minimax AI engine or switch to local 2-player mode on the same device.'}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-4 text-sm font-semibold">
            {winner === 'X' && (
              <span className="text-[var(--fa-primary)]">
                {isAr ? 'فاز اللاعب X بجدارة!' : 'Player X Wins!'}
              </span>
            )}
            {winner === 'O' && (
              <span className="text-[var(--fa-accent)]">
                {mode === 'pvp'
                  ? isAr
                    ? 'فاز اللاعب O!'
                    : 'Player O Wins!'
                  : isAr
                  ? 'تفوق الذكاء الاصطناعي في هذه الجولة!'
                  : 'AI Wins This Round!'}
              </span>
            )}
            {winner === 'draw' && (
              <span className="text-[var(--fa-muted)]">
                {isAr ? 'تعادل متوازن!' : 'Balanced Draw!'}
              </span>
            )}
            {!winner && (
              <span>
                {isAr ? `الدور الحالي: ${turn}` : `Current Turn: ${turn}`}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={resetBoard}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--fa-primary)] px-6 py-2.5 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>{isAr ? 'جولة جديدة' : 'New Round'}</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};
