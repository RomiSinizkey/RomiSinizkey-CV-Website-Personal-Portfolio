import { useEffect, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import "./LogoLoader.css";

// The animation in LogoLoader.css takes about 0.95 s; then the page is revealed.
const INTRO_MS = 1000;
// Matches the CSS opacity transition of .logo-loader-overlay.
const FADE_OUT_MS = 350;
const INTRO_WORD = "PORTFOLIO";
const SEEN_KEY = "romi-portfolio-intro-seen";

// sessionStorage can throw (blocked storage, some private modes); then the intro simply plays again.
function hasSeenIntro() {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function markIntroSeen() {
  try {
    window.sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Storage unavailable: nothing to remember.
  }
}

interface Props {
  /** Called once, when the page should be shown. */
  onDone: () => void;
}

/**
 * The logo intro, once per browser tab. A button, a click or tap anywhere, Escape, Enter or Space ends it at once.
 * Only a timer decides when it ends, never the animation or a download, so the page always appears.
 */
export function LogoLoader({ onDone }: Props) {
  // Already played in this browser tab, or the visitor prefers less motion: show the page right away.
  const [phase, setPhase] = useState<"playing" | "fading" | "gone">(() =>
    hasSeenIntro() || prefersReducedMotion() ? "gone" : "playing"
  );

  useEffect(() => {
    if (phase !== "playing") {
      // The page appears now, under the fading intro.
      onDone();
      if (phase === "gone") return;
      const timer = window.setTimeout(() => setPhase("gone"), FADE_OUT_MS);
      return () => window.clearTimeout(timer);
    }

    markIntroSeen();
    const finish = () => setPhase("fading");
    const onKeyDown = (event: KeyboardEvent) => {
      if (!["Escape", "Enter", " "].includes(event.key)) return;
      event.preventDefault();
      finish();
    };

    const timer = window.setTimeout(finish, INTRO_MS);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [phase, onDone]);

  if (phase === "gone") return null;

  return (
    <div className={cn("logo-loader-overlay", phase === "fading" && "ll-hidden")} onClick={() => setPhase("fading")}>
      <div className="ll-stage" aria-hidden="true">
        <div className="ll-word-stage">
          <span className="ll-word">
            {INTRO_WORD.split("").map((letter, i) => (
              <span
                key={i}
                className="ll-word-letter"
                style={{ "--i": i } as CSSProperties}
                data-letter={letter}
              >
                {letter}
              </span>
            ))}
          </span>
        </div>

        <div className="ll-mark">
          <svg className="ll-guide" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="72" />
            <line x1="100" y1="10" x2="100" y2="190" />
            <line x1="10" y1="100" x2="190" y2="100" />
            <line x1="34" y1="34" x2="166" y2="166" />
          </svg>

          <svg className="ll-glyph-svg" viewBox="0 0 200 200">
            <defs>
              <linearGradient id="ll-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#C2410C" />
                <stop offset="55%" stopColor="#F97316" />
                <stop offset="100%" stopColor="#FDBA74" />
              </linearGradient>
            </defs>
            <text
              className="ll-glyph-outline"
              x="50%"
              y="60%"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              R
            </text>
            <text
              className="ll-glyph-fill"
              x="50%"
              y="60%"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              R
            </text>
          </svg>

          <span className="ll-dot-trail" />
          <span className="ll-dot" />
        </div>

        <div className="ll-wordmark">
          <div className="ll-name">
            ROMI <span>SINIZKEY</span>
          </div>
          <div className="ll-title">SOFTWARE DEVELOPER</div>
        </div>
      </div>

      {/* A click reaches the overlay, which ends the intro. */}
      <button type="button" className="ll-skip">
        Skip intro
      </button>
    </div>
  );
}
