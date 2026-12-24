import { lazy, memo, Suspense, type ComponentType } from "react";
import type { ParticlesProps } from "./ParticlesBackground";

// Downloaded when the chat is first opened, because the particle library is large. The stars fade in, so nothing
// marks the wait. They are only decoration: if the download fails, the chat works without them.
const ParticlesBackground = lazy<ComponentType<ParticlesProps>>(() =>
  import("./ParticlesBackground").then(
    (module) => ({ default: module.ParticlesBackground }),
    () => ({ default: () => null })
  )
);

/** Moving stars behind the chat. Memoized: typing must not re-render the particles. */
export const ChatBackground = memo(function ChatBackground() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <Suspense>
        {/* Main stars */}
        <div className="absolute inset-0 z-0">
          <ParticlesBackground
            background="transparent"
            minSize={0.3}
            maxSize={1.1}
            particleDensity={700}
            className="h-full w-full"
            particleColor="#FFFFFF"
            speed={0.55}
          />
        </div>

        {/* Extra stars in the middle */}
        <div className="absolute left-1/2 top-[62%] z-0 h-[160px] w-[280px] -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <ParticlesBackground
            background="transparent"
            minSize={0.35}
            maxSize={1.4}
            particleDensity={800}
            className="h-full w-full"
            particleColor="#FFFFFF"
            speed={0.5}
          />
        </div>
      </Suspense>
    </div>
  );
});
