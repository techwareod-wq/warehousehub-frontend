// Brand tokens lifted from the site (src/app/globals.css, `.site` palette + liquid glass).
import { loadFont as loadOutfit } from "@remotion/google-fonts/Outfit"
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans"

const outfit = loadOutfit("normal", { weights: ["400", "600", "700", "800"], subsets: ["latin"] })
const jakarta = loadJakarta("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] })

export const FONT_DISPLAY = outfit.fontFamily
export const FONT_TEXT = jakarta.fontFamily

export const C = {
  navy: "#0a1220",
  ink: "#07131d",
  deep: "#0b1f2a",
  solid: "#131d31",
  blue: "#3b82f6",
  blueDeep: "#2563eb",
  blueText: "#60a5fa",
  cyan: "#22d3ee",
  green: "#22c55e",
  amber: "#eab308",
  teal: "#7bc0cd",
  text: "#ffffff",
  text2: "rgba(255,255,255,0.85)",
  text3: "rgba(255,255,255,0.70)",
  surface: "rgba(255,255,255,0.08)",
  surfaceStrong: "rgba(255,255,255,0.12)",
  border: "rgba(255,255,255,0.14)",
} as const

/** Warehouse type colour code (globals.css [data-wt]). */
export const WT = {
  general: { rgb: "59 130 246", text: "#60a5fa", label: "General" },
  bonded: { rgb: "234 179 8", text: "#facc15", label: "Bonded" },
  ftwz: { rgb: "34 197 94", text: "#4ade80", label: "FTWZ" },
} as const
export type WarehouseType = keyof typeof WT

export const FPS = 30
export const WIDTH = 1920
export const HEIGHT = 1080

/** Scene lengths in frames; TRANSITION frames overlap between neighbours. */
export const SCENES = { hook: 150, search: 210, listings: 210, engine: 210, cta: 180 } as const
export const TRANSITION = 15
export const TOTAL_FRAMES = Object.values(SCENES).reduce((a, b) => a + b, 0) - TRANSITION * (Object.keys(SCENES).length - 1)
