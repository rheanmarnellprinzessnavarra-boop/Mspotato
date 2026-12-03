import React from 'react';
import { RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Uncaught application error:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage = 'Something went wrong while loading your desk.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && typeof parsed.error === 'string') {
          friendlyMessage = `Permission or sync issue (${parsed.operationType}): ${parsed.error}`;
        }
      } catch {
        // Keep friendly fallback message
      }

      return (
        <div className="min-h-screen bg-[#F6EFE4] text-[#241B14] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#FCF8F0] border border-[#DECFAF] p-8 text-center shadow-lg">
            <h1 className="font-serif text-2xl font-semibold mb-2">
              A page came loose
            </h1>
            <p className="text-sm text-[#5E4936] mb-6 leading-relaxed">
              {friendlyMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[#23473B] text-[#FAF4E8] hover:bg-[#19352C] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload Desk</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
