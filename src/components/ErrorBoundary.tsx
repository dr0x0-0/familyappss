import React from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Unexpected application error.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--fa-bg)] px-4 text-[var(--fa-text)]">
          <div className="max-w-md w-full rounded-2xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-6 space-y-4 text-center shadow-lg">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--fa-primary)] text-[var(--fa-on-primary)]">
              <ShieldAlert size={22} aria-hidden="true" />
            </div>
            <h1 className="font-display text-xl font-semibold">
              Something went wrong
            </h1>
            <p className="text-xs leading-relaxed text-[var(--fa-muted)] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[var(--fa-primary)] px-5 py-2 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
            >
              <RefreshCw size={14} aria-hidden="true" />
              <span>Reload Application</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
