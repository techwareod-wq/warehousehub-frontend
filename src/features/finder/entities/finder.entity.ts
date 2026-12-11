import type { Rate } from "@/features/search"

export type WarehouseType = "" | "general" | "bonded" | "ftwz"
export type GoodsKind = "general" | "dg" | "cold"

export const TYPE_OPTIONS: { value: WarehouseType; label: string }[] = [
  { value: "", label: "Any" },
  { value: "general", label: "General" },
  { value: "bonded", label: "Bonded" },
  { value: "ftwz", label: "FTWZ" },
]

/** "Other goods": general storage, no special needs. */
export const OTHER_GOODS = { value: "general" as GoodsKind, label: "Other goods" }

/** Special storage the goods need: hard filters in crunch's finder. */
export const SPECIAL_STORAGE: { value: GoodsKind; label: string }[] = [
  { value: "dg", label: "Dangerous Goods (DG)" },
  { value: "cold", label: "Cold / Temperature-controlled" },
]

/** An industry from the admin panel (GET /v1/public/finder/industries). */
export interface FinderIndustry {
  key: string
  name: string
}

export type AreaUnit = "sqft" | "sqm" | "pallets"

export const SQFT_PER_SQM = 10.764
/**
 * One standard pallet (1.2 m × 1.0 m) plus its share of aisle space, single
 * stacked: about 12 sq ft. Same figure as crunch's AI search (sqftPerPallet).
 */
export const SQFT_PER_PALLET = 12

export const AREA_UNITS: { value: AreaUnit; label: string; placeholder: string }[] = [
  { value: "sqft", label: "sq ft", placeholder: "e.g. 20000" },
  { value: "sqm", label: "sq m", placeholder: "e.g. 2000" },
  { value: "pallets", label: "pallets", placeholder: "e.g. 500" },
]

/** An amount in any unit, as sq ft (what crunch's finder takes). */
export function toSqft(amount: number, unit: AreaUnit): number {
  if (unit === "sqm") return amount * SQFT_PER_SQM
  if (unit === "pallets") return amount * SQFT_PER_PALLET
  return amount
}

/** What the visitor answered in the finder steps. */
export interface FinderAnswers {
  city: string
  type: WarehouseType
  /** The space needed in areaUnit; null until typed. */
  areaAmount: number | null
  areaUnit: AreaUnit
  goods: GoodsKind[]
  /** Industry keys (what the goods are: FMCG, Pharma, …). */
  industries: string[]
}

export const EMPTY_ANSWERS: FinderAnswers = {
  city: "",
  type: "",
  areaAmount: null,
  areaUnit: "sqft",
  goods: [],
  industries: [],
}

export interface FinderMatch {
  shortId: string
  slug: string
  name: string
  city: string
  locality: string
  totalSqm: number
  rate: Rate | null
  coverUrl: string
  matchPercent: number
  matched: string[]
  typeUnknown: boolean
  reason: string
}

export interface FinderResult {
  results: FinderMatch[]
  message: string
}
