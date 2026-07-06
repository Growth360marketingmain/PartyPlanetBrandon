import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

/**
 * Scrolls the window to the top on route change.
 *
 * Fires when pathname OR search string changes, so shop filter /
 * pagination changes (which only update ?query params) also snap
 * back to the top. Hash links (e.g. /page#reviews) are left alone
 * so the browser can handle the anchor jump natively.
 */
export const ScrollToTop = () => {
  const { pathname, search, hash } = useLocation();
  const firstRun = useRef(true);

  useEffect(() => {
    // Preserve initial scroll position (e.g. deep link with #anchor
    // handled by the browser, or restored history state).
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (hash) return;
    // "instant" is a valid ScrollBehavior in modern browsers but not yet in
    // older TS lib types — use a string cast rather than an `as` type assertion
    // so this doesn't silently break if the type definition catches up.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    // Also reset the documentElement/body scroll in case a nested
    // scroll container is the actual scroller.
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname, search, hash]);

  return null;
};

export default ScrollToTop;
