"use client"

import { useActionState, useState } from "react"
import { GlassButton, GlassButtonLink, GlassInput, GlassModal } from "@/components/glass"
import { adminLogin, type AdminLoginState } from "../actions"

/** Navbar "Login": a popup asking for the admin ID and password. Signed in → a link to the panel. */
export function AdminLoginButton({ loggedIn }: { loggedIn: boolean }) {
  const [open, setOpen] = useState(false)
  const [state, action, pending] = useActionState<AdminLoginState, FormData>(adminLogin, { error: null })

  if (loggedIn) {
    return (
      <GlassButtonLink href="/admin" variant="secondary" size="sm" className="tracking-[0.18em] uppercase">
        Admin
      </GlassButtonLink>
    )
  }

  return (
    <>
      <GlassButton variant="secondary" size="sm" className="tracking-[0.18em] uppercase" onClick={() => setOpen(true)}>
        Login
      </GlassButton>
      <GlassModal open={open} onOpenChange={setOpen} title="Login" description="Staff only: sign in to the admin panel." className="max-w-sm">
        <form action={action} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5 text-xs font-semibold tracking-wider text-glass-text-2 uppercase">
            ID
            <GlassInput name="id" autoComplete="username" required autoFocus />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-semibold tracking-wider text-glass-text-2 uppercase">
            Password
            <GlassInput name="password" type="password" autoComplete="current-password" required />
          </label>
          {state.error && (
            <p role="alert" className="text-sm text-red-300">
              {state.error}
            </p>
          )}
          <GlassButton type="submit" disabled={pending} className="mt-1">
            {pending ? "Signing in…" : "Login"}
          </GlassButton>
        </form>
      </GlassModal>
    </>
  )
}
