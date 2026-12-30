import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error:', error, info.componentStack);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas flex items-center justify-center px-4">
          <div className="max-w-md w-full nb-card p-8 text-center space-y-4">
            <h1 className="font-display text-2xl font-bold text-ink">Something went wrong</h1>
            <p className="text-sm text-body leading-relaxed">
              Please refresh the page to continue using TAX SAHAY.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[46px] px-6 py-2.5 nb-btn bg-civic text-white text-sm font-semibold hover:bg-civic-hover cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
