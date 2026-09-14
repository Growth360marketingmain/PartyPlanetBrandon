import { Component, type ErrorInfo, type ReactNode } from "react";

/**
 * App-wide safety net.
 *
 * React only surfaces render/lifecycle crashes to class components via
 * `componentDidCatch`, so this has to stay a class. Two distinct cases:
 *
 * 1. Chunk-load failures — a shopper is mid-session when a new build ships,
 *    so a lazily-imported route (Shop / Product / Cart / Checkout) 404s.
 *    `<Suspense>` does NOT catch a rejected dynamic import, so without this
 *    boundary the whole tree unmounts to a blank white page. We reload once
 *    (guarded by sessionStorage so we can never loop) to pick up the new
 *    build.
 * 2. Any other render crash — show a readable panel with a reload action
 *    instead of a white screen.
 */

const RELOAD_FLAG = "pp:chunk-reload";

const isChunkLoadError = (error: unknown): boolean => {
  if (!error) return false;
  const name = (error as { name?: string }).name ?? "";
  const message = (error as { message?: string }).message ?? "";
  return (
    name === "ChunkLoadError" ||
    /Loading (CSS )?chunk|dynamically imported module|Importing a module script failed|Failed to fetch dynamically imported/i.test(
      message,
    )
  );
};

type Props = { children: ReactNode };
type State = { crashed: boolean };

class ErrorBoundary extends Component<Props, State> {
  state: State = { crashed: false };

  static getDerivedStateFromError(): State {
    return { crashed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[error-boundary]", error, info.componentStack);
    if (!isChunkLoadError(error)) return;
    // Stale build: reload once to fetch the current chunks. The flag keeps a
    // persistently broken deploy from reload-looping the browser.
    try {
      if (sessionStorage.getItem(RELOAD_FLAG)) return;
      sessionStorage.setItem(RELOAD_FLAG, "1");
    } catch {
      // Storage unavailable (private mode / blocked) — skip the auto-reload
      // rather than risk a loop, the manual button below still works.
      return;
    }
    window.location.reload();
  }

  private handleReload = () => {
    try {
      sessionStorage.removeItem(RELOAD_FLAG);
    } catch {
      /* ignore */
    }
    window.location.reload();
  };

  render() {
    if (!this.state.crashed) return this.props.children;
    return (
      <div className="flex min-h-[60vh] w-full items-center justify-center px-6 py-16">
        <div className="w-full max-w-md rounded-[18px] bg-card p-8 text-center ring-1 ring-header-border/80 shadow-soft">
          <h1 className="text-xl font-semibold text-foreground">
            Something went wrong
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            This page didn&apos;t load properly. Reloading usually fixes it.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Reload the page
          </button>
          <a
            href="/"
            className="mt-3 inline-block text-sm font-medium text-muted-foreground underline-offset-4 hover:underline"
          >
            Go to the homepage
          </a>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
