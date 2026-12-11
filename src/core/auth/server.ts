import "server-only"
import { auth } from "@clerk/nextjs/server"
import { env } from "@/core/config/env"

/**
 * Server-side session helpers. While NEXT_PUBLIC_DISABLE_CLERK=true they never
 * touch Clerk and every visitor is anonymous.
 */

/** The visitor's backend bearer token, or null when signed out / Clerk is off. */
export async function getAuthToken(): Promise<string | null> {
  if (env.clerkDisabled) return null
  const { getToken } = await auth()
  return getToken()
}

/** The signed-in Clerk user id, or null. */
export async function getUserId(): Promise<string | null> {
  if (env.clerkDisabled) return null
  const { userId } = await auth()
  return userId
}
