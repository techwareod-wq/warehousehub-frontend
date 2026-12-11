import "server-only"
import { cookies } from "next/headers"
import { auth } from "@clerk/nextjs/server"
import { ADMIN_COOKIE, adminServiceToken, isAdminSession } from "@/core/auth/admin-session"
import { env } from "@/core/config/env"

/**
 * Server-side session helpers. While NEXT_PUBLIC_DISABLE_CLERK=true they never
 * touch Clerk and every visitor is anonymous.
 */

/** Whether the visitor holds a valid hardcoded admin session (navbar Login). */
export async function hasAdminSession(): Promise<boolean> {
  return isAdminSession((await cookies()).get(ADMIN_COOKIE)?.value)
}

/**
 * The visitor's backend bearer token: their Clerk token when signed in, else
 * the crunch service token when they hold an admin session, else null.
 */
export async function getAuthToken(): Promise<string | null> {
  if (!env.clerkDisabled) {
    const { getToken } = await auth()
    const token = await getToken()
    if (token) return token
  }
  return (await hasAdminSession()) ? adminServiceToken() : null
}

/** The signed-in Clerk user id, or null. */
export async function getUserId(): Promise<string | null> {
  if (env.clerkDisabled) return null
  const { userId } = await auth()
  return userId
}
