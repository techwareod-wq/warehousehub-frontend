import "server-only"
import { cache } from "react"
import { ApiError } from "@/core/api"
import { serverApi } from "@/core/api/server-client"
import { env } from "@/core/config/env"
import { profileApi } from "../api/users.api"
import type { Profile, SiteFeature } from "../entities/users.entity"

export type SiteAccess =
  | { kind: "signed-out" }
  | { kind: "ok"; profile: Profile }
  /** NEXT_PUBLIC_BYPASS_AUTH preview: a signed-out visitor browsing anonymously. */
  | { kind: "public"; features: SiteFeature[] }

/**
 * Features the backend serves to anonymous visitors (/v1/public/* routes run
 * WithOptionalJWT). Enquiries are left out: POST /v1/enquiries needs a session.
 * Only granted while NEXT_PUBLIC_BYPASS_AUTH=true.
 */
const PUBLIC_PREVIEW_FEATURES: SiteFeature[] = ["search", "ai_search", "listings"]

/**
 * The visitor's site access for server pages: GET /v1/user/profile (sign-in
 * only, never feature-gated) carries their effective features. One call per
 * request, shared by the (site) layout and its pages.
 */
export const getSiteAccess = cache(async (): Promise<SiteAccess> => {
  // NEXT_PUBLIC_DISABLE_CLERK: nobody can be signed in, so skip the profile call.
  if (env.clerkDisabled) return { kind: "public", features: PUBLIC_PREVIEW_FEATURES }
  try {
    const profile = await profileApi(serverApi()).get()
    if (!env.bypassAuth) return { kind: "ok", profile }
    // Preview: signed-in visitors see at least what anonymous ones do.
    return { kind: "ok", profile: { ...profile, features: [...new Set([...profile.features, ...PUBLIC_PREVIEW_FEATURES])] } }
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      return env.bypassAuth ? { kind: "public", features: PUBLIC_PREVIEW_FEATURES } : { kind: "signed-out" }
    }
    throw err
  }
})

/** The visitor's effective site features (none when signed out without the preview flag). */
export function siteFeatures(access: SiteAccess): SiteFeature[] {
  if (access.kind === "ok") return access.profile.features
  if (access.kind === "public") return access.features
  return []
}

/** Whether the visitor may use a site feature (false when signed out). */
export async function hasSiteFeature(feature: SiteFeature): Promise<boolean> {
  return siteFeatures(await getSiteAccess()).includes(feature)
}
