export const OZI_ASSETS = Object.freeze({
  idle: "ozi-idle.png",
  happy: "ozi-idle.png",
  sleeping: "ozi-sleeping.png",
  thinking: "ozi-thinking.png",
  surprised: "ozi-surprised.png",
  disappointed: "ozi-disappointed.png",
  winking: "ozi-winking.png",
});

export const SIZE_SCALE = Object.freeze({
  small: 0.75,
  medium: 1,
  large: 1.35,
});

export const TIMING = Object.freeze({
  initialRestMs: 3000,
  hoverCooldownMs: 1500,
  blinkMs: 180,
  smileMs: 1200,
  hopMs: 420,
  appearMs: 650,
  leaveMs: 600,
  walkSpeed: 55,
  workoutMs: 6600,
  barVisitMs: 90000,
});

export const DOCK_CYCLE = Object.freeze([
  { type: "rest", durationMs: 3500 },
  { type: "walk-away" },
  { type: "rest", durationMs: 2500 },
  { type: "workout", durationMs: TIMING.workoutMs },
  { type: "rest", durationMs: 3000 },
  { type: "blink", durationMs: TIMING.blinkMs },
  { type: "rest", durationMs: 4500 },
  { type: "hop", count: 1 },
  { type: "rest", durationMs: 3500 },
  { type: "walk-home" },
  { type: "rest", durationMs: 4000 },
  { type: "smile", durationMs: TIMING.smileMs },
  { type: "rest", durationMs: 5000 },
]);

export const BAR_CYCLE = Object.freeze([
  { type: "rest", durationMs: 500 },
  { type: "walk-away" },
  { type: "smile", durationMs: TIMING.smileMs },
  { type: "rest", durationMs: 1200 },
  { type: "workout", durationMs: TIMING.workoutMs },
  { type: "rest", durationMs: 800 },
  { type: "blink", durationMs: TIMING.blinkMs },
  { type: "rest", durationMs: 800 },
  { type: "walk-home" },
  { type: "rest", durationMs: 500 },
]);

export function poseForFace(face) {
  const poses = {
    neutral: "idle",
    happy: "happy",
    love: "winking",
    sad: "disappointed",
    sleep: "sleeping",
  };
  return poses[face] ?? "idle";
}

export function reactionFor(poke, level) {
  if (level === "low") return null;
  if (poke === "hover") return { pose: "thinking", hops: 0, durationMs: 500 };
  if (poke === "click") return { pose: "winking", hops: 2, durationMs: 2 * TIMING.hopMs + 500 };
  return null;
}

export function sizeScale(size) {
  return SIZE_SCALE[size] ?? SIZE_SCALE.medium;
}

export function sleepDelayMs(minutes) {
  const value = Number.isFinite(minutes) ? minutes : 5;
  return Math.min(60, Math.max(5, Math.round(value))) * 60_000;
}

export function walkingDurationMs(distance, scale = 1) {
  const seconds = Math.min(8, Math.max(1.2, Math.abs(distance) / (TIMING.walkSpeed * scale)));
  return Math.round(seconds * 1000);
}
