// Coming back from the issuer with the browser's Back button can restore the page exactly as it was
// left, still waiting for the redirect that took it away.
import { useEffect, useEffectEvent } from "react";

/** Calls `onRestore` when the browser shows the page again from its back/forward cache. */
export function useRestoredPage(onRestore: () => void): void {
  const restore = useEffectEvent(onRestore);
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) restore();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);
}
