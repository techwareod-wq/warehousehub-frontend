import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion"
import { Background } from "../components/Background"
import { KineticLine } from "../components/Kinetic"
import { pop, BOUNCY, ramp } from "../components/motion"
import { C, FONT_DISPLAY, FONT_TEXT, SCENES, WT, type WarehouseType } from "../theme"

const PUNCH = ["Bhiwandi.", "Mundra.", "Chakan.", "NCR."]
const TYPES: WarehouseType[] = ["general", "bonded", "ftwz"]

/** Scene 1: rapid-fire city punches, then the hero line "Find warehouse space". */
export function Hook() {
  const frame = useCurrentFrame()

  // 0–48: one city per 12 frames, slammed in big and blurred out.
  const idx = Math.min(PUNCH.length - 1, Math.floor(frame / 12))
  const local = frame - idx * 12
  const punchScale = interpolate(local, [0, 4, 12], [1.6, 1, 0.92], { extrapolateRight: "clamp" })
  const punchOpacity = frame < 48 ? interpolate(local, [0, 2, 10, 12], [0, 1, 1, 0.2]) : 0

  // 48+: hero line.
  const heroIn = frame >= 48
  const zoom = interpolate(frame, [48, SCENES.hook], [1.08, 1], { extrapolateRight: "clamp" })
  const flash = interpolate(frame, [46, 49, 58], [0, 0.55, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  const sub = ramp(frame, 82, 100)

  return (
    <AbsoluteFill>
      <Background />
      {frame < 48 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontWeight: 800,
              fontSize: 260,
              letterSpacing: "-0.04em",
              textTransform: "uppercase",
              color: "transparent",
              backgroundImage: `linear-gradient(180deg, #ffffff 10%, ${idx % 2 ? C.cyan : C.blueText} 110%)`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              filter: `drop-shadow(0 0 40px ${idx % 2 ? "rgba(34,211,238,0.45)" : "rgba(59,130,246,0.5)"})`,
              transform: `scale(${punchScale})`,
              opacity: punchOpacity,
            }}
          >
            {PUNCH[idx]}
          </div>
        </AbsoluteFill>
      )}

      {heroIn && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${zoom})` }}>
          <KineticLine text="Find" delay={48} size={150} />
          <KineticLine text="warehouse space" delay={54} stagger={5} size={170} accentWords={["warehouse", "space"]} accentColor={C.blue} />
          <div
            style={{
              marginTop: 36,
              fontFamily: FONT_TEXT,
              fontSize: 38,
              color: "rgba(226,232,240,0.85)",
              opacity: sub,
              transform: `translateY(${(1 - sub) * 20}px)`,
            }}
          >
            Verified industrial space across India — matched in seconds.
          </div>
          <div style={{ display: "flex", gap: 24, marginTop: 48 }}>
            {TYPES.map((t, i) => {
              const p = pop(frame, 100 + i * 6, BOUNCY)
              return (
                <div
                  key={t}
                  style={{
                    padding: "14px 30px",
                    borderRadius: 999,
                    border: `1px solid rgb(${WT[t].rgb} / 50%)`,
                    background: `rgb(${WT[t].rgb} / 14%)`,
                    color: WT[t].text,
                    fontFamily: FONT_DISPLAY,
                    fontWeight: 700,
                    fontSize: 28,
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    transform: `scale(${p}) translateY(${(1 - p) * 30}px)`,
                    opacity: Math.min(1, p * 2),
                  }}
                >
                  {WT[t].label}
                </div>
              )
            })}
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  )
}
