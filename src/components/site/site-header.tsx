import { Show, SignInButton, UserButton } from "@clerk/nextjs"
import { GlassButton } from "@/components/glass"
import { glassClerkAppearance } from "@/components/glass/clerk-appearance"
import { getUserId, hasAdminSession } from "@/core/auth/server"
import { env } from "@/core/config/env"
import { AdminLoginButton } from "@/features/admin-login/components/admin-login-button"
import { canOfferEnquiry } from "@/features/users/lib/server-access"
import { SiteNav } from "./site-nav"

export async function SiteHeader() {
  const [canEnquire, userId, admin] = await Promise.all([canOfferEnquiry(), getUserId(), hasAdminSession()])
  return (
    <SiteNav
      canEnquire={canEnquire}
      signedIn={!!userId}
      actions={
        <>
        {/* NEXT_PUBLIC_BYPASS_AUTH preview: no Log in / user button. */}
        {env.bypassAuth ? null : (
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
        )}
        {/* Far right: the hardcoded admin login. */}
        <AdminLoginButton loggedIn={admin} />
        </>
      }
    />
  )
}
