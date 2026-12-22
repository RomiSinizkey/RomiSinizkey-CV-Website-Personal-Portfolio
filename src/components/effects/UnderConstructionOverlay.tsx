import { useEffect, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "./UnderConstructionOverlay.css";

const WORDS = ["UNDER", "CONSTRUCTION"];
const ANIMATION_DURATION = 2100; // ms
// Longest word decides how small the cubes must get to fit narrow screens.
const MAX_LETTERS = Math.max(...WORDS.map((word) => word.length));

function CubeLetter({ letter, index, animate }: { letter: string; index: number; animate: boolean }) {
  // Each cube gets its own delay for the animation
  const delays = [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2];
  const delay = delays[index % delays.length];
  return (
    <div
      className={`cube${animate ? "" : " static"}`}
      style={{
        zIndex: Math.abs(3 - (index % 7)),
        animationDelay: animate ? `${delay}s` : undefined,
      }}
    >
      <div className="face face-front">{letter}</div>
      <div className="face face-back" />
      <div className="face face-right" />
      <div className="face face-left" />
      <div className="face face-top" />
      <div className="face face-bottom" />
    </div>
  );
}

export function UnderConstructionOverlay() {
  const reducedMotion = useReducedMotion();
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setFinished(true), ANIMATION_DURATION);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <div
      className="under-construction-overlay"
      aria-hidden="true"
      style={{ "--longest-word": MAX_LETTERS } as CSSProperties}
    >
      <div className="wrapper-uc-vertical">
        {WORDS.map((word, rowIdx) => (
          <div
            className="wrapper-grid"
            key={rowIdx}
            style={{
              gridTemplateColumns: `repeat(${word.length}, var(--cube-width))`,
              width: `calc(${word.length} * var(--cube-width))`,
              margin: rowIdx === 0 ? "0 auto" : undefined,
              textAlign: rowIdx === 0 ? "center" : undefined,
            }}
          >
            {word.split("").map((letter, i) => (
              <CubeLetter key={i} letter={letter} index={i} animate={!finished && !reducedMotion} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

