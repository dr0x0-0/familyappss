import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialPuzzleState,
  getAlignedCount,
  isPuzzleCompleted,
  normalizeRotation,
  placePieceInSlot,
  removePieceFromSlot,
  rotatePiece,
} from './puzzle';

test('initial puzzle state starts incomplete with 0 aligned pieces', () => {
  const state = createInitialPuzzleState();
  assert.equal(state.length, 4);
  assert.equal(getAlignedCount(state), 0);
  assert.equal(isPuzzleCompleted(state), false);
});

test('normalizeRotation wraps negative and >=360 angles cleanly', () => {
  assert.equal(normalizeRotation(450), 90);
  assert.equal(normalizeRotation(-90), 270);
  assert.equal(normalizeRotation(360), 0);
});

test('placing and rotating pieces to target orientation completes the puzzle', () => {
  let state = createInitialPuzzleState();

  // Place all pieces in matching slots
  state = placePieceInSlot(state, 'spine', 'spine');
  state = placePieceInSlot(state, 'topBar', 'topBar');
  state = placePieceInSlot(state, 'goldNode', 'goldNode');
  state = placePieceInSlot(state, 'midBar', 'midBar');

  // topBar and goldNode start at 0 deg; spine starts at 90 deg; midBar starts at 180 deg
  assert.equal(getAlignedCount(state), 2);
  assert.equal(isPuzzleCompleted(state), false);

  // Rotate spine 3 times (90 -> 180 -> 270 -> 0)
  state = rotatePiece(state, 'spine', 90);
  state = rotatePiece(state, 'spine', 90);
  state = rotatePiece(state, 'spine', 90);

  // Rotate midBar 2 times (180 -> 270 -> 0)
  state = rotatePiece(state, 'midBar', 90);
  state = rotatePiece(state, 'midBar', 90);

  assert.equal(getAlignedCount(state), 4);
  assert.equal(isPuzzleCompleted(state), true);

  // Removing a piece reverts completion
  state = removePieceFromSlot(state, 'goldNode');
  assert.equal(isPuzzleCompleted(state), false);
  assert.equal(getAlignedCount(state), 3);
});

test('placePieceInSlot rejects placing a piece into a mismatched slot', () => {
  const state = createInitialPuzzleState();
  const next = placePieceInSlot(state, 'spine', 'topBar');
  assert.equal(next[0]?.placedSlot, null);
});
