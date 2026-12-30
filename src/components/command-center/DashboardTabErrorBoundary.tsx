import React from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import type { Language } from '../../types/ecosystem';

interface DashboardTabErrorBoundaryProps {
  lang: Language;
  resetKey: string;
  onGoHome: () => void;
  children: React.ReactNode;
}

interface DashboardTabErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class DashboardTabErrorBoundary extends React.Component<
  DashboardTabErrorBoundaryProps,
  DashboardTabErrorBoundaryState
> {
  state: DashboardTabErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): DashboardTabErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || '',
    };
  }

  componentDidUpdate(prevProps: DashboardTabErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isAr = this.props.lang === 'ar';
    return (
      <div
        role="alert"
        className="rounded-[var(--cmd-radius)] border border-red-500/40 bg-red-500/10 p-6 space-y-4 text-xs sm:text-sm"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle size={20} className="text-red-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-red-700 dark:text-red-300">
              {isAr
                ? 'حدث خطأ غير متوقع أثناء عرض هذا القسم'
                : 'An unexpected error occurred in this section'}
            </h2>
            <p className="text-[var(--cmd-muted)] leading-relaxed">
              {isAr
                ? 'لم تتأثر بياناتك المحفوظة. يمكنك إعادة تحميل هذا القسم أو العودة إلى النظرة العامة.'
                : 'Your saved cloud data is safe. You can retry loading this view or return to Overview.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, errorMessage: '' })}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-4 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
          >
            <RefreshCw size={13} />
            <span>{isAr ? 'إعادة المحاولة' : 'Retry Section'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, errorMessage: '' });
              this.props.onGoHome();
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-4 text-xs font-semibold cursor-pointer"
          >
            <Home size={13} />
            <span>{isAr ? 'العودة للنظرة العامة' : 'Go to Overview'}</span>
          </button>
        </div>
      </div>
    );
  }
}
