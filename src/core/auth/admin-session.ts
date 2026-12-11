/**
 * The hardcoded admin login (navbar "Login", admin / nexus). A correct login
 * sets an httpOnly cookie holding `<expiry ms>.<HMAC-SHA256>` keyed by
 * ADMIN_SERVICE_TOKEN; while it is valid the frontend server calls crunch with
 * that token instead of a Clerk JWT, and crunch acts as its
 * ADMIN_SERVICE_EMAIL staff account. ADMIN_SERVICE_TOKEN unset = login off.
 *
 * Server and proxy only (uses Web Crypto, so it runs in either runtime). The
 * credentials and the token never reach the browser.
 */

export const ADMIN_COOKIE = "wareod_admin"
export const ADMIN_SESSION_SECONDS = 12 * 60 * 60

export const ADMIN_LOGIN_ID = "admin"
export const ADMIN_LOGIN_PASSWORD = "nexus"

/** The crunch service token, or null when the login is off. */
export function adminServiceToken(): string | null {
  const t = process.env.ADMIN_SERVICE_TOKEN?.trim()
  return t ? t : null
}

async function sign(payload: string, key: string): Promise<string> {
  const enc = new TextEncoder()
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(`admin-session:${payload}`)))
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("")
}

/** Constant-time string compare. */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/** A fresh cookie value, or null when the login is off. */
export async function mintAdminSession(): Promise<string | null> {
  const key = adminServiceToken()
  if (!key) return null
  const expires = String(Date.now() + ADMIN_SESSION_SECONDS * 1000)
  return `${expires}.${await sign(expires, key)}`
}

/** Whether a cookie value is a valid, unexpired admin session. */
export async function isAdminSession(value: string | undefined | null): Promise<boolean> {
  const key = adminServiceToken()
  if (!key || !value) return false
  const dot = value.indexOf(".")
  if (dot <= 0) return false
  const expires = value.slice(0, dot)
  if (!/^\d+$/.test(expires) || Number(expires) <= Date.now()) return false
  return safeEqual(value.slice(dot + 1), await sign(expires, key))
}
