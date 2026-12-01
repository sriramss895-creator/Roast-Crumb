import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
  onErrorCaptured?: (error: Error, componentStack: string) => void;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  componentStack: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      componentStack: '',
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected rendering error',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    const stack = info.componentStack || '';
    this.setState({ componentStack: stack });
    if (this.props.onErrorCaptured) {
      this.props.onErrorCaptured(error, stack);
    }
  }

  handleReset = (): void => {
    this.setState({
      hasError: false,
      errorMessage: '',
      componentStack: '',
    });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-2xl border border-[#A62626]/30 bg-white p-6 text-[#141715]"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A62626]">
            Recovered by Error Boundary
          </p>
          <h3 className="mt-2 font-display text-xl font-semibold">
            {this.props.fallbackTitle ?? 'This component encountered a runtime error'}
          </h3>
          <p className="mt-2 font-mono text-xs text-[#555D57] break-words">
            {this.state.errorMessage}
          </p>
          {this.state.componentStack && (
            <pre className="mt-3 max-h-28 overflow-auto rounded-lg bg-[#EFF2EF] p-3 font-mono text-[11px] text-[#141715]">
              {this.state.componentStack.trim()}
            </pre>
          )}
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#1B4D3E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#143B2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
          >
            Reset Boundary
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
