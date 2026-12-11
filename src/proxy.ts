import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"
import { NextResponse, type NextRequest } from "next/server"
import { env } from "@/core/config/env"
import { ADMIN_COOKIE, isAdminSession } from "@/core/auth/admin-session"

/**
 * Clerk on every request (so auth() works in pages and /api/proxy). The public
 * site is open to signed-out visitors: home, explore, finder, search, warehouse
 * detail, WareOD Engine and contact, plus sign-in / sign-up, the API proxy (the backend
 * decides per route; /v1/public/* search, listing and finder routes answer
 * anonymously), robots and the sitemap. Everything else (Account,
 * admin) needs a session; the admin layout then checks staff access
 * (whoami) and the backend enforces it again on every call.
 */
const isPublic = createRouteMatcher([
  "/",
  "/explore(.*)",
  "/find(.*)",
  "/search(.*)",
  "/warehouses/(.*)",
  "/enquire(.*)",
  "/wareod(.*)",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api(.*)",
  "/robots.txt",
  "/sitemap.xml",
])

// NEXT_PUBLIC_BYPASS_AUTH=true (temporary public preview): every site page
// opens up; only the admin panel and the visitor's own account need a session.
const isPrivate = createRouteMatcher(["/admin(.*)", "/account(.*)"])

// The hardcoded admin login (navbar Login) opens the admin panel without Clerk.
const isAdmin = createRouteMatcher(["/admin(.*)"])
async function adminSession(request: NextRequest): Promise<boolean> {
  return isAdmin(request) && (await isAdminSession(request.cookies.get(ADMIN_COOKIE)?.value))
}

const withClerk = clerkMiddleware(async (auth, request) => {
  if (isPublic(request)) return
  if (await adminSession(request)) return
  if (env.bypassAuth && !isPrivate(request)) return
  await auth.protect()
})

// NEXT_PUBLIC_DISABLE_CLERK=true (temporary): Clerk never runs. Pages that
// need a session (admin, account, sign-in/up) send the visitor home.
const isSessionOnly = createRouteMatcher(["/admin(.*)", "/account(.*)", "/sign-in(.*)", "/sign-up(.*)"])
async function withoutClerk(request: NextRequest) {
  if (await adminSession(request)) return NextResponse.next()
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
