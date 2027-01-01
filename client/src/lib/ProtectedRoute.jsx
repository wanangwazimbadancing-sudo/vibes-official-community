import { useEffect, useState } from "react"
import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "./AuthContext"
import { useAuthModal } from "./AuthModalContext"
import { supabase } from "./supabase"
import PageLoader from "../Components/Loaders/PageLoader"
import MfaChallenge from "./MfaChallenge"

export default function ProtectedRoute({ guestsAllowed = false }) {
  const { user, session, loading } = useAuth()
  const { openAuthModal } = useAuthModal()
  const [check, setCheck] = useState(null)
  const [mfa, setMfa] = useState(null)
  const sessionAccessToken = session?.access_token
  const sessionUserId = session?.user?.id

  useEffect(() => {
    if (!loading && !user && !guestsAllowed) openAuthModal("login")
  }, [loading, user, guestsAllowed, openAuthModal])

  useEffect(() => {
    if (!sessionAccessToken || !sessionUserId) return

    let cancelled = false
    const accessToken = sessionAccessToken
    const userId = sessionUserId
    supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      .then(({ data, error }) => {
        if (error) throw error
        if (cancelled) return
        setMfa({
          id: userId,
          accessToken,
          needed: data?.nextLevel === "aal2" && data.currentLevel !== "aal2",
        })
      })
      .catch((error) => {
        if (cancelled) return
        console.error("Failed to check MFA assurance level", error)
        setMfa({ id: userId, accessToken, error: "Unable to verify your sign-in security level." })
      })

    return () => {
      cancelled = true
    }
  }, [sessionAccessToken, sessionUserId])

  useEffect(() => {
    if (!user?.id) return
    supabase.from("users").select("onboarded").eq("id", user.id).single()
      .then(({ data, error }) => {
        if (error) console.error(error)
        setCheck({ id: user.id, onboarded: data?.onboarded ?? true })
      })
  }, [user?.id])

  if (loading) return <PageLoader />
  if (!user) return guestsAllowed ? <Outlet /> : null
  if (mfa?.id !== user.id || mfa.accessToken !== session?.access_token) {
    return <p className="p-6">Loading...</p>
  }
  if (mfa.error) return <p role="alert" className="p-6 text-sm text-red-600">{mfa.error}</p>
  if (mfa.needed) return <MfaChallenge />
  if (check?.id !== user.id) return <PageLoader />
  if (!check.onboarded) return <Navigate to="/welcome" replace />

  return <Outlet />
}