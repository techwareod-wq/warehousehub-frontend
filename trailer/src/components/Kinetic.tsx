import type { CSSProperties } from "react"
import { interpolate, useCurrentFrame } from "remotion"
import { FONT_DISPLAY } from "../theme"
import { pop, SNAPPY } from "./motion"

/** Word-by-word kinetic headline: each word springs up from a mask with a slight skew. */
export function KineticLine({
  text,
  delay = 0,
  stagger = 4,
  size = 96,
  color = "#fff",
  accentWords = [],
  accentColor = "#3b82f6",
  style,
}: {
  text: string
  delay?: number
  stagger?: number
  size?: number
  color?: string
  accentWords?: string[]
  accentColor?: string
  style?: CSSProperties
}) {
  const frame = useCurrentFrame()
  const words = text.split(" ")
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${size * 0.28}px`, ...style }}>
      {words.map((w, i) => {
        const p = pop(frame, delay + i * stagger, SNAPPY)
        const accent = accentWords.includes(w.replace(/[.,!?]/g, ""))
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.08, lineHeight: 1.02 }}>
            <span
              style={{
                display: "inline-block",
                fontFamily: FONT_DISPLAY,
                fontWeight: 800,
                fontSize: size,
                letterSpacing: "-0.02em",
                textTransform: "uppercase",
                color: accent ? accentColor : color,
                textShadow: accent ? `0 0 40px ${accentColor}66` : undefined,
                transform: `translateY(${interpolate(p, [0, 1], [110, 0])}%) skewY(${interpolate(p, [0, 1], [8, 0])}deg)`,
                opacity: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
              }}
            >
              {w}
            </span>
          </span>
        )
      })}
    </div>
  )
}
