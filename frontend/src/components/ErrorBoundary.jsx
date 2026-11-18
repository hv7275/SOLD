import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("React ErrorBoundary caught error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-2xl mx-auto my-12 p-8 bg-rose-50 border-2 border-rose-300 rounded-3xl text-rose-900 space-y-4">
          <h2 className="text-xl font-bold">⚠️ Rendering Error Detected</h2>
          <p className="text-sm font-semibold">{this.state.error?.toString()}</p>
          <pre className="text-xs bg-rose-100 p-4 rounded-xl overflow-x-auto whitespace-pre-wrap">
            {this.state.errorInfo?.componentStack || this.state.error?.stack}
          </pre>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-rose-800 text-white text-xs font-bold rounded-xl"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
