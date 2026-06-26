import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Scrolls the window to the top on route change.
 * Hash links (e.g. /page#reviews) are left alone so the browser
 * can handle the anchor jump natively.
 */
export const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) return;
    // "instant" is a valid ScrollBehavior in modern browsers but not yet in
    // older TS lib types — use a string cast rather than an `as` type assertion
    // so this doesn't silently break if the type definition catches up.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);

  return null;
};

export default ScrollToTop;
