'use client';

import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class MermaidErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('MermaidErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="bg-destructive/10 border border-destructive/50 rounded-lg p-4 my-4">
            <p className="text-sm text-destructive font-medium mb-2">
              Mermaid Diagram Error
            </p>
            <p className="text-xs text-destructive/80 mb-2">
              {this.state.error?.message || 'An error occurred while rendering the diagram'}
            </p>
            <p className="text-xs text-muted-foreground">
              The note is still accessible - you can edit it to fix the diagram syntax.
            </p>
          </div>
        )
      );
    }

    return this.props.children;
  }
}
