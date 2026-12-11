/**
 * Public (browser-visible) configuration. Every value is inlined at build
 * time, so changing one needs a rebuild. Server-only settings (BACKEND_URL,
 * CLERK_SECRET_KEY) are read where they are used and never imported here.
 */
export const env = {
  /** Public site origin, e.g. https://warehousehub.in (canonical URLs, sitemap). */
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /** Brand name shown in the header, titles and emails. */
  siteName: process.env.NEXT_PUBLIC_SITE_NAME ?? "WareOD",
  /** Google Maps JS key. Empty = maps are hidden and pins are typed as lat/lng. */
  googleMapsKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "",
  /** Public media CDN origin (the backend's PUBLIC_MEDIA_BASE_URL) for admin thumbnails. */
  mediaBaseUrl: (process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? "").replace(/\/$/, ""),
  /** Must agree with the backend's warehousehub.aisearch.enabled. */
  aiSearchEnabled: process.env.NEXT_PUBLIC_AI_SEARCH === "true",
  /** Default country for search (India-only launch, D-003). */
  defaultCountry: process.env.NEXT_PUBLIC_DEFAULT_COUNTRY ?? "IN",
  /**
   * TEMPORARY public preview: "true" lets signed-out visitors browse the
   * public site (no sign-in redirect, no Log in / user button in the header).
   * Clerk stays wired; unset or "false" restores the sign-in gate. The admin
   * panel, /account and enquiries still need a session either way.
   */
  bypassAuth: process.env.NEXT_PUBLIC_BYPASS_AUTH === "true" || process.env.NEXT_PUBLIC_DISABLE_CLERK === "true",
  /**
   * TEMPORARY kill switch: "true" takes Clerk out of the app entirely (no
   * provider, no middleware, no session tokens). Implies bypassAuth; the
   * admin panel, /account and sign-in pages redirect home and enquiries are
   * paused. Unset or "false" restores Clerk.
   */
  clerkDisabled: process.env.NEXT_PUBLIC_DISABLE_CLERK === "true",
  /**
   * Prices (rent per sq ft) on the public site: hidden unless "true". Off also
   * removes the rent filter, price sorts and price wording. The admin panel
   * always shows prices.
   */
  showPrices: process.env.NEXT_PUBLIC_SHOW_PRICES === "true",
} as const
