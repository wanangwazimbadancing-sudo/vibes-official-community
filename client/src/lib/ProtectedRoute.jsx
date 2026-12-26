import { useEffect, useState } from "react"
import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "./AuthContext"
import { supabase } from "./supabase"

export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  const [check, setCheck] = useState(null)

  useEffect(() => {
    if (!user?.id) return
    supabase.from("users").select("onboarded").eq("id", user.id).single()
      .then(({ data, error }) => {
        if (error) console.error(error)
        setCheck({ id: user.id, onboarded: data?.onboarded ?? true })
      })
  }, [user?.id])

  if (loading) return <p className="p-6">Loading...</p>
  if (!user) return <Navigate to="/login" replace />
  if (check?.id !== user.id) return <p className="p-6">Loading...</p>
  if (!check.onboarded) return <Navigate to="/welcome" replace />

  return <Outlet />
}