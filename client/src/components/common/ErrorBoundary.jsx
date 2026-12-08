import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      console.error('Uncaught UI error:', error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#001D14] px-4 text-[#F7E7CE]">
          <div className="cyber-card max-w-md rounded-2xl p-8 text-center">
            <h1 className="font-display text-2xl font-bold text-[#F7E7CE]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#F7E7CE]/75">
              An unexpected error occurred while rendering this page.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="cyber-btn-primary mt-6 rounded-xl px-6 py-2.5 text-sm font-bold"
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
