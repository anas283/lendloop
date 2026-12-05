"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle } from "@/components/ui/icons";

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
          className="mt-4 rounded-2xl border border-[#eccabf] bg-clay-soft/60 p-5 text-sm text-[#93351f]"
        >
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/60">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <p className="font-semibold">
                Could not load {this.props.label}.
              </p>
              <p className="mt-1 text-[#a8533c]">{this.state.error.message}</p>
              <button
                type="button"
                onClick={() => this.setState({ error: null })}
                className="mt-3 rounded-full border border-[#dcae9e] bg-white/70 px-3.5 py-1.5 text-xs font-semibold transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a8402a]/30 focus-visible:ring-offset-2"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
