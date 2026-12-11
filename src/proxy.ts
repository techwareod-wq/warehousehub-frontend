import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"
import { NextResponse, type NextRequest } from "next/server"
import { env } from "@/core/config/env"

/**
 * Clerk on every request (so auth() works in pages and /api/proxy). For now
 * the whole site needs a session: the backend gates every visitor route on
 * per-user features (WithFeature), so signed-out visitors can't use anything.
 * Only sign-in / sign-up, the API proxy (the backend answers 401 itself),
 * robots and the sitemap stay open. The (site) layout then checks the
 * visitor's features and the admin layout checks staff access (whoami); the
 * backend enforces both again on every call.
 */
const isOpen = createRouteMatcher(["/sign-in(.*)", "/sign-up(.*)", "/api(.*)", "/robots.txt", "/sitemap.xml"])

// NEXT_PUBLIC_BYPASS_AUTH=true (temporary public preview): only the admin
// panel and the visitor's own account still require a session. Clerk keeps
// running either way, so auth() works and signed-in staff are unaffected.
const isPrivate = createRouteMatcher(["/admin(.*)", "/account(.*)"])

const withClerk = clerkMiddleware(async (auth, request) => {
  if (isOpen(request)) return
  if (env.bypassAuth && !isPrivate(request)) return
  await auth.protect()
})

// NEXT_PUBLIC_DISABLE_CLERK=true (temporary): Clerk never runs. Pages that
// need a session (admin, account, sign-in/up) send the visitor home.
const isSessionOnly = createRouteMatcher(["/admin(.*)", "/account(.*)", "/sign-in(.*)", "/sign-up(.*)"])
function withoutClerk(request: NextRequest) {
  if (isSessionOnly(request)) return NextResponse.redirect(new URL("/", request.url))
  return NextResponse.next()
}

export default env.clerkDisabled ? withoutClerk : withClerk

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
}
