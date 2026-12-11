import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion"
import { ArrowRight, MapPin, Ruler, Search, Sparkles, Warehouse } from "lucide-react"
import { Background } from "../components/Background"
import { Eyebrow, Glass, TypeBadge } from "../components/Glass"
import { KineticLine } from "../components/Kinetic"
import { pop, BOUNCY, SOFT, ramp } from "../components/motion"
import { C, FONT_DISPLAY, FONT_TEXT } from "../theme"

// One of the home bar's rotating examples (src/features/home-search/lib/examples.ts).
const QUERY = "50,000 sqft general near Mundra"
const TYPE_START = 34
const CHARS_PER_FRAME = 0.75
const SUBMIT = TYPE_START + Math.ceil(QUERY.length / CHARS_PER_FRAME) + 6

const CHIPS = [
  { icon: MapPin, label: "Near Mundra" },
  { icon: Ruler, label: "50,000 sq ft" },
  { icon: Warehouse, label: "General", wt: true },
]

const RESULTS = [
  { name: "Mundra Port Logistics Park", place: "Mundra, Kutch", area: "52,000 sq ft", fit: 96 },
  { name: "Kutch Gateway Warehousing", place: "Bhuj Road, Mundra", area: "48,500 sq ft", fit: 91 },
  { name: "Gandhidham Trade Hub", place: "Gandhidham", area: "60,000 sq ft", fit: 87 },
]

/** Scene 2: natural-language AI search — type a sentence, watch it turn into filters and ranked matches. */
export function AiSearch() {
  const frame = useCurrentFrame()
  const typed = QUERY.slice(0, Math.max(0, Math.floor((frame - TYPE_START) * CHARS_PER_FRAME)))
  const caretOn = Math.floor(frame / 8) % 2 === 0 || (frame > TYPE_START && frame < SUBMIT)

  // The bar tilts in from 3D, then lifts up to make room for results.
  const barIn = pop(frame, 8, SOFT)
  const lift = pop(frame, SUBMIT + 14, SOFT)
  const press = interpolate(frame, [SUBMIT - 2, SUBMIT, SUBMIT + 5], [1, 0.86, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  const ring = ramp(frame, SUBMIT, SUBMIT + 18)

  return (
    <AbsoluteFill>
      <Background hue={8} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 120, perspective: 1600 }}>
        <div style={{ opacity: ramp(frame, 0, 10), transform: `translateY(${-lift * 40}px)` }}>
          <Eyebrow>
            <Sparkles size={22} /> AI search
          </Eyebrow>
        </div>
        <div style={{ marginTop: 26, transform: `translateY(${-lift * 40}px) scale(${1 - lift * 0.18})` }}>
          <KineticLine text="Just describe it." delay={4} size={110} accentWords={["describe"]} accentColor={C.blueText} />
        </div>

        {/* Search bar */}
        <div
          style={{
            marginTop: 40,
            width: 1180,
            transform: `translateY(${interpolate(barIn, [0, 1], [120, 0]) - lift * 40}px) rotateX(${interpolate(barIn, [0, 1], [38, 0])}deg)`,
            opacity: barIn,
          }}
        >
          <Glass strong radius={999} style={{ height: 116, display: "flex", alignItems: "center", padding: "0 18px 0 44px", gap: 24, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.2), 0 0 0 ${ring * 18}px rgba(59,130,246,${0.35 * (1 - ring)}), 0 30px 80px rgba(0,0,0,0.5), 0 0 60px rgba(59,130,246,0.25)` }}>
            <Search size={40} color={C.text3} />
            <div style={{ flex: 1, fontFamily: FONT_TEXT, fontSize: 44, color: typed ? C.text : C.text3, whiteSpace: "nowrap" }}>
              {typed || "Describe the warehouse you need"}
              <span style={{ display: "inline-block", width: 3, height: 46, marginLeft: 4, verticalAlign: "middle", background: C.blueText, opacity: caretOn ? 1 : 0 }} />
            </div>
            <div
              style={{
                width: 84,
                height: 84,
                borderRadius: 999,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: `linear-gradient(135deg, ${C.blue}, ${C.blueDeep})`,
                boxShadow: "0 8px 30px rgba(59,130,246,0.5)",
                transform: `scale(${press})`,
              }}
            >
              <ArrowRight size={40} color="#fff" />
            </div>
          </Glass>
        </div>

        {/* Parsed filters */}
        <div style={{ display: "flex", gap: 20, marginTop: 34 - lift * 30 }}>
          {CHIPS.map((c, i) => {
            const p = pop(frame, SUBMIT + 4 + i * 5, BOUNCY)
            return (
              <div key={c.label} style={{ transform: `scale(${p}) translateY(${(1 - p) * -40}px)`, opacity: Math.min(1, p * 2) }}>
                {c.wt ? (
                  <TypeBadge type="general" size={26} />
                ) : (
                  <Glass radius={999} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 24px", fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 26 }}>
                    <c.icon size={24} color={C.blueText} /> {c.label}
                  </Glass>
                )}
              </div>
            )
          })}
        </div>

        {/* Ranked results */}
        <div style={{ display: "flex", gap: 32, marginTop: 56 - lift * 20 }}>
          {RESULTS.map((r, i) => {
            const p = pop(frame, SUBMIT + 26 + i * 7, SOFT)
            const float = Math.sin((frame + i * 20) / 18) * 6
            return (
              <div
                key={r.name}
                style={{
                  width: 500,
                  transform: `translateY(${interpolate(p, [0, 1], [200, 0]) + float}px) rotateX(${interpolate(p, [0, 1], [-30, 0])}deg) rotateY(${(i - 1) * -6}deg)`,
                  opacity: p,
                }}
              >
                <Glass style={{ overflow: "hidden" }} radius={22}>
                  <div
                    style={{
                      height: 150,
                      background: `linear-gradient(135deg, #1e4a63, #0f2b3b 60%), repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0 2px, transparent 2px 36px)`,
                      backgroundBlendMode: "overlay",
                      position: "relative",
                    }}
                  >
                    <Warehouse size={54} color="rgba(255,255,255,0.35)" style={{ position: "absolute", left: 24, bottom: 20 }} />
                    <div
                      style={{
                        position: "absolute",
                        top: 16,
                        right: 16,
                        padding: "6px 16px",
                        borderRadius: 999,
                        background: "rgba(59,130,246,0.85)",
                        fontFamily: FONT_DISPLAY,
                        fontWeight: 700,
                        fontSize: 22,
                      }}
                    >
                      {Math.round(r.fit * ramp(frame, SUBMIT + 30 + i * 7, SUBMIT + 55 + i * 7))}% fit
                    </div>
                  </div>
                  <div style={{ padding: "20px 24px 24px" }}>
                    <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 28, lineHeight: 1.15 }}>{r.name}</div>
                    <div style={{ display: "flex", gap: 20, marginTop: 10, fontFamily: FONT_TEXT, fontSize: 20, color: C.text3 }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <MapPin size={18} /> {r.place}
                      </span>
                      <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <Ruler size={18} /> {r.area}
                      </span>
                    </div>
                  </div>
                </Glass>
              </div>
            )
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
