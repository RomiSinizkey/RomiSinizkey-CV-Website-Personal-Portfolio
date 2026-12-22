import { useEffect, useState } from "react";
import "./LauncherButton.css";

const LETTERS = Array.from("ASK AI");
const LETTER_INDEXES = LETTERS.flatMap((letter, index) => (letter === " " ? [] : [index]));

/** The floating "ASK AI" button. One letter at a time fills with orange; hovering fills all of them. */
export default function LauncherButton({ onOpen }: { onOpen: () => void }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (hovered) return;

    const interval = setInterval(() => {
      setActiveIndex((current) => LETTER_INDEXES[(LETTER_INDEXES.indexOf(current) + 1) % LETTER_INDEXES.length]);
    }, 1600);

    return () => clearInterval(interval);
  }, [hovered]);

  return (
    <div className="aiw-launcher-wrap">
      <button
        type="button"
        onClick={onOpen}
        className="aiw-launcher-button aiw-launcher-animated"
        aria-label="Ask AI assistant"
        aria-expanded={false} // the button is hidden while the chat is open
        aria-controls="portfolio-ai-chat"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <span className="aiw-launcher-text" aria-hidden="true">
          {LETTERS.map((letter, index) => {
            const isSpace = letter === " ";
            const isActive = !hovered && index === activeIndex;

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
