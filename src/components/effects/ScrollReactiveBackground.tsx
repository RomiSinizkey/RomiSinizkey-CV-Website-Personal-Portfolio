import { useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type Color = [number, number, number];

type Particle = {
  x: number;
  y: number;
  size: number;
  speed: number;
  alpha: number;
};

const PARTICLE_COUNT = 70;
// The gradients are soft, so they are drawn at a quarter of the size and the browser scales them up. At full size,
// several gradients were computed for every pixel of the screen on every frame: nearly all of the cost.
const GRADIENT_SCALE = 1 / 4;
const FRAME_MS = 1000 / 60;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function rgba([r, g, b]: Color, alpha = 1) {
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function mixColor(from: Color, to: Color, t: number): Color {
  return [0, 1, 2].map((i) => Math.round(lerp(from[i], to[i], t))) as Color;
}

function createParticles(): Particle[] {
  return Array.from({ length: PARTICLE_COUNT }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: Math.random() * 2.2 + 0.6,
    speed: Math.random() * 0.0008 + 0.00015,
    alpha: Math.random() * 0.35 + 0.08,
  }));
}

/** The darker edges of the screen: from where they start, how far they reach, and how dark they get. */
function getVignette(width: number, height: number, progress: number) {
  return {
    inner: Math.min(width, height) * 0.15,
    outer: Math.max(width, height) * 0.7,
    alpha: lerp(0.18, 0.34, progress),
  };
}

/** The background color, three moving glows and the vignette. */
function drawGradients(ctx: CanvasRenderingContext2D, width: number, height: number, t: number, progress: number) {
  const fill = (gradient: CanvasGradient) => {
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  };
  const glow = (x: number, y: number, radius: number, color: string) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    fill(gradient);
  };

  const base = ctx.createLinearGradient(0, 0, 0, height);
  base.addColorStop(0, rgba(mixColor([8, 10, 30], [12, 10, 34], progress)));
  base.addColorStop(0.45, rgba(mixColor([18, 30, 60], [10, 34, 62], progress)));
  base.addColorStop(1, rgba(mixColor([0, 0, 0], [12, 8, 34], progress)));
  fill(base);

  glow(
    lerp(width * 0.22, width * 0.72, progress) + Math.sin(t * 1.4) * 35,
    lerp(height * 0.22, height * 0.34, progress) + Math.cos(t * 1.1) * 24,
    lerp(220, 320, progress),
    rgba(mixColor([90, 120, 255], [40, 150, 190], progress), lerp(0.28, 0.2, progress))
  );
  glow(
    lerp(width * 0.8, width * 0.28, progress) + Math.cos(t * 0.9) * 28,
    lerp(height * 0.72, height * 0.62, progress) + Math.sin(t * 1.3) * 20,
    lerp(180, 280, progress),
    rgba(mixColor([255, 60, 170], [140, 80, 255], progress), 0.18)
  );
  glow(
    width * 0.5 + Math.sin(t * 0.7) * 60,
    lerp(height * 0.12, height * 0.82, progress),
    lerp(120, 240, progress),
    rgba(mixColor([120, 50, 255], [30, 110, 190], progress), 0.14)
  );

  const { inner, outer, alpha } = getVignette(width, height, progress);
  const vignette = ctx.createRadialGradient(width / 2, height / 2, inner, width / 2, height / 2, outer);
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(1, `rgba(0, 0, 0, ${alpha})`);
  fill(vignette);
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  width: number,
  height: number,
  t: number,
  progress: number
) {
  const { inner, outer, alpha } = getVignette(width, height, progress);

  particles.forEach((particle, i) => {
    const x =
      (particle.x * width + Math.sin(t * (0.8 + particle.speed * 8000) + i) * 16 + progress * width * 0.08) % width;
    const y =
      (particle.y * height +
        ((t * 1000 * particle.speed + progress * 220) % (height + 40)) +
        Math.cos(t * 1.1 + i) * 8) %
      height;

    // The vignette lies over the particles too, but is already drawn, so they are darkened here instead.
    const edge = Math.min(1, Math.max(0, (Math.hypot(x - width / 2, y - height / 2) - inner) / (outer - inner)));
    const white = Math.round(255 * (1 - edge * alpha));

    ctx.beginPath();
    ctx.fillStyle = rgba([white, white, white], particle.alpha);
    ctx.arc(x, y, particle.size + progress * 0.8, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawScanLines(ctx: CanvasRenderingContext2D, width: number, height: number, progress: number) {
  ctx.fillStyle = `rgba(255, 255, 255, ${lerp(0.02, 0.055, progress) * 0.12})`;
  for (let y = 0; y < height; y += 3) ctx.fillRect(0, y, width, 1);
}

/**
 * The moving background: soft colors that follow the scroll position, with particles in front.
 * Draws nothing until `ready`, while the intro hides the page. With reduced motion it is a still picture.
 */
export function ScrollReactiveBackground({ ready }: { ready: boolean }) {
  const reducedMotion = useReducedMotion();
  const gradientsRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<HTMLCanvasElement | null>(null);

  // A layout effect, so the first frame is there when the page appears.
  useLayoutEffect(() => {
    if (!ready) return;

    const gradients = gradientsRef.current;
    const canvas = particlesRef.current;
    const gradientsCtx = gradients?.getContext("2d", { alpha: false });
    const ctx = canvas?.getContext("2d");
    if (!gradients || !canvas || !gradientsCtx || !ctx) return;

    const particles = createParticles();
    let width = 0;
    let height = 0;
    let time = 0;
    let scrollTarget = 0;
    let progress = 0;
    let lastFrame: number | null = null;
    let frameId = 0;

    const draw = () => {
      drawGradients(gradientsCtx, width, height, time, progress);
      ctx.clearRect(0, 0, width, height);
      drawParticles(ctx, particles, width, height, time, progress);
      drawScanLines(ctx, width, height, progress);
    };

    const onScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      scrollTarget = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const onResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      gradients.width = Math.ceil(width * GRADIENT_SCALE);
      gradients.height = Math.ceil(height * GRADIENT_SCALE);
      gradientsCtx.setTransform(gradients.width / width, 0, 0, gradients.height / height, 0, 0);

      draw(); // resizing clears a canvas
    };

    const animate = (now: number) => {
      frameId = requestAnimationFrame(animate);
      // Steps of 1/60 s, so the speed is the same on every screen. Capped, for after a pause in a hidden tab.
      const steps = lastFrame === null ? 1 : Math.min((now - lastFrame) / FRAME_MS, 4);
      lastFrame = now;
      time += 0.008 * steps;
      progress += (scrollTarget - progress) * (1 - 0.94 ** steps);
      draw();
    };

    onResize();
    window.addEventListener("resize", onResize);
    if (!reducedMotion) {
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      frameId = requestAnimationFrame(animate);
    }

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, [ready, reducedMotion]);

  return (
    <div aria-hidden="true">
      <canvas ref={gradientsRef} className="absolute inset-0 h-full w-full" />
      <canvas ref={particlesRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
