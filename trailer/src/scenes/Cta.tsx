import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion"
import { ArrowRight } from "lucide-react"
import { Background } from "../components/Background"
import { pop, BOUNCY, SOFT, ramp } from "../components/motion"
import { C, FONT_DISPLAY, FONT_TEXT } from "../theme"

/** Scene 5: logo reveal and the wareod.com call to action. */
export function Cta() {
  const frame = useCurrentFrame()
  const logo = pop(frame, 4, SOFT)
  const blur = interpolate(logo, [0, 1], [24, 0])
  const lineIn = ramp(frame, 30, 46)
  const url = pop(frame, 48, BOUNCY)
  const shimmer = interpolate(frame, [70, 110], [-40, 140], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  const pulse = 1 + Math.sin(frame / 7) * 0.012 * ramp(frame, 70, 90)
  const rings = [0, 1, 2]

  return (
    <AbsoluteFill>
      <Background hue={0} />
      {/* Expanding light rings behind the logo */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {rings.map((r) => {
          const t = ((frame + r * 25) % 75) / 75
          return (
            <div
              key={r}
              style={{
                position: "absolute",
                width: 400 + t * 1400,
                height: 400 + t * 1400,
                borderRadius: "50%",
                border: `2px solid rgba(59,130,246,${0.35 * (1 - t)})`,
              }}
            />
          )
        })}
        <div style={{ position: "absolute", width: 1100, height: 600, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(59,130,246,0.35), transparent)", opacity: logo }} />
      </AbsoluteFill>

      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 0 }}>
        <Img
          src={staticFile("logo.png")}
          style={{
            width: 900,
            transform: `scale(${interpolate(logo, [0, 1], [1.4, 1])})`,
            filter: `blur(${blur}px) drop-shadow(0 0 40px rgba(123,192,205,0.35))`,
            opacity: logo,
          }}
        />
        <div
          style={{
            marginTop: 56,
            fontFamily: FONT_DISPLAY,
            fontWeight: 800,
            fontSize: 64,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            color: C.text,
            opacity: lineIn,
            transform: `translateY(${(1 - lineIn) * 30}px)`,
          }}
        >
          Find <span style={{ color: C.blue, textShadow: "0 0 30px rgba(59,130,246,0.5)" }}>warehouse space</span> today
        </div>

        <div
          style={{
            position: "relative",
            marginTop: 56,
            display: "flex",
            alignItems: "center",
            gap: 26,
            padding: "30px 40px 30px 64px",
            borderRadius: 999,
            overflow: "hidden",
            background: `linear-gradient(135deg, ${C.blue}, ${C.blueDeep})`,
            boxShadow: "0 0 0 1px rgba(255,255,255,0.2) inset, 0 20px 60px rgba(59,130,246,0.55), 0 0 120px rgba(59,130,246,0.35)",
            transform: `scale(${url * pulse}) translateY(${(1 - url) * 60}px)`,
            opacity: Math.min(1, url * 2),
          }}
        >
          <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 84, letterSpacing: "0.01em", color: "#fff" }}>wareod.com</span>
          <span style={{ width: 92, height: 92, borderRadius: 999, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ArrowRight size={50} color="#fff" />
          </span>
          <span
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `${shimmer}%`,
              width: "30%",
              background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.45), transparent)",
              transform: "skewX(-20deg)",
            }}
          />
        </div>

        <div style={{ marginTop: 40, fontFamily: FONT_TEXT, fontSize: 30, color: C.text3, letterSpacing: "0.3em", textTransform: "uppercase", opacity: ramp(frame, 80, 100) }}>
          Search · Match · Move in
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
