export type MemorySymbolId =
  | 'fmark'
  | 'compass'
  | 'solar'
  | 'orbit'
  | 'grid'
  | 'leaf'
  | 'crescent'
  | 'prism';

export interface MemoryCard {
  uid: string;
  symbol: MemorySymbolId;
  flipped: boolean;
  matched: boolean;
}

export const MEMORY_SYMBOLS: MemorySymbolId[] = [
  'fmark',
  'compass',
  'solar',
  'orbit',
  'grid',
  'leaf',
  'crescent',
  'prism',
];

export function createMemoryDeck(seedRandom: () => number = Math.random): MemoryCard[] {
  const doubled = [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS];
  // Fisher-Yates shuffle
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(seedRandom() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled.map((symbol, idx) => ({
    uid: `${symbol}-${idx}`,
    symbol,
    flipped: false,
    matched: false,
  }));
}

export function evaluateMemoryPair(
  cards: MemoryCard[],
  firstIdx: number,
  secondIdx: number
): { nextCards: MemoryCard[]; isMatch: boolean; allMatched: boolean } {
  const first = cards[firstIdx];
  const second = cards[secondIdx];
  if (!first || !second || firstIdx === secondIdx) {
    return { nextCards: cards, isMatch: false, allMatched: false };
  }

  const isMatch = first.symbol === second.symbol;
  const nextCards = cards.map((card, idx) => {
    if (idx === firstIdx || idx === secondIdx) {
      return isMatch
        ? { ...card, flipped: true, matched: true }
        : { ...card, flipped: false };
    }
    return card;
  });

  const allMatched = nextCards.every((c) => c.matched);
  return { nextCards, isMatch, allMatched };
}

export type FallingItemKind = 'gold' | 'emerald' | 'static';

export interface FallingItem {
  id: number;
  kind: FallingItemKind;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  speed: number; // normalized units per second
  radius: number; // normalized radius
}

export interface CatcherGameState {
  status: 'title' | 'playing' | 'paused' | 'gameover';
  collectorX: number; // normalized 0..1
  collectorWidth: number; // normalized width
  score: number;
  lives: number;
  streak: number;
  caughtCount: number;
  items: FallingItem[];
  spawnTimer: number;
  elapsed: number;
  nextId: number;
}

export function createCatcherInitialState(
  status: CatcherGameState['status'] = 'title'
): CatcherGameState {
  return {
    status,
    collectorX: 0.5,
    collectorWidth: 0.18,
    score: 0,
    lives: 3,
    streak: 0,
    caughtCount: 0,
    items: [],
    spawnTimer: 0.25,
    elapsed: 0,
    nextId: 1,
  };
}

export function isItemCaught(
  item: Pick<FallingItem, 'x' | 'y' | 'radius'>,
  collectorX: number,
  collectorWidth: number,
  collectorY = 0.88
): boolean {
  const halfW = collectorWidth / 2 + item.radius * 0.6;
  const verticalHit = item.y + item.radius >= collectorY - 0.03 && item.y - item.radius <= collectorY + 0.05;
  const horizontalHit = Math.abs(item.x - collectorX) <= halfW;
  return verticalHit && horizontalHit;
}

export interface CatcherStepEvents {
  caughtGold: number;
  caughtEmerald: number;
  hitStatic: number;
  gameOver: boolean;
}

export function stepCatcherGame(
  state: CatcherGameState,
  dt: number,
  inputDir: -1 | 0 | 1,
  targetX: number | null = null,
  rand: () => number = Math.random
): { nextState: CatcherGameState; events: CatcherStepEvents } {
  const clampedDt = Math.min(Math.max(dt, 0), 0.05);
  const events: CatcherStepEvents = {
    caughtGold: 0,
    caughtEmerald: 0,
    hitStatic: 0,
    gameOver: false,
  };

  if (state.status !== 'playing') {
    return { nextState: state, events };
  }

  const halfW = state.collectorWidth / 2;
  let collectorX = state.collectorX;
  if (targetX !== null) {
    collectorX = Math.min(1 - halfW, Math.max(halfW, targetX));
  } else if (inputDir !== 0) {
    collectorX = Math.min(1 - halfW, Math.max(halfW, collectorX + inputDir * 0.85 * clampedDt));
  }

  const elapsed = state.elapsed + clampedDt;
  const difficultyMultiplier = 1 + Math.min(elapsed / 45, 1.1);
  let spawnTimer = state.spawnTimer - clampedDt;
  let nextId = state.nextId;
  const items: FallingItem[] = [];

  if (spawnTimer <= 0) {
    const roll = rand();
    const kind: FallingItemKind = roll < 0.58 ? 'gold' : roll < 0.80 ? 'emerald' : 'static';
    items.push({
      id: nextId++,
      kind,
      x: 0.08 + rand() * 0.84,
      y: -0.04,
      speed: (kind === 'emerald' ? 0.42 : kind === 'static' ? 0.38 : 0.34) * difficultyMultiplier,
      radius: kind === 'emerald' ? 0.028 : 0.026,
    });
    spawnTimer = Math.max(0.32, 0.78 - Math.min(elapsed * 0.008, 0.38));
  }

  let score = state.score;
  let lives = state.lives;
  let streak = state.streak;
  let caughtCount = state.caughtCount;

  for (const prevItem of state.items) {
    const moved: FallingItem = {
      ...prevItem,
      y: prevItem.y + prevItem.speed * clampedDt,
    };

    if (isItemCaught(moved, collectorX, state.collectorWidth)) {
      if (moved.kind === 'gold') {
        streak += 1;
        score += 10 + Math.min(streak - 1, 5) * 2;
        caughtCount += 1;
        events.caughtGold += 1;
      } else if (moved.kind === 'emerald') {
        streak += 1;
        score += 25 + Math.min(streak - 1, 5) * 5;
        caughtCount += 1;
        events.caughtEmerald += 1;
      } else {
        lives = Math.max(0, lives - 1);
        streak = 0;
        events.hitStatic += 1;
      }
      continue;
    }

    if (moved.y - moved.radius > 1.05) {
      // Missing a gold/emerald resets streak quietly without punishing lives aggressively
      if (moved.kind !== 'static') {
        streak = 0;
      }
      continue;
    }

    items.push(moved);
  }

  let nextStatus: CatcherGameState['status'] = state.status;
  if (lives <= 0) {
    nextStatus = 'gameover';
    events.gameOver = true;
  }

  return {
    nextState: {
      ...state,
      status: nextStatus,
      collectorX,
      score,
      lives,
      streak,
      caughtCount,
      items,
      spawnTimer,
      elapsed,
      nextId,
    },
    events,
  };
}
