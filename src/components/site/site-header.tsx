import { Show, SignInButton, UserButton } from "@clerk/nextjs"
import { GlassButton } from "@/components/glass"
import { glassClerkAppearance } from "@/components/glass/clerk-appearance"
import { getUserId } from "@/core/auth/server"
import { env } from "@/core/config/env"
import { hasSiteFeature } from "@/features/users/lib/server-access"
import { SiteNav } from "./site-nav"

export async function SiteHeader() {
  const [canSearch, canEnquire, userId] = await Promise.all([hasSiteFeature("search"), hasSiteFeature("enquiries"), getUserId()])
  return (
    <SiteNav
      canSearch={canSearch}
      canEnquire={canEnquire}
      signedIn={!!userId}
      actions={
        // NEXT_PUBLIC_BYPASS_AUTH preview: no Log in / user button.
        env.bypassAuth ? null : (
        <>
          <Show when="signed-in">
            <UserButton appearance={glassClerkAppearance} />
          </Show>
          <Show when="signed-out">
            <SignInButton mode="modal" appearance={glassClerkAppearance}>
              <GlassButton variant="secondary" size="sm" className="tracking-[0.18em] uppercase">
                Log in
              </GlassButton>
            </SignInButton>
          </Show>
        </>
        )
      }
    />
  )
}
