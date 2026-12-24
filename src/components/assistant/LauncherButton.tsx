import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import "./LauncherButton.css";

const LETTERS = Array.from("ASK");

/** The floating "ASK" button. One letter at a time fills with orange; hovering fills all of them. With reduced motion only hovering does. */
export function LauncherButton({ onOpen, autoFocus }: { onOpen: () => void; autoFocus: boolean }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useReducedMotion();
  const isCycling = !hovered && !reducedMotion;

  useEffect(() => {
    if (!isCycling) return;

    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % LETTERS.length);
    }, 1600);

    return () => clearInterval(interval);
  }, [isCycling]);

  return (
    <div className="aiw-launcher-wrap">
      <button
        type="button"
        onClick={onOpen}
        className="aiw-launcher-button aiw-launcher-animated"
        aria-label="Ask: quick answers"
        aria-haspopup="dialog"
        autoFocus={autoFocus}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <span className="aiw-launcher-text" aria-hidden="true">
          {LETTERS.map((letter, index) => (
            <span key={letter} className={cn("aiw-launcher-letter", isCycling && index === activeIndex && "active")}>
              <span className="aiw-launcher-letter-fill">{letter}</span>
              <span className="aiw-launcher-letter-base">{letter}</span>
            </span>
          ))}
        </span>
      </button>
    </div>
  );
}
