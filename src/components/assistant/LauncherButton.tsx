import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "./LauncherButton.css";

const LETTERS = Array.from("ASK AI");
const LETTER_INDEXES = LETTERS.flatMap((letter, index) => (letter === " " ? [] : [index]));

/** The floating "ASK AI" button. One letter at a time fills with orange; hovering fills all of them. With reduced motion only hovering does. */
export function LauncherButton({ onOpen, autoFocus }: { onOpen: () => void; autoFocus: boolean }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useReducedMotion();
  const isCycling = !hovered && !reducedMotion;

  useEffect(() => {
    if (!isCycling) return;

    const interval = setInterval(() => {
      setActiveIndex((current) => LETTER_INDEXES[(LETTER_INDEXES.indexOf(current) + 1) % LETTER_INDEXES.length]);
    }, 1600);

    return () => clearInterval(interval);
  }, [isCycling]);

  return (
    <div className="aiw-launcher-wrap">
      <button
        type="button"
        onClick={onOpen}
        className="aiw-launcher-button aiw-launcher-animated"
        aria-label="Ask AI assistant"
        aria-haspopup="dialog"
        autoFocus={autoFocus}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <span className="aiw-launcher-text" aria-hidden="true">
          {LETTERS.map((letter, index) => {
            const isSpace = letter === " ";
            const isActive = isCycling && index === activeIndex;

            return (
              <span key={index} className={`aiw-launcher-letter${isSpace ? " is-space" : ""}${isActive ? " active" : ""}`}>
                {!isSpace && (
                  <span className="aiw-launcher-letter-fill" aria-hidden="true">
                    {letter}
                  </span>
                )}
                <span className="aiw-launcher-letter-base">{isSpace ? "\u00A0" : letter}</span>
              </span>
            );
          })}
        </span>
      </button>
    </div>
  );
}
