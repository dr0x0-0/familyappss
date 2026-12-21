import React, { useState } from 'react';
import { motion } from 'motion/react';
import { RotateCw, RotateCcw, Grid, CheckCircle2 } from 'lucide-react';
import type { Language } from '../types/ecosystem';
import { getCopy } from '../data/translations';
import {
  createInitialPuzzleState,
  getAlignedCount,
  isPieceAligned,
  isPuzzleCompleted,
  PIECE_ORDER,
  placePieceInSlot,
  removePieceFromSlot,
  rotatePiece,
  type EmblemPieceId,
} from '../utils/puzzle';
import type { SoundEffectType } from '../utils/sound';

interface EmblemStudioProps {
  lang: Language;
  sanctuaryMode?: boolean;
  blueprintGridActive: boolean;
  onToggleBlueprintGrid: () => void;
  embedded?: boolean;
  onTone?: (type: SoundEffectType) => void;
  onFirstInteract?: () => void;
}

const SLOT_COORDS: Record<
  EmblemPieceId,
  { x: string; y: string; w: string; h: string }
> = {
  spine: { x: '26%', y: '18%', w: '16%', h: '64%' },
  goldNode: { x: '26%', y: '18%', w: '16%', h: '16%' },
  topBar: { x: '42%', y: '18%', w: '34%', h: '16%' },
  midBar: { x: '42%', y: '44%', w: '25%', h: '15%' },
};

export const EmblemStudio: React.FC<EmblemStudioProps> = ({
  lang,
  sanctuaryMode = false,
  blueprintGridActive,
  onToggleBlueprintGrid,
  embedded = false,
  onTone,
  onFirstInteract,
}) => {
  const t = getCopy(lang);
  const [pieces, setPieces] = useState(createInitialPuzzleState);
  const [selectedPieceId, setSelectedPieceId] = useState<EmblemPieceId | null>('spine');
  const [moveCount, setMoveCount] = useState(0);

  const alignedCount = getAlignedCount(pieces);
  const completed = isPuzzleCompleted(pieces);

  const handleSelectOrPlaceSlot = (slotId: EmblemPieceId) => {
    if (moveCount === 0) onFirstInteract?.();
    const existing = pieces.find((p) => p.placedSlot === slotId);
    if (existing) {
      setSelectedPieceId(existing.id);
      const next = rotatePiece(pieces, existing.id, 90);
      setPieces(next);
      setMoveCount((m) => m + 1);
      onTone?.(isPuzzleCompleted(next) ? 'win' : 'flip');
      return;
    }

    if (selectedPieceId) {
      const next = placePieceInSlot(pieces, selectedPieceId, slotId);
      setPieces(next);
      setMoveCount((m) => m + 1);
      if (isPuzzleCompleted(next)) {
        onTone?.('win');
      } else if (next !== pieces) {
        onTone?.('snap');
      }
    }
  };

  const handleDropOnSlot = (
    e: React.DragEvent<HTMLButtonElement>,
    slotId: EmblemPieceId
  ) => {
    e.preventDefault();
    if (moveCount === 0) onFirstInteract?.();
    const draggedId = e.dataTransfer.getData('text/plain') as EmblemPieceId;
    if (PIECE_ORDER.includes(draggedId)) {
      setSelectedPieceId(draggedId);
      const next = placePieceInSlot(pieces, draggedId, slotId);
      setPieces(next);
      setMoveCount((m) => m + 1);
      onTone?.(isPuzzleCompleted(next) ? 'win' : 'snap');
    }
  };

  const handleReset = () => {
    setPieces(createInitialPuzzleState());
    setSelectedPieceId('spine');
    setMoveCount(0);
    onTone?.('snap');
  };

  const renderPieceGraphic = (id: EmblemPieceId, rotation: number) => {
    const bgStyle =
      id === 'goldNode'
        ? { backgroundColor: 'var(--fa-accent)' }
        : id === 'topBar'
        ? { backgroundColor: 'var(--fa-primary-deep)' }
        : { backgroundColor: 'var(--fa-primary)' };

    const shapeClass =
      id === 'spine'
        ? 'w-4 h-12 rounded-sm'
        : id === 'topBar'
        ? 'w-12 h-4 rounded-sm'
        : id === 'midBar'
        ? 'w-9 h-4 rounded-sm'
        : 'w-5 h-5 rounded-xs';

    return (
      <div
        className={`${shapeClass} transition-transform duration-200`}
        style={{ ...bgStyle, transform: `rotate(${rotation}deg)` }}
      />
    );
  };

  const innerContent = (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
      {/* Instructions & Piece Tray */}
      <div className="space-y-6 lg:col-span-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-[var(--fa-accent)]">
            {t.studio.kicker}
          </p>
          <h3
            id="emblem-studio-heading"
            className="font-display text-2xl font-semibold tracking-tight sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            {t.studio.title}
          </h3>
          <p className="text-sm sm:text-base text-[var(--fa-muted)]">
            {t.studio.subtitle}
          </p>
        </div>

        <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
          {t.studio.instructions}
        </p>

        {/* Piece Selector Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {pieces.map((piece) => {
            const isSelected = selectedPieceId === piece.id;
            const aligned = isPieceAligned(piece);
            const placed = piece.placedSlot !== null;

            return (
              <motion.div
                key={piece.id}
                whileHover={{ y: -2 }}
                draggable={!placed}
                onDragStart={(e) => {
                  const ev = e as unknown as React.DragEvent<HTMLDivElement>;
                  ev.dataTransfer?.setData('text/plain', piece.id);
                  setSelectedPieceId(piece.id);
                }}
                className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition-colors ${
                  isSelected
                    ? 'border-[var(--fa-accent)] bg-[var(--fa-bg)]'
                    : 'border-[var(--fa-border)] bg-[var(--fa-bg)]/70'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (placed) {
                      setPieces((prev) => removePieceFromSlot(prev, piece.id));
                    }
                    setSelectedPieceId(piece.id);
                  }}
                  className="flex flex-1 items-center gap-3 text-start cursor-pointer min-h-[40px]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--fa-bg-alt)] shrink-0">
                    {renderPieceGraphic(piece.id, piece.rotation)}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[var(--fa-text)]">
                      {t.studio.pieceNames[piece.id]}
                    </div>
                    <div className="tabular-nums text-[11px] text-[var(--fa-muted)]">
                      {piece.rotation}° {aligned ? (lang === 'ar' ? '· متوازن' : '· OK') : ''}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPieceId(piece.id);
                    const next = rotatePiece(pieces, piece.id, 90);
                    setPieces(next);
                    setMoveCount((m) => m + 1);
                    onTone?.(isPuzzleCompleted(next) ? 'win' : 'flip');
                  }}
                  aria-label={`${t.studio.rotateBtn} ${t.studio.pieceNames[piece.id]}`}
                  className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] text-[var(--fa-primary)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] cursor-pointer shrink-0 transition-colors"
                >
                  <RotateCw size={14} aria-hidden="true" />
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Studio Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-4">
            <span
              data-testid="puzzle-progress"
              className="tabular-nums text-xs font-semibold text-[var(--fa-accent)]"
            >
              {t.studio.progressLabel(alignedCount, pieces.length)}
            </span>
            <span className="tabular-nums text-xs text-[var(--fa-muted)]">
              {t.arcade.memory.movesLabel}: {moveCount}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleBlueprintGrid}
              aria-pressed={blueprintGridActive}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                blueprintGridActive
                  ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                  : 'border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)]'
              }`}
            >
              <Grid size={14} aria-hidden="true" />
              <span>{t.studio.blueprintToggle}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3.5 py-2 text-xs font-medium text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer whitespace-nowrap transition-colors"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t.studio.resetBtn}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive F Drafting Board */}
      <div className="lg:col-span-6">
        <div
          style={{ borderRadius: 'var(--fa-radius)' }}
          className={`relative mx-auto aspect-square max-w-[400px] overflow-hidden border p-6 transition-colors duration-300 ${
            completed
              ? 'border-[var(--fa-accent)] bg-[var(--fa-primary-deep)] text-[var(--fa-on-primary)]'
              : 'border-[var(--fa-border)] bg-[var(--fa-bg)]'
          }`}
        >
          {/* Drafting coordinate lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-25"
          >
            {Array.from({ length: 36 }).map((_, idx) => (
              <div
                key={idx}
                className="border border-[var(--fa-border)]"
              />
            ))}
          </div>

          {/* Placement Slots */}
          {PIECE_ORDER.map((slotId) => {
            const coords = SLOT_COORDS[slotId];
            const placedPiece = pieces.find((p) => p.placedSlot === slotId);
            const aligned = placedPiece ? isPieceAligned(placedPiece) : false;

            return (
              <button
                key={slotId}
                type="button"
                onClick={() => handleSelectOrPlaceSlot(slotId)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDropOnSlot(e, slotId)}
                aria-label={
                  lang === 'ar'
                    ? `موضع ${t.studio.pieceNames[slotId]}`
                    : `${t.studio.pieceNames[slotId]} slot`
                }
                style={{
                  left: coords.x,
                  top: coords.y,
                  width: coords.w,
                  height: coords.h,
                }}
                className={`absolute flex items-center justify-center rounded-md border-2 border-dashed transition-colors cursor-pointer ${
                  placedPiece
                    ? aligned
                      ? 'border-[var(--fa-accent)] bg-transparent'
                      : 'border-[var(--fa-primary)] bg-[var(--fa-primary)]/15'
                    : selectedPieceId === slotId
                    ? 'border-[var(--fa-accent)] bg-[var(--fa-surface)]'
                    : 'border-[var(--fa-border-strong)] bg-[var(--fa-bg-alt)]/35 hover:border-[var(--fa-accent)]'
                }`}
              >
                {placedPiece && (
                  <div
                    className="h-full w-full rounded-sm transition-transform duration-200"
                    style={{
                      backgroundColor:
                        placedPiece.id === 'goldNode'
                          ? 'var(--fa-accent)'
                          : placedPiece.id === 'topBar'
                          ? completed
                            ? 'var(--fa-on-primary)'
                            : 'var(--fa-primary-deep)'
                          : completed
                          ? 'var(--fa-on-primary)'
                          : 'var(--fa-primary)',
                      transform: `rotate(${placedPiece.rotation}deg)`,
                    }}
                  />
                )}
              </button>
            );
          })}

          {/* Completion Banner */}
          {completed && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute inset-x-4 bottom-4 flex items-center justify-center gap-2 rounded-xl border border-[var(--fa-accent)] bg-[var(--fa-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--fa-on-primary)] shadow-sm"
            >
              <CheckCircle2 size={15} className="text-[var(--fa-accent)] shrink-0" aria-hidden="true" />
              <span>{t.studio.completedBanner}</span>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );

  if (embedded) {
    return (
      <div
        data-theme-mode={sanctuaryMode ? 'dark' : 'light'}
        style={{ borderRadius: 'var(--fa-radius)' }}
        className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 sm:p-7 text-[var(--fa-text)]"
      >
        {innerContent}
      </div>
    );
  }

  return (
    <section
      aria-labelledby="emblem-studio-heading"
      className="border-b border-[var(--fa-border)] bg-[var(--fa-bg-alt)] text-[var(--fa-text)] transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        {innerContent}
      </div>
    </section>
  );
};
