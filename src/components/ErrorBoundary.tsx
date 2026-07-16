import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

type Props = { children: ReactNode };
type State = { error: Error | null; info: ErrorInfo | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, info: null };

  static getDerivedStateFromError(error: Error) {
    return { error, info: null };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.setState({ error, info });
    console.error("[Pombo] render error:", error, info);
  }

  render() {
    const { error, info } = this.state;
    if (!error) return this.props.children;

    return (
      <div className="min-h-screen bg-[#0a0f1c] font-mono text-[#e7ecf3]">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#f56c6c]/40 bg-[#f56c6c]/10 px-3 py-1 text-[12px] text-[#f56c6c]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#f56c6c]" />
            o Pombo tropeçou
          </div>

          <h1 className="mb-2 text-2xl font-semibold tracking-tight">
            Erro de renderização
          </h1>

          <pre className="overflow-auto rounded-lg border border-[#1a2438] bg-[#070b14] p-4 text-[12.5px] leading-relaxed text-[#f56c6c]">
            {error.message}
            {"\n\n"}
            {error.stack}
          </pre>

          {info?.componentStack && (
            <pre className="mt-3 overflow-auto rounded-lg border border-[#1a2438] bg-[#070b14] p-4 text-[12px] leading-relaxed text-[#808ea5]">
              {info.componentStack}
            </pre>
          )}
        </div>
      </div>
    );
  }
}