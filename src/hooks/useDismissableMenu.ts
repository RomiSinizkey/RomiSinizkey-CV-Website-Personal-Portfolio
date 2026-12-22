import { useCallback, useEffect, useId, useRef, useState, type FocusEvent } from "react";
import { useLocation } from "react-router-dom";

/**
 * Open/close behavior of a navbar menu (the phone menu and the desktop "More" dropdown).
 *
 * Opening moves focus to the current item, or the first one. The menu closes on Escape (focus returns to
 * the trigger), on a press outside, when Tab leaves it, on any page change, and when the screen no longer
 * matches `layoutQuery`, the layout the menu belongs to. "Outside" includes the ASK AI launcher, so a menu
 * and the assistant are never open together.
 */
export function useDismissableMenu<Panel extends HTMLElement>(layoutQuery: string) {
  // "Open" is tied to the current page, so any route change (also back/forward) closes the menu.
  // The path is included because the history key alone is "default" for hash-only changes.
  const location = useLocation();
  const pageKey = `${location.key}:${location.pathname}`;
  const [openKey, setOpenKey] = useState<string | null>(null);
  const isOpen = openKey === pageKey;

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<Panel | null>(null);
  const panelId = useId();

  const open = () => setOpenKey(pageKey);
  const close = useCallback((restoreFocus = false) => {
    setOpenKey(null);
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
  }, []);
  const toggle = () => (isOpen ? close() : open());

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      close();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    const frame = requestAnimationFrame(() => {
      const panel = panelRef.current;
      (panel?.querySelector<HTMLElement>("[aria-current]") ?? panel?.querySelector<HTMLElement>("a"))?.focus({ preventScroll: true });
    });

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      cancelAnimationFrame(frame);
    };
  }, [isOpen, close]);

  useEffect(() => {
    const media = window.matchMedia(layoutQuery);
    const onChange = () => {
      if (!media.matches) close();
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [layoutQuery, close]);

  // A null target means the window lost focus: keep the menu open.
  const onPanelBlur = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (next && !panelRef.current?.contains(next) && !triggerRef.current?.contains(next)) close();
  };

  return { isOpen, open, close, toggle, triggerRef, panelRef, panelId, onPanelBlur };
}
