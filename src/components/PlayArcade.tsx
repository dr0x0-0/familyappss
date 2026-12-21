import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Compass,
  Grid,
  Heart,
  Layers,
  Leaf,
  Moon,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
  Gamepad2,
  Zap,
  Eye,
  Grid2X2,
  Target,
  Cpu,
} from 'lucide-react';
import type { Language } from '../types/ecosystem';
import type { MotionConfig } from '../types/studio';
import { useResolvedCopy } from '../context/SiteLiveContentContext';
import {
  createCatcherInitialState,
  createMemoryDeck,
  evaluateMemoryPair,
  stepCatcherGame,
  type CatcherGameState,
  type MemoryCard,
  type MemorySymbolId,
} from '../utils/games';
import { playGameTone } from '../utils/sound';
import { EmblemStudio } from './EmblemStudio';
import { GeometricLogo } from './GeometricLogo';
import {
  BEST_2048_KEY,
  BEST_REFLEX_KEY,
  BEST_TTT_STREAK_KEY,
  Game2048Gold,
  GameReflexSprint,
  GameSmartTicTacToe,
} from './ArcadeBonusGames';

interface PlayArcadeProps {
  lang: Language;
  sanctuaryMode: boolean;
  motionConfig: MotionConfig;
  replaySeed: number;
  reducedMotion: boolean;
  blueprintGridActive: boolean;
  onToggleBlueprintGrid: () => void;
  onTrackGameStart?: () => void;
  activeTabRequest?: { tab: ArcadeTab; nonce: number } | null;
}

export type ArcadeTab =
  | 'catcher'
  | 'memory'
  | 'emblem'
  | 'snake'
  | 'pulse'
  | 'merge2048'
  | 'reflex'
  | 'tictactoe';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

const BEST_CATCHER_KEY = 'fa_best_catcher_score';
const BEST_MEMORY_KEY = 'fa_best_memory_moves';

function readStoredNumber(key: string): number {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeStoredNumber(key: string, val: number): void {
  try {
    window.localStorage.setItem(key, String(val));
  } catch {
    // Ignore storage restriction
  }
}

export const PlayArcade: React.FC<PlayArcadeProps> = ({
  lang,
  sanctuaryMode,
  motionConfig,
  replaySeed,
  reducedMotion,
  blueprintGridActive,
  onToggleBlueprintGrid,
  onTrackGameStart,
  activeTabRequest,
}) => {
  const t = useResolvedCopy(lang);
  const [activeTab, setActiveTab] = useState<ArcadeTab>('catcher');
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    if (activeTabRequest) {
      setActiveTab(activeTabRequest.tab);
    }
  }, [activeTabRequest]);

  // =========================================================================
  // GAME 1: GOLD SPARK CATCHER (Canvas 2D Real-Time Arcade)
  // =========================================================================
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const catcherStateRef = useRef<CatcherGameState>(createCatcherInitialState('title'));
  const keysPressedRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });
  const pointerTargetXRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const shakeTimerRef = useRef(0);
  const mutedRef = useRef(muted);
  const motionRef = useRef(motionConfig);

  mutedRef.current = muted;
  motionRef.current = motionConfig;

  const [catcherTurbo, setCatcherTurbo] = useState(false);
  const catcherTurboRef = useRef(catcherTurbo);
  catcherTurboRef.current = catcherTurbo;
  const [masteryVersion, setMasteryVersion] = useState(0);

  const [catcherHud, setCatcherHud] = useState(() => ({
    status: 'title' as CatcherGameState['status'],
    score: 0,
    lives: 3,
    streak: 0,
    caughtCount: 0,
    best: readStoredNumber(BEST_CATCHER_KEY),
  }));

  const spawnBurst = (normX: number, normY: number, color: string, count: number) => {
    const pool = particlesRef.current;
    for (let i = 0; i < count; i++) {
      if (pool.length >= 64) pool.shift();
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 0.25 + Math.random() * 0.45;
      pool.push({
        x: normX,
        y: normY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.12,
        life: 0.35,
        maxLife: 0.35,
        color,
      });
    }
  };

  const syncHudFromRef = useCallback((state: CatcherGameState) => {
    setCatcherHud((prev) => {
      const nextBest = Math.max(prev.best, state.score);
      if (nextBest > prev.best) {
        writeStoredNumber(BEST_CATCHER_KEY, nextBest);
      }
      if (
        prev.status === state.status &&
        prev.score === state.score &&
        prev.lives === state.lives &&
        prev.streak === state.streak &&
        prev.caughtCount === state.caughtCount &&
        prev.best === nextBest
      ) {
        return prev;
      }
      return {
        status: state.status,
        score: state.score,
        lives: state.lives,
        streak: state.streak,
        caughtCount: state.caughtCount,
        best: nextBest,
      };
    });
  }, []);

  const startCatcherGame = useCallback(() => {
    particlesRef.current = [];
    shakeTimerRef.current = 0;
    pointerTargetXRef.current = null;
    keysPressedRef.current = { left: false, right: false };
    const next = createCatcherInitialState('playing');
    catcherStateRef.current = next;
    syncHudFromRef(next);
    playGameTone('snap', mutedRef.current);
    onTrackGameStart?.();
  }, [syncHudFromRef, onTrackGameStart]);

  const togglePauseCatcher = useCallback(() => {
    const curr = catcherStateRef.current;
    if (curr.status === 'playing') {
      catcherStateRef.current = { ...curr, status: 'paused' };
      syncHudFromRef(catcherStateRef.current);
    } else if (curr.status === 'paused') {
      catcherStateRef.current = { ...curr, status: 'playing' };
      syncHudFromRef(catcherStateRef.current);
    }
  }, [syncHudFromRef]);

  useEffect(() => {
    if (activeTab !== 'catcher') {
      if (catcherStateRef.current.status === 'playing') {
        catcherStateRef.current = { ...catcherStateRef.current, status: 'paused' };
        syncHudFromRef(catcherStateRef.current);
      }
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (catcherStateRef.current.status === 'playing') {
          e.preventDefault();
          pointerTargetXRef.current = null;
          keysPressedRef.current.left = true;
        }
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (catcherStateRef.current.status === 'playing') {
          e.preventDefault();
          pointerTargetXRef.current = null;
          keysPressedRef.current.right = true;
        }
      } else if (e.key === 'p' || e.key === 'P' || e.code === 'Space') {
        if (
          catcherStateRef.current.status === 'playing' ||
          catcherStateRef.current.status === 'paused'
        ) {
          e.preventDefault();
          togglePauseCatcher();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysPressedRef.current.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysPressedRef.current.right = false;
      }
    };

    const onWindowBlur = () => {
      keysPressedRef.current = { left: false, right: false };
      pointerTargetXRef.current = null;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [activeTab, togglePauseCatcher, syncHudFromRef]);

  // Real-time 60fps Canvas Loop (reads live CSS theme tokens)
  useEffect(() => {
    if (activeTab !== 'catcher') return;
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const styles = getComputedStyle(document.documentElement);
      const bgToken = styles.getPropertyValue('--fa-bg').trim() || '#F7F3E9';
      const bgAltToken = styles.getPropertyValue('--fa-bg-alt').trim() || '#E9DFC8';
      const primaryToken = styles.getPropertyValue('--fa-primary').trim() || '#174D38';
      const accentToken = styles.getPropertyValue('--fa-accent').trim() || '#C6A96A';
      const textToken = styles.getPropertyValue('--fa-text').trim() || '#18221D';

      const state = catcherStateRef.current;
      if (state.status === 'playing') {
        const dir: -1 | 0 | 1 =
          keysPressedRef.current.left && !keysPressedRef.current.right
            ? -1
            : keysPressedRef.current.right && !keysPressedRef.current.left
            ? 1
            : 0;

        const stepDt = catcherTurboRef.current ? dt * 1.38 : dt;
        const { nextState, events } = stepCatcherGame(
          state,
          stepDt,
          dir,
          pointerTargetXRef.current
        );
        catcherStateRef.current = nextState;

        if (events.caughtGold > 0) {
          playGameTone('gold', mutedRef.current);
          spawnBurst(nextState.collectorX, 0.86, accentToken, 10);
        }
        if (events.caughtEmerald > 0) {
          playGameTone('match', mutedRef.current);
          spawnBurst(nextState.collectorX, 0.86, primaryToken, 14);
        }
        if (events.hitStatic > 0) {
          playGameTone('hit', mutedRef.current);
          shakeTimerRef.current = 0.22;
          spawnBurst(nextState.collectorX, 0.86, '#EF4444', 14);
        }
        if (events.gameOver) {
          playGameTone('win', mutedRef.current);
        }

        syncHudFromRef(nextState);
      }

      // Tick particles
      const nextParticles: Particle[] = [];
      for (const p of particlesRef.current) {
        const nl = p.life - dt;
        if (nl > 0) {
          nextParticles.push({
            ...p,
            x: p.x + p.vx * dt,
            y: p.y + p.vy * dt,
            vy: p.vy + 0.65 * dt,
            life: nl,
          });
        }
      }
      particlesRef.current = nextParticles;
      if (shakeTimerRef.current > 0) {
        shakeTimerRef.current = Math.max(0, shakeTimerRef.current - dt);
      }

      // Render Canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;

          ctx.save();
          if (shakeTimerRef.current > 0 && !reducedMotion) {
            const mag = shakeTimerRef.current * 24;
            ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
          }

          const grad = ctx.createLinearGradient(0, 0, 0, h);
          grad.addColorStop(0, bgToken);
          grad.addColorStop(1, bgAltToken);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);

          ctx.globalAlpha = 0.08;
          ctx.strokeStyle = textToken;
          ctx.lineWidth = 1;
          for (let x = w / 6; x < w; x += w / 6) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
          }
          for (let y = h / 4; y < h; y += h / 4) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;

          // Draw falling items
          const curr = catcherStateRef.current;
          for (const item of curr.items) {
            const cx = item.x * w;
            const cy = item.y * h;
            const r = item.radius * Math.min(w, h) * 1.15;

            if (item.kind === 'gold') {
              ctx.fillStyle = accentToken;
              ctx.beginPath();
              ctx.arc(cx, cy, r, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = textToken;
              ctx.lineWidth = 1.5;
              ctx.stroke();
            } else if (item.kind === 'emerald') {
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(Math.PI / 4);
              ctx.fillStyle = primaryToken;
              ctx.fillRect(-r, -r, r * 2, r * 2);
              ctx.strokeStyle = accentToken;
              ctx.lineWidth = 1.5;
              ctx.strokeRect(-r, -r, r * 2, r * 2);
              ctx.restore();
            } else {
              ctx.fillStyle = '#B91C1C';
              ctx.beginPath();
              ctx.roundRect(cx - r, cy - r, r * 2, r * 2, 4);
              ctx.fill();
              ctx.strokeStyle = '#FCA5A5';
              ctx.lineWidth = 1.25;
              ctx.beginPath();
              ctx.moveTo(cx - r * 0.45, cy - r * 0.45);
              ctx.lineTo(cx + r * 0.45, cy + r * 0.45);
              ctx.moveTo(cx + r * 0.45, cy - r * 0.45);
              ctx.lineTo(cx - r * 0.45, cy + r * 0.45);
              ctx.stroke();
            }
          }

          // Draw Collector Tray
          const trayW = curr.collectorWidth * w;
          const trayH = 14;
          const trayX = curr.collectorX * w - trayW / 2;
          const trayY = 0.88 * h - trayH / 2;

          ctx.fillStyle = primaryToken;
          ctx.beginPath();
          ctx.roundRect(trayX, trayY, trayW, trayH, 7);
          ctx.fill();

          ctx.fillStyle = accentToken;
          ctx.beginPath();
          ctx.roundRect(curr.collectorX * w - trayW * 0.2, trayY + 3, trayW * 0.4, trayH - 6, 3);
          ctx.fill();

          // Draw burst particles
          for (const p of particlesRef.current) {
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x * w, p.y * h, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;

          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeTab, reducedMotion, syncHudFromRef]);

  const handleCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (catcherStateRef.current.status !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const relX = (e.clientX - rect.left) / rect.width;
    pointerTargetXRef.current = Math.min(1, Math.max(0, relX));
  };

  // =========================================================================
  // GAME 2: HARMONY MEMORY MATRIX (4x4 Card Match)
  // =========================================================================
  const [cards, setCards] = useState<MemoryCard[]>(() => createMemoryDeck());
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [bestMoves, setBestMoves] = useState<number>(() =>
    readStoredNumber(BEST_MEMORY_KEY)
  );
  const [lockedBoard, setLockedBoard] = useState(false);
  const [memorySeconds, setMemorySeconds] = useState(0);
  const [memoryRunning, setMemoryRunning] = useState(false);
  const [peekActive, setPeekActive] = useState(false);
  const [peekUsed, setPeekUsed] = useState(false);

  const matchedPairs = cards.filter((c) => c.matched).length / 2;
  const memoryCompleted = matchedPairs === 8;

  useEffect(() => {
    if (!memoryRunning || memoryCompleted) return;
    const id = window.setInterval(() => {
      setMemorySeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [memoryRunning, memoryCompleted]);

  const handlePeekMemory = () => {
    if (peekUsed || peekActive || memoryCompleted) return;
    setPeekUsed(true);
    setPeekActive(true);
    playGameTone('gold', muted);
    window.setTimeout(() => {
      setPeekActive(false);
    }, 2000);
  };

  const handleResetMemory = () => {
    setCards(createMemoryDeck());
    setSelectedIndices([]);
    setMoves(0);
    setLockedBoard(false);
    setMemorySeconds(0);
    setMemoryRunning(false);
    setPeekActive(false);
    setPeekUsed(false);
    playGameTone('snap', muted);
  };

  const handleCardFlip = (idx: number) => {
    if (lockedBoard) return;
    const target = cards[idx];
    if (!target || target.flipped || target.matched) return;

    if (moves === 0 && selectedIndices.length === 0) {
      setMemoryRunning(true);
      onTrackGameStart?.();
    }
    playGameTone('flip', muted);
    const updated = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    setCards(updated);

    const nextSelected = [...selectedIndices, idx];
    setSelectedIndices(nextSelected);

    if (nextSelected.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      setLockedBoard(true);

      const [firstIdx, secondIdx] = nextSelected;
      const evaluation = evaluateMemoryPair(updated, firstIdx, secondIdx);

      if (evaluation.isMatch) {
        window.setTimeout(() => {
          setCards(evaluation.nextCards);
          setSelectedIndices([]);
          setLockedBoard(false);
          if (evaluation.allMatched) {
            playGameTone('win', muted);
            setBestMoves((prev) => {
              const best = prev === 0 || nextMoves < prev ? nextMoves : prev;
              writeStoredNumber(BEST_MEMORY_KEY, best);
              return best;
            });
          } else {
            playGameTone('match', muted);
          }
        }, 280);
      } else {
        window.setTimeout(() => {
          setCards(evaluation.nextCards);
          setSelectedIndices([]);
          setLockedBoard(false);
        }, 620);
      }
    }
  };

  const renderSymbolIcon = (symbol: MemorySymbolId) => {
    switch (symbol) {
      case 'fmark':
        return <GeometricLogo size={24} darkSurface label={t.arcade.memory.symbols.fmark} />;
      case 'compass':
        return <Compass size={22} aria-hidden="true" />;
      case 'solar':
        return <Sun size={22} aria-hidden="true" />;
      case 'orbit':
        return <Orbit size={22} aria-hidden="true" />;
      case 'grid':
        return <Grid size={22} aria-hidden="true" />;
      case 'leaf':
        return <Leaf size={22} aria-hidden="true" />;
      case 'crescent':
        return <Moon size={22} aria-hidden="true" />;
      case 'prism':
        return <Sparkles size={22} aria-hidden="true" />;
    }
  };

  const [snake, setSnake] = useState<{ x: number; y: number }[]>([
    { x: 8, y: 8 },
    { x: 8, y: 9 },
    { x: 8, y: 10 },
  ]);
  const [snakeFood, setSnakeFood] = useState<{ x: number; y: number }>({ x: 5, y: 5 });
  const [snakeBonus, setSnakeBonus] = useState<{ x: number; y: number } | null>(null);
  const [snakeWrapWalls, setSnakeWrapWalls] = useState(true);
  const [snakeDir, setSnakeDir] = useState<'UP' | 'DOWN' | 'LEFT' | 'RIGHT'>('UP');
  const [snakeNextDir, setSnakeNextDir] = useState<'UP' | 'DOWN' | 'LEFT' | 'RIGHT'>('UP');
  const [snakeRunning, setSnakeRunning] = useState(false);
  const [snakeGameOver, setSnakeGameOver] = useState(false);
  const [snakeScore, setSnakeScore] = useState(0);
  const [snakeHighScore, setSnakeHighScore] = useState(() => readStoredNumber('fa_best_arcade_snake'));

  const snakeLevel = Math.min(5, 1 + Math.floor(snakeScore / 50));

  const spawnSnakeOrb = useCallback((occupied: { x: number; y: number }[]) => {
    for (let i = 0; i < 120; i += 1) {
      const candidate = { x: Math.floor(Math.random() * 16), y: Math.floor(Math.random() * 16) };
      if (!occupied.some((seg) => seg.x === candidate.x && seg.y === candidate.y)) {
        return candidate;
      }
    }
    return { x: 2, y: 2 };
  }, []);

  const handleStartSnakeGame = () => {
    const initSnake = [
      { x: 8, y: 8 },
      { x: 8, y: 9 },
      { x: 8, y: 10 },
    ];
    setSnake(initSnake);
    setSnakeFood(spawnSnakeOrb(initSnake));
    setSnakeBonus(null);
    setSnakeDir('UP');
    setSnakeNextDir('UP');
    setSnakeScore(0);
    setSnakeGameOver(false);
    setSnakeRunning(true);
    playGameTone('snap', muted);
    onTrackGameStart?.();
  };

  const snakeTouchRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (activeTab !== 'snake') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (snakeGameOver || (!snakeRunning && snakeScore === 0)) {
          handleStartSnakeGame();
        } else {
          setSnakeRunning((r) => !r);
        }
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && snakeRunning) {
        e.preventDefault();
      }
      if ((e.key === 'ArrowUp' || e.code === 'KeyW') && snakeDir !== 'DOWN') setSnakeNextDir('UP');
      if ((e.key === 'ArrowDown' || e.code === 'KeyS') && snakeDir !== 'UP') setSnakeNextDir('DOWN');
      if ((e.key === 'ArrowLeft' || e.code === 'KeyA') && snakeDir !== 'RIGHT') setSnakeNextDir('LEFT');
      if ((e.key === 'ArrowRight' || e.code === 'KeyD') && snakeDir !== 'LEFT') setSnakeNextDir('RIGHT');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, snakeRunning, snakeGameOver, snakeScore, snakeDir]);

  useEffect(() => {
    if (!snakeRunning || snakeGameOver) return;
    const speedMs = Math.max(85, 160 - (snakeLevel - 1) * 16);
    const interval = window.setInterval(() => {
      setSnakeDir(snakeNextDir);
      setSnake((prev) => {
        const head = { ...prev[0] };
        if (snakeNextDir === 'UP') head.y -= 1;
        if (snakeNextDir === 'DOWN') head.y += 1;
        if (snakeNextDir === 'LEFT') head.x -= 1;
        if (snakeNextDir === 'RIGHT') head.x += 1;

        if (snakeWrapWalls) {
          if (head.x < 0) head.x = 15;
          if (head.x >= 16) head.x = 0;
          if (head.y < 0) head.y = 15;
          if (head.y >= 16) head.y = 0;
        } else if (head.x < 0 || head.x >= 16 || head.y < 0 || head.y >= 16) {
          setSnakeGameOver(true);
          setSnakeRunning(false);
          playGameTone('hit', muted);
          return prev;
        }

        if (prev.some((seg) => seg.x === head.x && seg.y === head.y)) {
          setSnakeGameOver(true);
          setSnakeRunning(false);
          playGameTone('hit', muted);
          return prev;
        }

        const next = [head, ...prev];
        const ateFood = head.x === snakeFood.x && head.y === snakeFood.y;
        const ateBonus = Boolean(snakeBonus && head.x === snakeBonus.x && head.y === snakeBonus.y);

        if (ateFood || ateBonus) {
          playGameTone(ateBonus ? 'gold' : 'match', muted);
          const newScore = snakeScore + (ateBonus ? 25 : 10);
          setSnakeScore(newScore);
          if (newScore > snakeHighScore) {
            setSnakeHighScore(newScore);
            writeStoredNumber('fa_best_arcade_snake', newScore);
          }
          if (ateFood) {
            const nextOrb = spawnSnakeOrb(next);
            setSnakeFood(nextOrb);
            if (!snakeBonus && Math.random() < 0.28) {
              setSnakeBonus(spawnSnakeOrb([...next, nextOrb]));
            }
          }
          if (ateBonus) {
            setSnakeBonus(null);
          }
        } else {
          next.pop();
        }
        return next;
      });
    }, speedMs);
    return () => window.clearInterval(interval);
  }, [snakeRunning, snakeGameOver, snakeNextDir, snakeFood, snakeBonus, snakeWrapWalls, snakeLevel, snakeScore, snakeHighScore, muted, spawnSnakeOrb]);

  // =========================================================================
  // GAME 5: GOLD PULSE SEQUENCE (3x3 Tactile Pattern & Reflex Challenge)
  // =========================================================================
  const [pulseStatus, setPulseStatus] = useState<'idle' | 'showing' | 'input' | 'gameover'>('idle');
  const [pulseSequence, setPulseSequence] = useState<number[]>([]);
  const [pulseStepIndex, setPulseStepIndex] = useState(0);
  const [pulseLitTile, setPulseLitTile] = useState<number | null>(null);
  const [pulseScore, setPulseScore] = useState(0);
  const [pulseBest, setPulseBest] = useState(() => readStoredNumber('fa_best_arcade_pulse'));
  const pulseTimerRefs = useRef<number[]>([]);

  const clearPulseTimers = useCallback(() => {
    pulseTimerRefs.current.forEach((id) => window.clearTimeout(id));
    pulseTimerRefs.current = [];
  }, []);

  useEffect(() => clearPulseTimers, [clearPulseTimers]);

  const [pulseTurbo, setPulseTurbo] = useState(false);

  const playPulseSequence = useCallback(
    (seq: number[]) => {
      clearPulseTimers();
      setPulseStatus('showing');
      setPulseStepIndex(0);
      const toneSequence: Array<'flip' | 'match' | 'gold' | 'snap'> = ['flip', 'match', 'gold', 'snap'];
      const stepGap = pulseTurbo ? 340 : 520;
      const litDuration = pulseTurbo ? 200 : 310;

      seq.forEach((tileIdx, i) => {
        const onDelay = 260 + i * stepGap;
        const offDelay = onDelay + litDuration;
        pulseTimerRefs.current.push(
          window.setTimeout(() => {
            setPulseLitTile(tileIdx);
            playGameTone(toneSequence[tileIdx % toneSequence.length], muted);
          }, onDelay),
          window.setTimeout(() => {
            setPulseLitTile(null);
          }, offDelay)
        );
      });

      const readyDelay = 260 + seq.length * stepGap + 60;
      pulseTimerRefs.current.push(
        window.setTimeout(() => {
          setPulseStatus('input');
        }, readyDelay)
      );
    },
    [clearPulseTimers, muted, pulseTurbo]
  );

  const handleStartPulse = () => {
    onTrackGameStart?.();
    const firstTile = Math.floor(Math.random() * 9);
    const initialSeq = [firstTile];
    setPulseSequence(initialSeq);
    setPulseScore(0);
    playPulseSequence(initialSeq);
  };

  const handlePulseTilePress = useCallback((tileIdx: number) => {
    if (pulseStatus !== 'input') return;
    setPulseLitTile(tileIdx);
    window.setTimeout(() => setPulseLitTile((prev) => (prev === tileIdx ? null : prev)), 180);

    const expected = pulseSequence[pulseStepIndex];
    if (tileIdx !== expected) {
      playGameTone('hit', muted);
      setPulseStatus('gameover');
      return;
    }

    playGameTone('match', muted);
    const nextStep = pulseStepIndex + 1;
    if (nextStep < pulseSequence.length) {
      setPulseStepIndex(nextStep);
      return;
    }

    const roundPoints = pulseSequence.length * (pulseTurbo ? 22 : 15);
    const nextScore = pulseScore + roundPoints;
    setPulseScore(nextScore);
    if (nextScore > pulseBest) {
      setPulseBest(nextScore);
      writeStoredNumber('fa_best_arcade_pulse', nextScore);
    }
    playGameTone('win', muted);
    const nextSeq = [...pulseSequence, Math.floor(Math.random() * 9)];
    setPulseSequence(nextSeq);
    window.setTimeout(() => playPulseSequence(nextSeq), 420);
  }, [pulseStatus, pulseSequence, pulseStepIndex, pulseScore, pulseBest, pulseTurbo, muted, playPulseSequence]);

  useEffect(() => {
    if (activeTab !== 'pulse' || pulseStatus !== 'input') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const digit = Number(e.key);
      if (digit >= 1 && digit <= 9) {
        e.preventDefault();
        handlePulseTilePress(digit - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, pulseStatus, handlePulseTilePress]);

  const best2048 = readStoredNumber(BEST_2048_KEY);
  const bestReflex = readStoredNumber(BEST_REFLEX_KEY);
  const bestTttStreak = readStoredNumber(BEST_TTT_STREAK_KEY);
  const totalArcadeMastery =
    masteryVersion * 0 +
    catcherHud.best +
    snakeHighScore +
    pulseBest +
    best2048 +
    bestReflex +
    bestTttStreak * 40 +
    (bestMoves > 0 ? 150 : 0);

  const rankTitle =
    totalArcadeMastery >= 1200
      ? lang === 'ar'
        ? 'رائد Family Apps'
        : 'Ecosystem Pioneer'
      : totalArcadeMastery >= 500
      ? lang === 'ar'
        ? 'معماري التوازن'
        : 'Master Architect'
      : totalArcadeMastery >= 150
      ? lang === 'ar'
        ? 'مستكشف متمرس'
        : 'Skilled Explorer'
      : lang === 'ar'
      ? 'بداية الرحلة'
      : 'Initiate';

  return (
    <section
      id="games"
      aria-labelledby="arcade-heading"
      className="border-b border-[var(--fa-border)] bg-[var(--fa-bg-alt)] text-[var(--fa-text)] transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        {/* Pavilion Header + Mastery & Sound Toggle */}
        <motion.div
          key={`arcade-head-${replaySeed}`}
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.32 / Math.max(0.4, motionConfig.speed), ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-semibold tracking-wider text-[var(--fa-accent)]">
              {t.arcade.kicker}
            </p>
            <h2
              id="arcade-heading"
              className="font-display text-3xl font-semibold tracking-tight sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {t.arcade.title}
            </h2>
            <p className="text-base text-[var(--fa-muted)]">
              {lang === 'ar'
                ? 'ثماني ألعاب متصفح متكاملة: سرعة البديهة، 2048 الذهبي، إكس أو الذكي، الثعبان، النبض، الشرر، الذاكرة، والشعار.'
                : 'Eight playable browser games: Reflex Sprint, 2048 Gold, Smart XO, Snake, Gold Pulse, Spark Catcher, Memory, and Emblem.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start">
            <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] px-4 py-2 text-xs">
              <span className="text-[var(--fa-muted)]">{lang === 'ar' ? 'الرتبة' : 'Rank'}: </span>
              <strong className="text-[var(--fa-primary)]">{rankTitle}</strong>
              <span className="mx-2 text-[var(--fa-muted)]">·</span>
              <span className="font-mono tabular-nums font-semibold text-[var(--fa-accent)]">
                {totalArcadeMastery} pts
              </span>
            </div>

            <button
              type="button"
              onClick={() => setMuted((prev) => !prev)}
              aria-pressed={muted}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] px-4 py-2 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {muted ? <VolumeX size={15} aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}
              <span>{muted ? t.arcade.soundMuted : t.arcade.soundOn}</span>
            </button>
          </div>
        </motion.div>

        {/* Mini-Game Switcher Tabs (8 Games) */}
        <div
          role="tablist"
          aria-label={t.arcade.title}
          className="mt-8 inline-flex flex-wrap gap-1.5 rounded-2xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-1.5"
        >
          {(
            [
              { id: 'catcher', label: t.arcade.tabs.catcher, icon: Sparkles },
              { id: 'memory', label: t.arcade.tabs.memory, icon: Layers },
              { id: 'emblem', label: t.arcade.tabs.emblem, icon: Grid },
              { id: 'snake', label: lang === 'ar' ? 'لعبة الثعبان' : 'Snake Arcade', icon: Gamepad2 },
              { id: 'pulse', label: lang === 'ar' ? 'النبض الذهبي' : 'Gold Pulse', icon: Zap },
              { id: 'merge2048', label: lang === 'ar' ? '2048 الذهبي' : '2048 Gold', icon: Grid2X2 },
              { id: 'reflex', label: lang === 'ar' ? 'سرعة البديهة' : 'Reflex Sprint', icon: Target },
              { id: 'tictactoe', label: lang === 'ar' ? 'إكس أو الذكي' : 'Smart XO', icon: Cpu },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)] shadow-sm'
                    : 'text-[var(--fa-text)] opacity-80 hover:opacity-100 hover:bg-[var(--fa-surface)]'
                }`}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Mini-Game Stage */}
        <div className="mt-8">
          <AnimatePresence mode="wait">
            {activeTab === 'catcher' && (
              <motion.div
                key="catcher"
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{
                  type: 'spring',
                  stiffness: motionConfig.stiffness,
                  damping: motionConfig.damping,
                }}
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="overflow-hidden border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 sm:p-7"
              >
                {/* Compact Unified HUD Perimeter Bar */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--fa-border)] pb-4">
                  <div className="flex flex-wrap items-center gap-5 sm:gap-7">
                    <div>
                      <span className="block text-[11px] text-[var(--fa-muted)]">{t.arcade.catcher.scoreLabel}</span>
                      <span
                        data-testid="catcher-score"
                        className="tabular-nums font-display text-2xl font-semibold text-[var(--fa-primary)]"
                      >
                        {catcherHud.score}
                      </span>
                    </div>

                    <div>
                      <span className="block text-[11px] text-[var(--fa-muted)]">{t.arcade.catcher.streakLabel}</span>
                      <span className="tabular-nums font-display text-2xl font-semibold">
                        x{catcherHud.streak}
                      </span>
                    </div>

                    <div>
                      <span className="block text-[11px] text-[var(--fa-muted)]">{t.arcade.catcher.bestLabel}</span>
                      <span className="tabular-nums font-display text-2xl font-semibold flex items-center gap-1.5">
                        <Trophy size={16} className="text-[var(--fa-accent)]" aria-hidden="true" />
                        {catcherHud.best}
                      </span>
                    </div>

                    <div>
                      <span className="block text-[11px] text-[var(--fa-muted)]">{t.arcade.catcher.livesLabel}</span>
                      <div className="flex items-center gap-1 pt-1" aria-label={`${catcherHud.lives}/3`}>
                        {[0, 1, 2].map((heartIdx) => (
                          <Heart
                            key={heartIdx}
                            size={16}
                            aria-hidden="true"
                            style={{
                              color: heartIdx < catcherHud.lives ? 'var(--fa-accent)' : 'var(--fa-border)',
                              fill: heartIdx < catcherHud.lives ? 'var(--fa-accent)' : 'transparent',
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCatcherTurbo((prev) => !prev)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        catcherTurbo
                          ? 'border-[var(--fa-accent)] bg-[var(--fa-accent)] text-[var(--fa-on-accent)]'
                          : 'border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)]'
                      }`}
                    >
                      <Zap size={13} aria-hidden="true" />
                      <span>{catcherTurbo ? (lang === 'ar' ? 'وضع سريع' : 'Turbo') : (lang === 'ar' ? 'سرعة عادية' : 'Normal')}</span>
                    </button>

                    {catcherHud.status === 'playing' || catcherHud.status === 'paused' ? (
                      <button
                        type="button"
                        onClick={togglePauseCatcher}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] px-4 py-2 text-xs font-semibold text-[var(--fa-text)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] transition-colors cursor-pointer"
                      >
                        {catcherHud.status === 'paused' ? (
                          <>
                            <Play size={14} aria-hidden="true" />
                            <span>{t.arcade.catcher.resumeBtn}</span>
                          </>
                        ) : (
                          <>
                            <Pause size={14} aria-hidden="true" />
                            <span>{t.arcade.catcher.pauseBtn}</span>
                          </>
                        )}
                      </button>
                    ) : null}
                  </div>
                </div>

                {/* Canvas Arena Stage */}
                <div className="relative mx-auto overflow-hidden rounded-xl border border-[var(--fa-border)]">
                  <canvas
                    ref={canvasRef}
                    data-testid="catcher-canvas"
                    width={840}
                    height={380}
                    onPointerMove={handleCanvasPointer}
                    onPointerDown={handleCanvasPointer}
                    className="block h-[290px] w-full sm:h-[360px] touch-none select-none cursor-crosshair"
                  />

                  {/* Title / Paused / Game Over Overlay */}
                  {catcherHud.status !== 'playing' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[var(--fa-bg)]/80 p-6">
                      <div className="max-w-md space-y-4 rounded-2xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-6 text-center text-[var(--fa-text)] shadow-lg">
                        <h3 className="font-display text-2xl font-semibold">
                          {catcherHud.status === 'title'
                            ? t.arcade.catcher.title
                            : catcherHud.status === 'paused'
                            ? t.arcade.catcher.pausedTitle
                            : t.arcade.catcher.gameOverTitle}
                        </h3>

                        {catcherHud.status === 'title' ? (
                          <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                            {t.arcade.catcher.rules}
                          </p>
                        ) : (
                          <div className="grid grid-cols-3 gap-2 py-2 text-xs tabular-nums">
                            <div className="rounded-lg bg-[var(--fa-bg)] p-2.5">
                              <span className="block text-[var(--fa-muted)]">{t.arcade.catcher.scoreLabel}</span>
                              <strong className="text-base">{catcherHud.score}</strong>
                            </div>
                            <div className="rounded-lg bg-[var(--fa-bg)] p-2.5">
                              <span className="block text-[var(--fa-muted)]">{t.arcade.catcher.caughtLabel}</span>
                              <strong className="text-base">{catcherHud.caughtCount}</strong>
                            </div>
                            <div className="rounded-lg bg-[var(--fa-bg)] p-2.5">
                              <span className="block text-[var(--fa-muted)]">{t.arcade.catcher.bestLabel}</span>
                              <strong className="text-base">{catcherHud.best}</strong>
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap justify-center gap-3">
                          {catcherHud.status === 'paused' ? (
                            <>
                              <button
                                type="button"
                                onClick={togglePauseCatcher}
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--fa-primary)] px-6 py-2.5 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
                              >
                                <Play size={14} aria-hidden="true" />
                                <span>{t.arcade.catcher.resumeBtn}</span>
                              </button>
                              <button
                                type="button"
                                onClick={startCatcherGame}
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--fa-border)] px-5 py-2.5 text-xs font-semibold cursor-pointer"
                              >
                                <RotateCcw size={14} aria-hidden="true" />
                                <span>{t.arcade.catcher.playAgainBtn}</span>
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              data-start="true"
                              onClick={startCatcherGame}
                              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--fa-primary)] px-6 py-2.5 text-xs font-semibold text-[var(--fa-on-primary)] transition-transform active:scale-95 cursor-pointer"
                            >
                              <Play size={14} aria-hidden="true" />
                              <span>
                                {catcherHud.status === 'gameover'
                                  ? t.arcade.catcher.playAgainBtn
                                  : t.arcade.catcher.startBtn}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <p className="mt-3 text-center text-xs text-[var(--fa-muted)]">
                  {t.arcade.catcher.controlsHint}
                </p>
              </motion.div>
            )}

            {activeTab === 'memory' && (
              <motion.div
                key="memory"
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{
                  type: 'spring',
                  stiffness: motionConfig.stiffness,
                  damping: motionConfig.damping,
                }}
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 sm:p-7"
              >
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                  <div className="space-y-5 lg:col-span-5">
                    <div className="space-y-2">
                      <h3 className="font-display text-2xl font-semibold">
                        {t.arcade.memory.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[var(--fa-muted)]">
                        {t.arcade.memory.rules}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 tabular-nums">
                      <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3.5">
                        <span className="block text-[11px] text-[var(--fa-muted)]">
                          {t.arcade.memory.pairsLabel}
                        </span>
                        <strong data-testid="memory-pairs" className="font-display text-2xl font-semibold">
                          {matchedPairs} / 8
                        </strong>
                      </div>
                      <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3.5">
                        <span className="block text-[11px] text-[var(--fa-muted)]">
                          {t.arcade.memory.movesLabel}
                        </span>
                        <strong data-testid="memory-moves" className="font-display text-2xl font-semibold">
                          {moves}
                        </strong>
                      </div>
                      <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3.5">
                        <span className="block text-[11px] text-[var(--fa-muted)]">
                          {lang === 'ar' ? 'الوقت' : 'Time'}
                        </span>
                        <strong className="font-display text-2xl font-semibold">
                          {memorySeconds}s
                        </strong>
                      </div>
                      <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3.5">
                        <span className="block text-[11px] text-[var(--fa-muted)]">
                          {t.arcade.memory.bestLabel}
                        </span>
                        <strong className="font-display text-2xl font-semibold">
                          {bestMoves > 0 ? bestMoves : '—'}
                        </strong>
                      </div>
                    </div>

                    {memoryCompleted ? (
                      <div className="rounded-xl border border-[var(--fa-accent)] bg-[var(--fa-primary)] p-4 space-y-3 text-[var(--fa-on-primary)]">
                        <p className="font-display text-lg font-semibold text-[var(--fa-accent)]">
                          {t.arcade.memory.winTitle}
                        </p>
                        <p className="text-xs opacity-90">{t.arcade.memory.winBody}</p>
                        <button
                          type="button"
                          onClick={handleResetMemory}
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--fa-accent)] px-4 py-2 text-xs font-semibold text-[var(--fa-on-accent)] cursor-pointer"
                        >
                          <RotateCcw size={14} aria-hidden="true" />
                          <span>{t.arcade.memory.playAgainBtn}</span>
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleResetMemory}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] px-4 py-2 text-xs font-semibold text-[var(--fa-text)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] transition-colors cursor-pointer"
                        >
                          <RotateCcw size={14} aria-hidden="true" />
                          <span>{t.arcade.memory.restartBtn}</span>
                        </button>
                        <button
                          type="button"
                          disabled={peekUsed || peekActive}
                          onClick={handlePeekMemory}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] px-4 py-2 text-xs font-semibold text-[var(--fa-accent)] disabled:opacity-45 transition-colors cursor-pointer"
                        >
                          <Eye size={14} aria-hidden="true" />
                          <span>
                            {peekUsed
                              ? lang === 'ar'
                                ? 'تم استخدام الكشف'
                                : 'Peek Used'
                              : lang === 'ar'
                              ? 'كشف خاطف (2ث)'
                              : 'Quick Peek (2s)'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 4x4 Interactive Card Grid */}
                  <div className="lg:col-span-7">
                    <div
                      data-testid="memory-grid"
                      className="mx-auto grid max-w-[440px] grid-cols-4 gap-2.5 sm:gap-3"
                    >
                      {cards.map((card, idx) => {
                        const revealed = card.flipped || card.matched || peekActive;
                        const label = t.arcade.memory.symbols[card.symbol];
                        return (
                          <button
                            key={card.uid}
                            type="button"
                            onClick={() => handleCardFlip(idx)}
                            disabled={revealed || lockedBoard}
                            aria-label={revealed ? label : `${t.arcade.memory.title} #${idx + 1}`}
                            aria-pressed={revealed}
                            className="group relative aspect-square cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fa-accent)] rounded-xl"
                            style={{ perspective: '700px' }}
                          >
                            <motion.div
                              initial={false}
                              animate={{
                                rotateY: revealed ? 0 : 180,
                                scale: card.matched ? [1, 1.07, 1] : 1,
                              }}
                              whileHover={!revealed && !reducedMotion ? { scale: 1.05 } : undefined}
                              whileTap={!revealed && !reducedMotion ? { scale: 0.95 } : undefined}
                              transition={{
                                duration: 0.28 / Math.max(0.5, motionConfig.speed),
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              className="relative h-full w-full"
                              style={{ transformStyle: 'preserve-3d' }}
                            >
                              {/* Front Face (Symbol) */}
                              <div
                                className={`absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-xl border p-2 text-[10px] font-semibold transition-colors ${
                                  card.matched
                                    ? 'border-[var(--fa-accent)] bg-[var(--fa-accent)] text-[var(--fa-on-accent)]'
                                    : 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                                }`}
                                style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                              >
                                {renderSymbolIcon(card.symbol)}
                                <span className="max-w-full truncate">{label}</span>
                              </div>

                              {/* Back Face (Upright F Monogram) */}
                              <div
                                className="absolute inset-0 flex items-center justify-center rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-2 text-[var(--fa-accent)] transition-colors group-hover:border-[var(--fa-accent)]"
                                style={{
                                  transform: 'rotateY(180deg)',
                                  backfaceVisibility: 'hidden',
                                  WebkitBackfaceVisibility: 'hidden',
                                }}
                              >
                                <span
                                  aria-hidden="true"
                                  className="font-display text-lg font-semibold opacity-65"
                                >
                                  F
                                </span>
                              </div>
                            </motion.div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'emblem' && (
              <motion.div
                key="emblem"
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{
                  type: 'spring',
                  stiffness: motionConfig.stiffness,
                  damping: motionConfig.damping,
                }}
              >
                <EmblemStudio
                  lang={lang}
                  sanctuaryMode={sanctuaryMode}
                  blueprintGridActive={blueprintGridActive}
                  onToggleBlueprintGrid={onToggleBlueprintGrid}
                  embedded
                  onTone={(tone) => playGameTone(tone, muted)}
                  onFirstInteract={onTrackGameStart}
                />
              </motion.div>
            )}

            {activeTab === 'snake' && (
              <motion.div
                key="snake"
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="overflow-hidden border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 sm:p-7"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--fa-border)] pb-4">
                  <div className="flex flex-wrap items-center gap-6 tabular-nums">
                    <div>
                      <span className="block text-[11px] text-[var(--fa-muted)]">{lang === 'ar' ? 'النقاط' : 'Score'}</span>
                      <span className="font-display text-2xl font-semibold text-[var(--fa-primary)]">{snakeScore}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[var(--fa-muted)]">{lang === 'ar' ? 'المستوى' : 'Level'}</span>
                      <span className="font-display text-2xl font-semibold">L{snakeLevel}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[var(--fa-muted)]">{lang === 'ar' ? 'الأعلى' : 'Best'}</span>
                      <span className="font-display text-2xl font-semibold text-[var(--fa-accent)]">{snakeHighScore}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSnakeWrapWalls((prev) => !prev)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--fa-text)] cursor-pointer"
                    >
                      <span>
                        {snakeWrapWalls
                          ? lang === 'ar'
                            ? 'جدران مفتوحة'
                            : 'Wrap Walls'
                          : lang === 'ar'
                          ? 'جدران كلاسيكية'
                          : 'Solid Walls'}
                      </span>
                    </button>
                    {!snakeRunning ? (
                      <button
                        type="button"
                        onClick={handleStartSnakeGame}
                        className="inline-flex min-h-[38px] items-center gap-2 rounded-xl bg-[var(--fa-primary)] px-4 py-2 text-xs font-semibold text-[var(--fa-on-primary)] hover:opacity-90 cursor-pointer"
                      >
                        <Play size={14} />
                        <span>{snakeGameOver ? (lang === 'ar' ? 'إعادة اللعب' : 'Play Again') : (lang === 'ar' ? 'ابدأ اللعبة' : 'Start Game')}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSnakeRunning(false)}
                        className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] px-4 py-2 text-xs font-semibold text-[var(--fa-text)] cursor-pointer"
                      >
                        <Pause size={14} />
                        <span>{lang === 'ar' ? 'إيقاف مؤقت' : 'Pause'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div
                  onTouchStart={(e) => {
                    const touch = e.touches[0];
                    snakeTouchRef.current = { x: touch.clientX, y: touch.clientY };
                  }}
                  onTouchEnd={(e) => {
                    if (!snakeTouchRef.current) return;
                    const touch = e.changedTouches[0];
                    const dx = touch.clientX - snakeTouchRef.current.x;
                    const dy = touch.clientY - snakeTouchRef.current.y;
                    snakeTouchRef.current = null;
                    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
                    if (Math.abs(dx) > Math.abs(dy)) {
                      if (dx > 0 && snakeDir !== 'LEFT') setSnakeNextDir('RIGHT');
                      else if (dx < 0 && snakeDir !== 'RIGHT') setSnakeNextDir('LEFT');
                    } else {
                      if (dy > 0 && snakeDir !== 'UP') setSnakeNextDir('DOWN');
                      else if (dy < 0 && snakeDir !== 'DOWN') setSnakeNextDir('UP');
                    }
                  }}
                  className="relative mx-auto aspect-square max-w-[420px] rounded-2xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3 flex flex-col items-center justify-center overflow-hidden touch-none select-none"
                >
                  <div className="grid grid-cols-16 w-full h-full gap-[1px] bg-[var(--fa-border)]/30 rounded-xl overflow-hidden p-1" dir="ltr">
                    {Array.from({ length: 16 * 16 }).map((_, idx) => {
                      const x = idx % 16;
                      const y = Math.floor(idx / 16);
                      const isSnakeHead = snake[0].x === x && snake[0].y === y;
                      const isSnakeBody = snake.slice(1).some((s) => s.x === x && s.y === y);
                      const isFood = snakeFood.x === x && snakeFood.y === y;
                      const isBonus = Boolean(snakeBonus && snakeBonus.x === x && snakeBonus.y === y);

                      return (
                        <div
                          key={idx}
                          className={`w-full h-full rounded-[2px] transition-colors flex items-center justify-center ${
                            isSnakeHead
                              ? 'bg-[var(--fa-primary)]'
                              : isSnakeBody
                              ? 'bg-[var(--fa-primary)]/70'
                              : isBonus
                              ? 'bg-[var(--fa-accent)] ring-1 ring-[var(--fa-primary)]'
                              : isFood
                              ? 'bg-[var(--fa-accent)]'
                              : 'bg-[var(--fa-surface)]'
                          }`}
                        >
                          {isSnakeHead && <span className="h-1.5 w-1.5 rounded-full bg-[var(--fa-accent)]" />}
                        </div>
                      );
                    })}
                  </div>

                  {(!snakeRunning || snakeGameOver) && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 space-y-3">
                      <h3 className="font-display text-xl font-bold text-white">
                        {snakeGameOver ? (lang === 'ar' ? 'انتهت اللعبة!' : 'Game Over!') : (lang === 'ar' ? 'لعبة الثعبان المطورة' : 'Enhanced Snake Arcade')}
                      </h3>
                      <p className="text-xs text-white/80 max-w-xs">
                        {lang === 'ar'
                          ? 'تحكم بأسهم لوحة المفاتيح أو WASD أو أزرار اللمس. الجواهر الذهبية تمنح +25 نقطة!'
                          : 'Steer with Arrow keys, WASD, or touch buttons. Rare golden orbs award +25 bonus points!'}
                      </p>
                      <button
                        type="button"
                        onClick={handleStartSnakeGame}
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--fa-primary)] px-6 py-2.5 text-xs font-semibold text-[var(--fa-on-primary)] shadow-lg hover:scale-105 transition-transform cursor-pointer"
                      >
                        <Play size={15} />
                        <span>{snakeGameOver ? (lang === 'ar' ? 'إعادة المحاولة' : 'Try Again') : (lang === 'ar' ? 'ابدأ التحدي' : 'Start Challenge')}</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => { if (snakeDir !== 'DOWN') setSnakeNextDir('UP'); }}
                    className="w-12 h-12 rounded-xl bg-[var(--fa-primary)]/10 border border-[var(--fa-primary)]/30 text-[var(--fa-primary)] flex items-center justify-center hover:bg-[var(--fa-primary)] hover:text-white transition-colors cursor-pointer"
                    aria-label="Up"
                  >
                    ▲
                  </button>
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => { if (snakeDir !== 'RIGHT') setSnakeNextDir('LEFT'); }}
                      className="w-12 h-12 rounded-xl bg-[var(--fa-primary)]/10 border border-[var(--fa-primary)]/30 text-[var(--fa-primary)] flex items-center justify-center hover:bg-[var(--fa-primary)] hover:text-white transition-colors cursor-pointer"
                      aria-label="Left"
                    >
                      ◀
                    </button>
                    <button
                      type="button"
                      onClick={() => { if (snakeDir !== 'LEFT') setSnakeNextDir('RIGHT'); }}
                      className="w-12 h-12 rounded-xl bg-[var(--fa-primary)]/10 border border-[var(--fa-primary)]/30 text-[var(--fa-primary)] flex items-center justify-center hover:bg-[var(--fa-primary)] hover:text-white transition-colors cursor-pointer"
                      aria-label="Right"
                    >
                      ▶
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => { if (snakeDir !== 'UP') setSnakeNextDir('DOWN'); }}
                    className="w-12 h-12 rounded-xl bg-[var(--fa-primary)]/10 border border-[var(--fa-primary)]/30 text-[var(--fa-primary)] flex items-center justify-center hover:bg-[var(--fa-primary)] hover:text-white transition-colors cursor-pointer"
                    aria-label="Down"
                  >
                    ▼
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'pulse' && (
              <motion.div
                key="pulse"
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="overflow-hidden border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 sm:p-7"
              >
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                  <div className="space-y-5 lg:col-span-5">
                    <div className="space-y-2">
                      <h3 className="font-display text-2xl font-semibold">
                        {lang === 'ar' ? 'مصفوفة النبض الذهبي' : 'Gold Pulse Sequence'}
                      </h3>
                      <p className="text-sm leading-relaxed text-[var(--fa-muted)]">
                        {lang === 'ar'
                          ? 'راقب تسلسل الإضاءة والنبرات الصوتية في المصفوفة ثم أعد تكرار النمط بالترتيب الدقيق.'
                          : 'Watch the illuminated geometric sequence and repeat the exact pattern across the 3x3 tactile matrix.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 tabular-nums">
                      <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3.5">
                        <span className="block text-[11px] text-[var(--fa-muted)]">
                          {lang === 'ar' ? 'الجولة' : 'Round'}
                        </span>
                        <strong className="font-display text-2xl font-semibold text-[var(--fa-primary)]">
                          {pulseSequence.length}
                        </strong>
                      </div>
                      <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3.5">
                        <span className="block text-[11px] text-[var(--fa-muted)]">
                          {lang === 'ar' ? 'النقاط' : 'Score'}
                        </span>
                        <strong className="font-display text-2xl font-semibold">
                          {pulseScore}
                        </strong>
                      </div>
                      <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3.5">
                        <span className="block text-[11px] text-[var(--fa-muted)]">
                          {lang === 'ar' ? 'الأعلى' : 'Best'}
                        </span>
                        <strong className="font-display text-2xl font-semibold text-[var(--fa-accent)]">
                          {pulseBest}
                        </strong>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-4 text-xs font-medium">
                      {pulseStatus === 'idle' && (
                        <span>
                          {lang === 'ar'
                            ? 'اضغط "ابدأ التحدي" لمشاهدة النمط الأول.'
                            : 'Press "Start Challenge" to reveal the opening sequence.'}
                        </span>
                      )}
                      {pulseStatus === 'showing' && (
                        <span className="text-[var(--fa-accent)] font-semibold">
                          {lang === 'ar' ? 'انتبه للنمط المضيء...' : 'Watch the illuminated sequence...'}
                        </span>
                      )}
                      {pulseStatus === 'input' && (
                        <span className="text-[var(--fa-primary)] font-semibold">
                          {lang === 'ar'
                            ? `دورك! (${pulseStepIndex} / ${pulseSequence.length})`
                            : `Your turn! (${pulseStepIndex} / ${pulseSequence.length})`}
                        </span>
                      )}
                      {pulseStatus === 'gameover' && (
                        <span className="text-red-500 font-semibold">
                          {lang === 'ar'
                            ? `انتهى التحدي عند الجولة ${pulseSequence.length} — مجموعك ${pulseScore}`
                            : `Sequence missed at round ${pulseSequence.length} — Total ${pulseScore}`}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleStartPulse}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--fa-primary)] px-6 py-2.5 text-xs font-semibold text-[var(--fa-on-primary)] hover:opacity-95 transition-opacity cursor-pointer"
                      >
                        {pulseStatus === 'gameover' ? <RotateCcw size={14} /> : <Play size={14} />}
                        <span>
                          {pulseStatus === 'idle'
                            ? lang === 'ar'
                              ? 'ابدأ التحدي'
                              : 'Start Challenge'
                            : lang === 'ar'
                            ? 'جولة جديدة'
                            : 'Restart Sequence'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPulseTurbo((prev) => !prev)}
                        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          pulseTurbo
                            ? 'border-[var(--fa-accent)] bg-[var(--fa-accent)] text-[var(--fa-on-accent)]'
                            : 'border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)]'
                        }`}
                      >
                        <Zap size={13} />
                        <span>{pulseTurbo ? (lang === 'ar' ? 'تيربو (+50%)' : 'Turbo (+50%)') : (lang === 'ar' ? 'سرعة قياسية' : 'Standard')}</span>
                      </button>
                    </div>
                  </div>

                  {/* 3x3 Tactile Matrix */}
                  <div className="lg:col-span-7">
                    <div className="mx-auto grid max-w-[360px] grid-cols-3 gap-3" dir="ltr">
                      {Array.from({ length: 9 }).map((_, idx) => {
                        const lit = pulseLitTile === idx;
                        return (
                          <motion.button
                            key={idx}
                            type="button"
                            disabled={pulseStatus !== 'input'}
                            onClick={() => handlePulseTilePress(idx)}
                            whileTap={pulseStatus === 'input' && !reducedMotion ? { scale: 0.94 } : undefined}
                            aria-label={`Tile ${idx + 1}`}
                            className={`aspect-square rounded-2xl border font-mono text-sm font-semibold transition-all cursor-pointer flex items-center justify-center ${
                              lit
                                ? 'border-[var(--fa-accent)] bg-[var(--fa-accent)] text-[var(--fa-on-accent)] shadow-lg scale-[1.03]'
                                : pulseStatus === 'input'
                                ? 'border-[var(--fa-border-strong)] bg-[var(--fa-bg)] text-[var(--fa-text)] hover:border-[var(--fa-primary)] hover:bg-[var(--fa-primary)]/10'
                                : 'border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-muted)] opacity-75 cursor-default'
                            }`}
                          >
                            <span>0{idx + 1}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'merge2048' && (
              <Game2048Gold
                key="merge2048"
                lang={lang}
                muted={muted}
                reducedMotion={reducedMotion}
                onTrackGameStart={onTrackGameStart}
                onBestUpdated={() => setMasteryVersion((v) => v + 1)}
              />
            )}

            {activeTab === 'reflex' && (
              <GameReflexSprint
                key="reflex"
                lang={lang}
                muted={muted}
                reducedMotion={reducedMotion}
                onTrackGameStart={onTrackGameStart}
                onBestUpdated={() => setMasteryVersion((v) => v + 1)}
              />
            )}

            {activeTab === 'tictactoe' && (
              <GameSmartTicTacToe
                key="tictactoe"
                lang={lang}
                muted={muted}
                reducedMotion={reducedMotion}
                onTrackGameStart={onTrackGameStart}
                onBestUpdated={() => setMasteryVersion((v) => v + 1)}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
