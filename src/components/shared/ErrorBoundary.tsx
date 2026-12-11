import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { normalizeError } from '@/lib/utils';

interface ErrorBoundaryProps {
  readonly children: ReactNode;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
  readonly message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const normalized = normalizeError(error);
    return {
      hasError: true,
      message: normalized.message,
    };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled application error:', error, info.componentStack);
  }

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0D1117] p-6 text-[#E6EDF3]">
          <div className="max-w-md rounded-[2px] border border-[#F85149]/40 bg-[#161B22] p-6">
            <div className="flex items-center gap-2.5 text-[#F85149]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-sm font-semibold uppercase tracking-wider">Application Error</h2>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#8B949E]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                window.location.reload();
              }}
              className="mt-4 rounded-[2px] border border-[#388BFD]/60 bg-[#1F6FEB] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#388BFD]"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
