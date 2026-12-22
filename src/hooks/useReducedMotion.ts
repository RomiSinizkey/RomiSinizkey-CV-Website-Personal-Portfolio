import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

/** Whether the visitor asked their device for less motion. CSS animations are handled in global.css. */
export function prefersReducedMotion() {
  return window.matchMedia(QUERY).matches;
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** Like `prefersReducedMotion`, and re-renders when the setting changes. */
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, prefersReducedMotion);
}
