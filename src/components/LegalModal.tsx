import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import type { Language } from '../types/ecosystem';
import { useResolvedCopy } from '../context/SiteLiveContentContext';

export type LegalTopic = 'about' | 'privacy' | 'terms';

interface LegalModalProps {
  topic: LegalTopic | null;
  lang: Language;
  sanctuaryMode: boolean;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  topic,
  lang,
  sanctuaryMode,
  onClose,
}) => {
  const t = useResolvedCopy(lang);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!topic) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 0);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [topic, onClose]);

  const content = topic ? t.footer.legalContent[topic] : null;

  return (
    <AnimatePresence>
      {topic && content && (
        <motion.div
          key="legal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 md:backdrop-blur-xs"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key={topic}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="legal-modal-title"
            data-theme-mode={sanctuaryMode ? 'dark' : 'light'}
            style={{ borderRadius: 'var(--fa-radius)' }}
            className="w-full max-w-xl max-h-[85vh] overflow-y-auto border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-6 sm:p-8 text-[var(--fa-text)] shadow-xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[var(--fa-border)] pb-4">
              <h3
                id="legal-modal-title"
                className="font-display text-xl font-semibold text-[var(--fa-primary)]"
              >
                {content.title}
              </h3>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label={t.modal.close}
                className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] cursor-pointer transition-colors"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-[var(--fa-muted)]">
              {content.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
