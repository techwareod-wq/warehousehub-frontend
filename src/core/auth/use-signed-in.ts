"use client"

import { useAuth } from "@clerk/nextjs"
import { env } from "@/core/config/env"

type SignedIn = { isLoaded: boolean; isSignedIn: boolean }

function useClerkSignedIn(): SignedIn {
  const { isLoaded, isSignedIn } = useAuth()
  return { isLoaded, isSignedIn: !!isSignedIn }
}

function useAnonymous(): SignedIn {
  return { isLoaded: true, isSignedIn: false }
}

/**
 * Clerk's sign-in state, or always signed out while NEXT_PUBLIC_DISABLE_CLERK
 * is on (there is no ClerkProvider then, so useAuth would throw). The flag is
 * inlined at build time, so the chosen hook never changes between renders.
 */
export const useSignedIn: () => SignedIn = env.clerkDisabled ? useAnonymous : useClerkSignedIn
