import {Crown, Gem, RectangleGoggles} from 'lucide-react'
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from "../../lib/AuthContext"
import { signOut } from "../../lib/auth"
import { supabase } from "../../lib/supabase"

const AuthNavTop = () => {

  const { user } = useAuth()
  const [avatar, setAvatar] = useState(null)
  const avatarUrl = avatar?.userId === user?.id ? avatar.url : ""
  const location = useLocation()
  const navigate = useNavigate()
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [logoutError, setLogoutError] = useState("")

  useEffect(() => {
    if (!user?.id) return undefined

    let cancelled = false
    supabase.from("users").select("avatar_url").eq("id", user.id).single()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) console.error(error)
        else setAvatar({ userId: user.id, url: data.avatar_url || "" })
      })
      .catch((error) => {
        if (!cancelled) console.error(error)
      })

    return () => {
      cancelled = true
    }
  }, [user?.id])

  const handleLogout = async () => {
    setLogoutError("")
    try {
      await signOut()
      setProfileMenuOpen(false)
      navigate("/login")
    } catch {
      setLogoutError("Unable to log out. Please try again.")
    }
  }

  return (
                  <div className="sticky z-11111 w-full h-[70px] top-0 right-0 bg-white/95 backdrop-blur-xl border-b border-gray-200  p-4 items-center gap-4">


                
                <Link to="/" className="absolute grid place-items-center font-black left-4 top-4 md:left-6 md:top-6">
                  VIBES
                </Link>
                
                {/* -------------------- right items ----------------- */}

                  <span className="flex w-full  h-10 gap-4 text-zinc-400 items-center justify-end">
                  





                    <RectangleGoggles strokeWidth='1.3' size={20} aria-hidden="true" />
                    <Gem strokeWidth='1.3' size={20} aria-hidden="true" />
                    <Crown strokeWidth='1.3' size={20} aria-hidden="true" />

      {user ? (
        <div className="relative hidden lg:block">
          <button
            type="button"
            title="Profile menu"
            aria-label="Open profile menu"
            aria-haspopup="menu"
            aria-expanded={profileMenuOpen}
            aria-current={location.pathname === "/profile" ? "page" : undefined}
            onClick={() => setProfileMenuOpen((isOpen) => !isOpen)}
            className=" grid place-items-center p-2"
          >
              <div
                className="relative grid size-[30px] place-items-center rounded-full sm:size-[34px] md:size-[42px] "
                style={{
                  background:
                    "linear-gradient(90deg, rgb(0, 255, 195) 0%, rgb(0, 255, 106) 50%, #efffff 100%)",
                }}
              >
                
              <img
                src={avatarUrl || "/logo.svg"}
                alt={avatarUrl ? "Profile photo" : "Profile"}
                className="size-full rounded-full object-cover"
              />
              </div>
          </button>
          {profileMenuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full z-50 mt-2 min-w-36 rounded-md border border-gray-200 bg-white p-1 shadow-lg"
            >
              <Link
                to="/profile"
                role="menuitem"
                onClick={() => setProfileMenuOpen(false)}
                className="block rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Profile
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="block w-full rounded px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
              >
                Log out
              </button>
              {logoutError && (
                <p role="alert" className="px-3 py-2 text-xs text-red-600">
                  {logoutError}
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <Link
          to="/login"
          title="Login"
          className="hidden lg:flex h-10 items-center rounded-sm bg-black px-4 py-2 text-sm text-white transition active:scale-95"
        >
          Login
        </Link>
      )}


                  </span>

      
    </div>
  )
}

export default AuthNavTop
