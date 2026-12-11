import { interpolate, spring, type SpringConfig } from "remotion"
import { FPS } from "../theme"

export const SNAPPY: Partial<SpringConfig> = { damping: 14, stiffness: 170, mass: 0.7 }
export const SOFT: Partial<SpringConfig> = { damping: 20, stiffness: 90, mass: 1 }
export const BOUNCY: Partial<SpringConfig> = { damping: 9, stiffness: 140, mass: 0.6 }

/** A 0→1 spring that starts at `delay` frames. */
export function pop(frame: number, delay = 0, config: Partial<SpringConfig> = SNAPPY, durationInFrames?: number) {
  return spring({ frame: frame - delay, fps: FPS, config, durationInFrames })
}

/** Clamped linear ramp from 0→1 between frames a and b. */
export function ramp(frame: number, a: number, b: number) {
  return interpolate(frame, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
}

/** Fade the whole scene out over its last `len` frames. */
export function exitFade(frame: number, duration: number, len = 12) {
  return interpolate(frame, [duration - len, duration], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
}
