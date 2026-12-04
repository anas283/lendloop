"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

type State = { error: Error | null };

/**
 * Convex query hooks throw into the nearest error boundary. This keeps a
 * failed requests query from taking down the rest of the dashboard.
 */
export class QueryErrorBoundary extends Component<
  { label: string; children: ReactNode },
  State
> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`Failed to load ${this.props.label}`, error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p className="font-medium">Could not load {this.props.label}.</p>
          <p className="mt-1">{this.state.error.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="mt-3 rounded-full border border-red-300 px-3 py-1.5 font-medium transition-colors hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
