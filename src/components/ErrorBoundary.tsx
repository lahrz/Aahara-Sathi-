import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Aahara Saathi ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E2DFD5] rounded-2xl p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-[#1B4332]">
              Something went wrong
            </h2>
            <p className="mt-2 text-sm text-[#4A5850]">
              We ran into an unexpected error while loading this view. Your saved local progress is safe.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="mt-4 min-h-[44px] px-4 py-2 bg-[#1B4332] text-white text-sm font-semibold rounded-xl cursor-pointer"
            >
              Reload View
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
