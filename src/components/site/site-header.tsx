import { Show, UserButton } from "@clerk/nextjs"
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
        {/* Clerk's user button for signed-in visitors (none in the NEXT_PUBLIC_BYPASS_AUTH
            preview). No Clerk "Log in" button: the admin Login below is the only one. */}
        {env.bypassAuth ? null : (
          <Show when="signed-in">
            <UserButton appearance={glassClerkAppearance} />
          </Show>
        )}
        {/* Far right: the hardcoded admin login. */}
        <AdminLoginButton loggedIn={admin} />
        </>
      }
    />
  )
}
