export default function SkipLink() {
  return (
    <a
      href="#main-content"
      className="
        sr-only focus:not-sr-only
        focus:fixed focus:left-4 focus:top-4 focus:z-[1000]
        focus:rounded-md focus:bg-foreground focus:px-4 focus:py-2
        focus:text-sm focus:font-semibold focus:text-background
        focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
      "
    >
      Skip to main content
    </a>
  );
}