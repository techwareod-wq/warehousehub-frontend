import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion"
import { MapPin, Ruler, ShieldCheck, Warehouse } from "lucide-react"
import { Background } from "../components/Background"
import { Eyebrow, Glass, TypeBadge } from "../components/Glass"
import { KineticLine } from "../components/Kinetic"
import { pop, BOUNCY, SOFT, ramp } from "../components/motion"
import { C, FONT_DISPLAY, FONT_TEXT, WT, type WarehouseType } from "../theme"

// Rough outline of India (lon, lat) — only used to mask a dot grid, so it's deliberately coarse.
const INDIA: [number, number][] = [
  [68.2, 23.7], [70.0, 20.9], [72.6, 21.4], [72.8, 19.0], [73.4, 16.0], [74.6, 12.9], [76.3, 9.5], [77.5, 8.1], [78.2, 8.9],
  [79.3, 10.3], [80.2, 13.0], [80.3, 15.8], [82.3, 16.6], [84.8, 19.2], [86.9, 20.8], [87.9, 22.0], [89.0, 21.8], [89.0, 26.4],
  [92.0, 26.9], [94.6, 27.6], [97.0, 28.2], [95.4, 29.0], [92.0, 28.0], [88.8, 27.3], [86.0, 27.8], [83.0, 28.9], [80.6, 30.2],
  [79.0, 31.3], [78.0, 32.6], [78.4, 33.8], [77.0, 35.4], [75.0, 36.8], [73.8, 34.6], [74.4, 32.8], [75.3, 32.2], [74.6, 31.0],
  [73.9, 30.0], [72.0, 28.1], [70.4, 27.9], [69.5, 26.6], [70.2, 25.6], [68.8, 24.3],
]
const MAP = 760
const proj = (lon: number, lat: number) => [((lon - 67.5) / 30) * MAP, ((37.2 - lat) / 30) * MAP] as const

function inside([x, y]: readonly [number, number], poly: (readonly [number, number])[]) {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}
const POLY = INDIA.map(([lon, lat]) => proj(lon, lat))
const STEP = 19
const DOTS: [number, number][] = []
for (let y = STEP / 2; y < MAP; y += STEP) for (let x = STEP / 2; x < MAP; x += STEP) if (inside([x, y], POLY)) DOTS.push([x, y])

const HUBS: { name: string; lon: number; lat: number; type: WarehouseType; left?: boolean }[] = [
  { name: "NCR", lon: 77.1, lat: 28.6, type: "general" },
  { name: "Mundra", lon: 69.7, lat: 22.8, type: "ftwz", left: true },
  { name: "Ahmedabad", lon: 72.6, lat: 23.4, type: "general" },
  { name: "Bhiwandi", lon: 73.1, lat: 19.9, type: "general" },
  { name: "JNPT", lon: 72.95, lat: 18.6, type: "bonded", left: true },
  { name: "Chakan", lon: 74.4, lat: 18.1, type: "general" },
  { name: "Nagpur", lon: 79.1, lat: 21.1, type: "ftwz" },
  { name: "Hyderabad", lon: 78.5, lat: 17.4, type: "general" },
  { name: "Bengaluru", lon: 77.6, lat: 12.97, type: "general", left: true },
  { name: "Chennai", lon: 80.27, lat: 13.08, type: "bonded" },
  { name: "Kolkata", lon: 88.36, lat: 22.57, type: "bonded" },
]

const CARDS: { name: string; place: string; area: string; type: WarehouseType; tags: string[] }[] = [
  { name: "Bhiwandi Grade A Park", place: "Bhiwandi, Thane", area: "1,20,000 sq ft", type: "general", tags: ["E-commerce", "FMCG"] },
  { name: "Nhava Sheva Bonded Hub", place: "JNPT, Navi Mumbai", area: "35,000 sq ft", type: "bonded", tags: ["3PL", "Automotive"] },
  { name: "Mundra FTWZ Campus", place: "Mundra, Kutch", area: "80,000 sq ft", type: "ftwz", tags: ["3PL", "Pharma"] },
]

/** Scene 3: verified supply on one live map — dotted India with hub pins, plus floating listing cards. */
export function Listings() {
  const frame = useCurrentFrame()
  const mapIn = pop(frame, 6, SOFT)
  return (
    <AbsoluteFill>
      <Background hue={-6} />
      <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", padding: "0 110px", gap: 90, perspective: 1800 }}>
        {/* Map */}
        <div
          style={{
            width: MAP,
            height: MAP,
            position: "relative",
            transform: `rotateY(${interpolate(mapIn, [0, 1], [-35, 12])}deg) rotateX(${interpolate(mapIn, [0, 1], [20, 6])}deg) scale(${interpolate(mapIn, [0, 1], [0.8, 1])})`,
            opacity: mapIn,
          }}
        >
          <svg width={MAP} height={MAP} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {DOTS.map(([x, y], i) => {
              const d = Math.hypot(x - MAP / 2, y - MAP / 2)
              const o = ramp(frame, 4 + d / 18, 14 + d / 18)
              return <circle key={i} cx={x} cy={y} r={3.2} fill={C.teal} opacity={0.18 + o * 0.32} />
            })}
            {HUBS.map((h, i) => {
              const [x, y] = proj(h.lon, h.lat)
              const p = pop(frame, 26 + i * 4, BOUNCY)
              const pulse = ((frame - 26 - i * 4) % 40) / 40
              const rgb = WT[h.type].rgb
              return (
                <g key={h.name} transform={`translate(${x} ${y})`} opacity={Math.min(1, p * 2)}>
                  {frame > 26 + i * 4 && <circle r={10 + pulse * 34} fill="none" stroke={`rgb(${rgb})`} strokeWidth={2} opacity={1 - pulse} />}
                  <circle r={11 * p} fill={`rgb(${rgb})`} style={{ filter: `drop-shadow(0 0 10px rgb(${rgb}))` }} />
                  <circle r={4 * p} fill="#fff" />
                  <text x={h.left ? -18 : 18} y={7} textAnchor={h.left ? "end" : "start"} fill="#fff" fontFamily={FONT_DISPLAY} fontWeight={600} fontSize={22} opacity={ramp(frame, 40 + i * 4, 52 + i * 4)}>
                    {h.name}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        {/* Copy + cards */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div style={{ opacity: ramp(frame, 0, 10) }}>
            <Eyebrow>Live map</Eyebrow>
          </div>
          <KineticLine text="Verified supply." delay={6} size={84} style={{ justifyContent: "flex-start", marginTop: 22 }} />
          <KineticLine text="One live map." delay={14} size={84} accentWords={["live", "map."]} accentColor={C.blue} style={{ justifyContent: "flex-start" }} />

          <div style={{ position: "relative", width: 840, height: 600, marginTop: 36 }}>
            {CARDS.map((c, i) => {
              const p = pop(frame, 50 + i * 14, SOFT)
              const float = Math.sin((frame + i * 25) / 20) * 8
              const verified = pop(frame, 70 + i * 14, BOUNCY)
              return (
                <div
                  key={c.name}
                  style={{
                    position: "absolute",
                    left: i * 60,
                    top: i * 200,
                    width: 700,
                    zIndex: i,
                    transform: `translateX(${interpolate(p, [0, 1], [600, 0])}px) translateY(${float}px) rotateY(${interpolate(p, [0, 1], [-50, -12])}deg) rotateX(4deg)`,
                    opacity: p,
                  }}
                >
                  <Glass strong radius={22} style={{ display: "flex", overflow: "hidden", boxShadow: `inset 0 1px 0 rgba(255,255,255,0.2), 0 0 0 1px rgb(${WT[c.type].rgb} / 35%), 0 30px 70px rgba(0,0,0,0.55), 0 0 40px rgb(${WT[c.type].rgb} / 18%)` }}>
                    <div style={{ width: 170, background: `linear-gradient(160deg, rgb(${WT[c.type].rgb} / 35%), #0f2b3b)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Warehouse size={60} color="rgba(255,255,255,0.6)" />
                    </div>
                    <div style={{ flex: 1, padding: "18px 26px", display: "flex", flexDirection: "column", gap: 9 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <TypeBadge type={c.type} size={18} />
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            fontFamily: FONT_DISPLAY,
                            fontWeight: 700,
                            fontSize: 18,
                            color: "#4ade80",
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            transform: `scale(${verified})`,
                          }}
                        >
                          <ShieldCheck size={22} /> Verified
                        </span>
                      </div>
                      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 32, lineHeight: 1.1 }}>{c.name}</div>
                      <div style={{ display: "flex", gap: 22, fontFamily: FONT_TEXT, fontSize: 20, color: C.text3 }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <MapPin size={18} /> {c.place}
                        </span>
                        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <Ruler size={18} /> {c.area}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        {c.tags.map((t) => (
                          <span key={t} style={{ padding: "4px 12px", borderRadius: 8, background: C.surfaceStrong, fontFamily: FONT_TEXT, fontSize: 16, color: C.text2 }}>
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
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
