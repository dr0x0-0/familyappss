export type EmblemPieceId = 'spine' | 'topBar' | 'goldNode' | 'midBar';

export interface EmblemPiece {
  id: EmblemPieceId;
  placedSlot: EmblemPieceId | null;
  rotation: number; // 0, 90, 180, 270
  targetRotation: number;
}

export const PIECE_ORDER: EmblemPieceId[] = ['spine', 'topBar', 'goldNode', 'midBar'];

export function createInitialPuzzleState(): EmblemPiece[] {
  return [
    { id: 'spine', placedSlot: null, rotation: 90, targetRotation: 0 },
    { id: 'topBar', placedSlot: null, rotation: 0, targetRotation: 0 },
    { id: 'goldNode', placedSlot: null, rotation: 0, targetRotation: 0 },
    { id: 'midBar', placedSlot: null, rotation: 180, targetRotation: 0 },
  ];
}

export function normalizeRotation(deg: number): number {
  const mod = ((deg % 360) + 360) % 360;
  return mod;
}

export function rotatePiece(
  pieces: EmblemPiece[],
  pieceId: EmblemPieceId,
  stepDegrees = 90
): EmblemPiece[] {
  return pieces.map((piece) =>
    piece.id === pieceId
      ? { ...piece, rotation: normalizeRotation(piece.rotation + stepDegrees) }
      : piece
  );
}

export function placePieceInSlot(
  pieces: EmblemPiece[],
  pieceId: EmblemPieceId,
  slotId: EmblemPieceId
): EmblemPiece[] {
  // Only allow placing into matching slot or freeing occupied slot cleanly
  if (pieceId !== slotId) {
    return pieces;
  }

  return pieces.map((piece) =>
    piece.id === pieceId ? { ...piece, placedSlot: slotId } : piece
  );
}

export function removePieceFromSlot(
  pieces: EmblemPiece[],
  pieceId: EmblemPieceId
): EmblemPiece[] {
  return pieces.map((piece) =>
    piece.id === pieceId ? { ...piece, placedSlot: null } : piece
  );
}

export function isPieceAligned(piece: EmblemPiece): boolean {
  return (
    piece.placedSlot === piece.id &&
    normalizeRotation(piece.rotation) === normalizeRotation(piece.targetRotation)
  );
}

export function getAlignedCount(pieces: EmblemPiece[]): number {
  return pieces.filter(isPieceAligned).length;
}

export function isPuzzleCompleted(pieces: EmblemPiece[]): boolean {
  return pieces.length > 0 && pieces.every(isPieceAligned);
}
