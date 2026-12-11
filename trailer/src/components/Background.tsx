import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion"
import { C } from "../theme"

/** WareOD navy with drifting blue/cyan glows and a masked blueprint grid (the site's .gl-page + hero). */
export function Background({ hue = 0, grid = true }: { hue?: number; grid?: boolean }) {
  const frame = useCurrentFrame()
  const dx = Math.sin(frame / 70) * 6
  const dy = Math.cos(frame / 90) * 4
  const gridShift = (frame * 0.6) % 64
  return (
    <AbsoluteFill style={{ backgroundColor: C.navy, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${dx}%, ${dy}%) scale(1.15)`,
          backgroundImage: [
            `radial-gradient(55% 50% at ${12 + hue}% 18%, rgba(59,130,246,0.26), transparent 70%)`,
            `radial-gradient(45% 45% at 88% ${88 - hue}%, rgba(34,211,238,0.14), transparent 70%)`,
            `radial-gradient(40% 40% at 55% 0%, rgba(59,130,246,0.16), transparent 70%)`,
            "radial-gradient(ellipse 80% 60% at 50% 40%, #12324a 0%, transparent 70%)",
          ].join(","),
        }}
      />
      {grid && (
        <AbsoluteFill
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            backgroundPosition: `0 ${gridShift}px`,
            maskImage: "radial-gradient(ellipse at center, black 25%, transparent 72%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, black 25%, transparent 72%)",
            opacity: interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" }),
          }}
        />
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 40%, rgba(7,19,29,0.75) 100%)" }} />
    </AbsoluteFill>
  )
}
