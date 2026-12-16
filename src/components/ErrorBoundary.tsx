import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('JAWAI CONNECT ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F4EE] text-[#1A1D1B] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-8 space-y-4">
            <h1 className="font-serif text-2xl font-medium text-[#1A1D1B]">
              Something went wrong while loading this section
            </h1>
            <p className="text-sm text-[#4C524E] leading-relaxed">
              Please refresh the page or return to the JAWAI CONNECT home page.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  const isChunkError = /dynamically imported module|loading chunk/i.test(
                    this.state.errorMessage
                  );
                  if (isChunkError) {
                    window.location.reload();
                    return;
                  }
                  this.setState({ hasError: false, errorMessage: '' });
                }}
                className="h-10 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] transition-colors cursor-pointer"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="h-10 px-4 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] transition-colors cursor-pointer"
              >
                Refresh Page
              </button>
              <a
                href="/"
                className="h-10 px-4 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] text-sm font-medium inline-flex items-center hover:border-[#1C3B2E] transition-colors"
              >
                Back to Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
