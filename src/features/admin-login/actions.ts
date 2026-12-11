"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import {
  ADMIN_COOKIE,
  ADMIN_LOGIN_ID,
  ADMIN_LOGIN_PASSWORD,
  ADMIN_SESSION_SECONDS,
  mintAdminSession,
  safeEqual,
} from "@/core/auth/admin-session"

export type AdminLoginState = { error: string | null }

/** Checks the hardcoded admin / nexus on the server, sets the session cookie, opens /admin. */
export async function adminLogin(_prev: AdminLoginState, form: FormData): Promise<AdminLoginState> {
  const id = String(form.get("id") ?? "").trim()
  const password = String(form.get("password") ?? "")
  // Check both every time so a wrong id and a wrong password take the same path.
  const idOk = safeEqual(id.toLowerCase(), ADMIN_LOGIN_ID)
  const passwordOk = safeEqual(password, ADMIN_LOGIN_PASSWORD)
  if (!idOk || !passwordOk) {
    await new Promise((r) => setTimeout(r, 600)) // slow down guessing
    return { error: "Wrong ID or password." }
  }
  const session = await mintAdminSession()
  if (!session) return { error: "Admin login is not configured on this server." }
  ;(await cookies()).set(ADMIN_COOKIE, session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_SECONDS,
  })
  redirect("/admin")
}

/** Ends the hardcoded admin session. */
export async function adminLogout(): Promise<void> {
  ;(await cookies()).delete(ADMIN_COOKIE)
  redirect("/")
}
