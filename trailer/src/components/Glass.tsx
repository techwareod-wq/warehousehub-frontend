import type { CSSProperties, ReactNode } from "react"
import { C, FONT_DISPLAY, WT, type WarehouseType } from "../theme"

/** Frosted glass surface (.gl-surface). Video frames have no backdrop, so the frost is faked with a gradient. */
export function Glass({ children, style, strong, radius = 24 }: { children?: ReactNode; style?: CSSProperties; strong?: boolean; radius?: number }) {
  return (
    <div
      style={{
        background: strong
          ? "linear-gradient(160deg, rgba(255,255,255,0.16), rgba(255,255,255,0.07))"
          : "linear-gradient(160deg, rgba(255,255,255,0.11), rgba(255,255,255,0.045))",
        border: `1px solid ${C.border}`,
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18), 0 24px 60px rgba(0,0,0,0.45)",
        borderRadius: radius,
        color: C.text,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

/** A warehouse type pill (.wt-badge). */
export function TypeBadge({ type, size = 18 }: { type: WarehouseType; size?: number }) {
  const t = WT[type]
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: `${size * 0.3}px ${size * 0.75}px`,
        borderRadius: 999,
        border: `1px solid rgb(${t.rgb} / 45%)`,
        background: `rgb(${t.rgb} / 15%)`,
        color: t.text,
        fontFamily: FONT_DISPLAY,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
      }}
    >
      <span style={{ width: size * 0.45, height: size * 0.45, borderRadius: 99, background: `rgb(${t.rgb})`, boxShadow: `0 0 10px rgb(${t.rgb} / 70%)` }} />
      {t.label}
    </span>
  )
}

/** The small uppercase label above section titles (site Eyebrow / SectionBadge). */
export function Eyebrow({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 22px",
        borderRadius: 999,
        background: "rgba(59,130,246,0.18)",
        border: "1px solid rgba(59,130,246,0.6)",
        color: C.blueText,
        fontFamily: FONT_DISPLAY,
        fontWeight: 700,
        fontSize: 22,
        letterSpacing: "0.3em",
        textTransform: "uppercase",
        ...style,
      }}
    >
      <span style={{ width: 10, height: 10, borderRadius: 99, background: C.blue, boxShadow: `0 0 12px ${C.blue}` }} />
      {children}
    </div>
  )
}
