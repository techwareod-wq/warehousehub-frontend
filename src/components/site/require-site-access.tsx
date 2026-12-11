import { redirect } from "next/navigation"
import { env } from "@/core/config/env"
import { getSiteAccess } from "@/features/users/lib/server-access"
import { NoSiteAccess } from "./no-site-access"

/**
 * Gate for the signed-in-only site pages (Account, WareOD Engine). proxy.ts
 * already sends signed-out visitors to sign-in; this covers a stale session
 * and shows "no access yet" to accounts with no granted features. While the
 * NEXT_PUBLIC_BYPASS_AUTH preview is on, signed-out visitors see the page
 * (proxy.ts still keeps /account behind sign-in).
 */
export async function RequireSiteAccess({ returnTo, children }: { returnTo: string; children: React.ReactNode }) {
  const access = await getSiteAccess()
  if (access.kind === "signed-out") {
    if (env.bypassAuth) return <>{children}</>
    redirect(`/sign-in?redirect_url=${encodeURIComponent(returnTo)}`)
  }
  if (access.profile.features.length === 0) return <NoSiteAccess email={access.profile.email} />
  return <>{children}</>
}
