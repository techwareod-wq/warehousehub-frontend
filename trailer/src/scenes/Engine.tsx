import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion"
import { ClipboardList, Container, FileText, Handshake, ListOrdered, MapPinned, Network, PackageCheck, Truck } from "lucide-react"
import { Background } from "../components/Background"
import { Eyebrow, Glass } from "../components/Glass"
import { KineticLine } from "../components/Kinetic"
import { pop, BOUNCY, SNAPPY, SOFT, ramp } from "../components/motion"
import { C, FONT_DISPLAY, FONT_TEXT } from "../theme"

// The home page's four stages and the WareOD page's confirmed-live WMS features.
const STEPS = [
  { title: "Requirement captured", icon: ClipboardList, color: C.blue },
  { title: "Matching & ranking", icon: ListOrdered, color: C.cyan },
  { title: "Shortlist & site visits", icon: MapPinned, color: C.green },
  { title: "Commercials & go\u2011live", icon: Handshake, color: C.blue },
]
const WMS = [
  { title: "Inbound GRN", icon: PackageCheck },
  { title: "Container-wise inventory", icon: Container },
  { title: "Outbound DN", icon: Truck },
  { title: "DN PDF with charges", icon: FileText },
]
const WMS_AT = 112

/** Scene 4: the WareOD engine pipeline, then operations on WareOD WMS. */
export function Engine() {
  const frame = useCurrentFrame()
  const line = ramp(frame, 24, 84)
  const shift = pop(frame, WMS_AT - 10, SOFT)

  return (
    <AbsoluteFill>
      <Background hue={4} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 120, perspective: 1600 }}>
        <div style={{ opacity: ramp(frame, 0, 10) }}>
          <Eyebrow>
            <Network size={22} /> The process
          </Eyebrow>
        </div>
        <KineticLine text="How the WareOD engine works" delay={4} stagger={3} size={88} accentWords={["WareOD", "engine", "works"]} accentColor={C.blueText} style={{ marginTop: 24 }} />

        {/* Steps */}
        <div style={{ position: "relative", marginTop: 60, transform: `translateY(${-shift * 30}px) scale(${1 - shift * 0.12})` }}>
          <div style={{ position: "absolute", bottom: -34, left: 190, right: 190, height: 4, borderRadius: 4, background: "rgba(255,255,255,0.08)" }}>
            <div
              style={{
                width: `${line * 100}%`,
                height: "100%",
                borderRadius: 4,
                background: `linear-gradient(90deg, ${C.blue}, ${C.cyan}, ${C.green}, ${C.blue})`,
                boxShadow: `0 0 20px ${C.blue}`,
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 36 }}>
            {STEPS.map((s, i) => {
              const p = pop(frame, 18 + i * 14, SNAPPY)
              const active = line >= i / (STEPS.length - 1) - 0.02
              return (
                <div
                  key={s.title}
                  style={{
                    width: 380,
                    transform: `translateY(${interpolate(p, [0, 1], [140, 0])}px) rotateX(${interpolate(p, [0, 1], [-50, 0])}deg)`,
                    opacity: p,
                  }}
                >
                  <Glass strong radius={22} style={{ padding: "36px 28px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 22 }}>
                    <div
                      style={{
                        position: "relative",
                        width: 100,
                        height: 100,
                        borderRadius: 24,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: active ? "rgba(59,130,246,0.25)" : "rgba(255,255,255,0.06)",
                        border: `1px solid ${active ? "rgba(59,130,246,0.7)" : C.border}`,
                        boxShadow: active ? `0 0 34px ${s.color}55` : undefined,
                        color: active ? C.blueText : C.text3,
                      }}
                    >
                      <s.icon size={46} />
                      <span
                        style={{
                          position: "absolute",
                          top: -14,
                          right: -14,
                          padding: "3px 10px",
                          borderRadius: 999,
                          background: C.blue,
                          fontFamily: "monospace",
                          fontWeight: 700,
                          fontSize: 20,
                          color: "#fff",
                        }}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, textTransform: "uppercase", letterSpacing: "-0.01em", lineHeight: 1.1 }}>{s.title}</div>
                  </Glass>
                </div>
              )
            })}
          </div>
        </div>

        {/* WMS */}
        <div style={{ marginTop: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, opacity: ramp(frame, WMS_AT - 6, WMS_AT + 6) }}>
          <div style={{ fontFamily: FONT_TEXT, fontSize: 34, color: C.text2 }}>
            Then run it on <span style={{ color: C.blueText, fontWeight: 700 }}>WareOD WMS</span>
          </div>
          <div style={{ display: "flex", gap: 22 }}>
            {WMS.map((w, i) => {
              const p = pop(frame, WMS_AT + 6 + i * 6, BOUNCY)
              return (
                <div key={w.title} style={{ transform: `scale(${p}) translateY(${(1 - p) * 40}px)`, opacity: Math.min(1, p * 2) }}>
                  <Glass radius={999} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 30px", fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 28 }}>
                    <w.icon size={30} color={C.cyan} /> {w.title}
                  </Glass>
                </div>
              )
            })}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
