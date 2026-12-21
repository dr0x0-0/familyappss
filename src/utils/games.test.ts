import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createCatcherInitialState,
  createMemoryDeck,
  evaluateMemoryPair,
  isItemCaught,
  stepCatcherGame,
} from './games';

test('createMemoryDeck builds 16 cards with 8 matching pairs', () => {
  const deck = createMemoryDeck(() => 0.42);
  assert.equal(deck.length, 16);

  const counts = deck.reduce<Record<string, number>>((acc, c) => {
    acc[c.symbol] = (acc[c.symbol] ?? 0) + 1;
    return acc;
  }, {});
  for (const symbol of Object.keys(counts)) {
    assert.equal(counts[symbol], 2);
  }
});

test('evaluateMemoryPair marks matching cards and resets non-matching cards', () => {
  const deck = createMemoryDeck(() => 0.5);
  const firstSymbol = deck[0].symbol;
  const matchingIdx = deck.findIndex((c, i) => i !== 0 && c.symbol === firstSymbol);
  const mismatchIdx = deck.findIndex((c) => c.symbol !== firstSymbol);

  const matchResult = evaluateMemoryPair(deck, 0, matchingIdx);
  assert.equal(matchResult.isMatch, true);
  assert.equal(matchResult.nextCards[0].matched, true);
  assert.equal(matchResult.nextCards[matchingIdx].matched, true);

  const mismatchResult = evaluateMemoryPair(deck, 0, mismatchIdx);
  assert.equal(mismatchResult.isMatch, false);
  assert.equal(mismatchResult.nextCards[0].flipped, false);
  assert.equal(mismatchResult.nextCards[mismatchIdx].flipped, false);
});

test('stepCatcherGame scores caught gold & emerald sparks and ends on 0 lives', () => {
  const init = createCatcherInitialState('playing');
  const withGold = {
    ...init,
    items: [
      { id: 1, kind: 'gold' as const, x: 0.5, y: 0.87, speed: 0.4, radius: 0.026 },
      { id: 2, kind: 'static' as const, x: 0.5, y: 0.87, speed: 0.4, radius: 0.026 },
    ],
  };

  assert.equal(isItemCaught(withGold.items[0], 0.5, 0.18), true);
  const { nextState, events } = stepCatcherGame(withGold, 0.016, 0, null, () => 0.1);
  assert.equal(events.caughtGold, 1);
  assert.equal(events.hitStatic, 1);
  assert.equal(nextState.score, 10);
  assert.equal(nextState.lives, 2);

  // Depleting final life triggers gameover
  const lowLives = {
    ...nextState,
    lives: 1,
    items: [{ id: 3, kind: 'static' as const, x: 0.5, y: 0.87, speed: 0.4, radius: 0.026 }],
  };
  const finalStep = stepCatcherGame(lowLives, 0.016, 0, null, () => 0.1);
  assert.equal(finalStep.events.gameOver, true);
  assert.equal(finalStep.nextState.status, 'gameover');
});
