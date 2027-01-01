import { useEffect, useState } from "react"
import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "./AuthContext"
import { useAuthModal } from "./AuthModalContext"
import { supabase } from "./supabase"
import PageLoader from "../Components/Loaders/PageLoader"

export default function ProtectedRoute({ guestsAllowed = false }) {
  const { user, loading } = useAuth()
  const { openAuthModal } = useAuthModal()
  const [check, setCheck] = useState(null)

  useEffect(() => {
    if (!loading && !user && !guestsAllowed) openAuthModal("login")
  }, [loading, user, guestsAllowed, openAuthModal])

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
  if (check?.id !== user.id) return <PageLoader />
  if (!check.onboarded) return <Navigate to="/welcome" replace />

  return <Outlet />
}