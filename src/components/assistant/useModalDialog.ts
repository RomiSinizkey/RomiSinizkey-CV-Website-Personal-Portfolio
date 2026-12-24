import { useEffect, useRef } from "react";

const FOCUSABLE = "a[href], button:not(:disabled), textarea, [tabindex='0']";

/**
 * Keyboard behavior of a dialog that covers the page: Escape closes it and Tab stays inside it.
 * Listens on the document, so it also works after a click on something that cannot have focus.
 */
export function useModalDialog<Dialog extends HTMLElement>(isOpen: boolean, onClose: () => void) {
  const dialogRef = useRef<Dialog | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.isComposing) {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const items = [...dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const edge = event.shiftKey ? items[0] : items[items.length - 1];
      const isInside = dialogRef.current.contains(document.activeElement);
      if (isInside && document.activeElement !== edge) return;

      event.preventDefault();
      (event.shiftKey ? items[items.length - 1] : items[0]).focus();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  return dialogRef;
}
