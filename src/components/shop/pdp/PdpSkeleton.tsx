import { cn } from "@/lib/utils";

/**
 * Layout-stable skeleton for the Product Detail Page.
 *
 * Mirrors the real PDP grid (gallery on the left, details on the right)
 * so when live data arrives the content lands in the same slots — no
 * layout shift, no jump. Uses a subtle pulse tied to the design tokens
 * rather than a bright shimmer so it feels like a placeholder, not an
 * animation.
 */
const Bar = ({ className }: { className?: string }) => (
  <div
    className={cn(
      "animate-pulse rounded-md bg-foreground/[0.06]",
      className,
    )}
  />
);

export default function PdpSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-[1240px] px-4 pt-3 pb-6 sm:pt-4 md:px-6"
      aria-busy="true"
      aria-live="polite"
    >
      {/* Breadcrumbs */}
      <div className="mb-4 flex items-center gap-2">
        <Bar className="h-3 w-16" />
        <Bar className="h-3 w-3 rounded-full" />
        <Bar className="h-3 w-20" />
        <Bar className="h-3 w-3 rounded-full" />
        <Bar className="h-3 w-32" />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,48fr)_minmax(0,52fr)] lg:gap-14">
        {/* Gallery column */}
        <div className="space-y-3">
          <div className="relative h-[clamp(280px,78vw,420px)] w-full overflow-hidden rounded-md bg-foreground/[0.05] sm:h-[440px] lg:h-[min(500px,calc(100dvh-var(--header-height,180px)-120px))] lg:min-h-[380px]">
            <div className="absolute inset-0 animate-pulse bg-foreground/[0.02]" />
          </div>
          <div className="flex gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Bar key={i} className="h-16 w-16 rounded-md" />
            ))}
          </div>
        </div>

        {/* Details column */}
        <div className="space-y-5">
          <div className="space-y-3">
            <Bar className="h-4 w-24" />
            <Bar className="h-8 w-4/5" />
            <Bar className="h-8 w-2/3" />
          </div>

          <div className="flex items-center gap-3">
            <Bar className="h-4 w-28" />
            <Bar className="h-4 w-16" />
          </div>

          <div className="flex items-baseline gap-3">
            <Bar className="h-9 w-28" />
            <Bar className="h-5 w-16" />
          </div>

          <div className="space-y-2 pt-1">
            <Bar className="h-3.5 w-full" />
            <Bar className="h-3.5 w-11/12" />
            <Bar className="h-3.5 w-9/12" />
          </div>

          {/* Variant swatches */}
          <div className="space-y-3 pt-2">
            <Bar className="h-3.5 w-20" />
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Bar key={i} className="h-10 w-20 rounded-full" />
              ))}
            </div>
          </div>

          {/* Quantity + CTA */}
          <div className="flex flex-col gap-3 pt-3 sm:flex-row sm:items-center">
            <Bar className="h-12 w-32 rounded-full" />
            <Bar className="h-12 flex-1 rounded-full" />
          </div>

          {/* Highlights strip */}
          <div className="grid grid-cols-2 gap-3 pt-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-2 rounded-xl border border-border-subtle/60 p-3"
              >
                <Bar className="h-8 w-8 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Bar className="h-2.5 w-full" />
                  <Bar className="h-2.5 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}