import { interpolate, spring } from "remotion";

const STANDARD = { damping: 18, mass: 0.8, stiffness: 100 };
const SNAPPY = { damping: 22, mass: 0.7, stiffness: 140 };
const BOUNCY = { damping: 12, mass: 0.8, stiffness: 160 };

/** Fade up from below with opacity */
export function fadeUp(
  frame: number,
  fps: number,
  delay = 0,
  distance = 28,
  config = STANDARD
) {
  const f = Math.max(0, frame - delay);
  const p = spring({ fps, frame: f, config });
  return {
    opacity: Math.min(p, 1),
    transform: `translateY(${interpolate(p, [0, 1], [distance, 0])}px)`,
  };
}

/** Simple fade-in */
export function fadeIn(frame: number, fps: number, delay = 0) {
  const f = Math.max(0, frame - delay);
  const p = spring({ fps, frame: f, config: STANDARD });
  return { opacity: Math.min(p, 1) };
}

/** Pop in from small */
export function popIn(frame: number, fps: number, delay = 0) {
  const f = Math.max(0, frame - delay);
  const p = spring({ fps, frame: f, config: BOUNCY });
  return {
    opacity: Math.min(p, 1),
    transform: `scale(${interpolate(p, [0, 1], [0.85, 1])})`,
  };
}

/** Snappy slide from right */
export function slideFromRight(frame: number, fps: number, delay = 0) {
  const f = Math.max(0, frame - delay);
  const p = spring({ fps, frame: f, config: SNAPPY });
  return {
    opacity: Math.min(p, 1),
    transform: `translateX(${interpolate(p, [0, 1], [60, 0])}px)`,
  };
}

/** Count up a number */
export function countUp(frame: number, delay = 0, target: number, duration = 45) {
  const f = Math.max(0, frame - delay);
  return Math.round(
    interpolate(f, [0, duration], [0, target], {
      extrapolateRight: "clamp",
      easing: (t) => 1 - Math.pow(1 - t, 3),
    })
  );
}

/** Progress 0→1 over a duration */
export function progress(frame: number, delay = 0, duration = 30) {
  return interpolate(Math.max(0, frame - delay), [0, duration], [0, 1], {
    extrapolateRight: "clamp",
  });
}
