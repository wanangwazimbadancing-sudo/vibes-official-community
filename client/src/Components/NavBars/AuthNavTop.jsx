import {Hand, Inbox, RectangleGoggles} from 'lucide-react'
import { createPortal } from 'react-dom'
import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from "../../lib/AuthContext"
import { useAuthModal } from "../../lib/AuthModalContext"
import { signOut } from "../../lib/auth"
import { getInboxActivityCount, markInboxActivityRead } from "../../lib/inboxActivity"
import { supabase } from "../../lib/supabase"
import ButtonSpinnerLoader from '../Loaders/ButtonSpinnerLoader';
import InboxNotificationsModal from './InboxNotificationsModal'
import VibesGogglesModal from '../Pagecomponents/VibesGogglesModal'

const AuthNavTop = () => {

  const { user } = useAuth()
  const { openAuthModal } = useAuthModal()
  const userId = user?.id
  const [avatar, setAvatar] = useState(null)
  const [loadedAvatarUserId, setLoadedAvatarUserId] = useState(null)
  const avatarUrl = user?.id && avatar?.userId === user.id ? avatar?.url || "" : ""
  const avatarLoading = Boolean(user?.id && loadedAvatarUserId !== user.id)
  const location = useLocation()
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState("")
  const [gogglesModalOpen, setGogglesModalOpen] = useState(false)
  const [inboxModalOpen, setInboxModalOpen] = useState(false)
  const [inboxCountState, setInboxCountState] = useState({ userId: null, count: 0, error: "" })
  const inboxCount = inboxCountState.userId === user?.id ? inboxCountState.count : 0
  const inboxCountError = inboxCountState.userId === user?.id ? inboxCountState.error : ""

  useEffect(() => {
    if (!user?.id) return undefined

    let cancelled = false
    supabase.from("users").select("avatar_url").eq("id", user.id).single()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) console.error(error)
        else setAvatar({ userId: user.id, url: data?.avatar_url || "" })
      })
      .catch((error) => {
        if (!cancelled) console.error(error)
      })
      .finally(() => {
        if (!cancelled) setLoadedAvatarUserId(user.id)
      })

    return () => {
      cancelled = true
    }
  }, [user?.id])

  useEffect(() => {
    if (!user?.id) return undefined

    let cancelled = false
    const refreshInboxCount = async () => {
      const result = await getInboxActivityCount(user.id)
      if (cancelled) return
      if (result.error) {
        console.error("Failed to load inbox activity count", result.error)
        setInboxCountState({ userId: user.id, count: 0, error: "Inbox activity count unavailable" })
        return
      }

      setInboxCountState({ userId: user.id, count: result.count, error: "" })
    }

    refreshInboxCount()
    const intervalId = window.setInterval(refreshInboxCount, 60000)
    return () => {
      cancelled = true
      window.clearInterval(intervalId)
    }
  }, [user?.id])

  const handleLogout = async () => {
    setLoggingOut(true)
    setLogoutError("")
    try {
      await signOut()
      setLogoutDialogOpen(false)
      openAuthModal("login")
    } catch {
      setLogoutError("Unable to log out. Please try again.")
    } finally {
      setLoggingOut(false)
    }
  }

  const markInboxSeen = useCallback(() => {
    if (!userId) return
    markInboxActivityRead(userId)
    setInboxCountState({ userId, count: 0, error: "" })
  }, [userId])

  const openInbox = () => {
    if (!user?.id) {
      openAuthModal("login")
      return
    }

    setInboxModalOpen(true)
  }

  return (
                  <div className="sticky z-11111 w-full h-[70px] top-0 right-0 bg-white/95 backdrop-blur-xl border-b border-gray-200  p-4 items-center gap-4">


                
                <Link to="/" className="absolute grid place-items-center font-black left-4 top-4 md:left-6 md:top-6">
                  VIBES
                </Link>
                
                {/* -------------------- right items ----------------- */}

                  <span className="flex w-full  h-10 gap-4 text-zinc-400 items-center justify-end">
                  





                    <button
                      type="button"
                      onClick={() => user ? setGogglesModalOpen(true) : openAuthModal("login")}
                      aria-label="Buy Vibes Goggles"
                      className="grid size-8 place-items-center rounded-full transition hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
                    >
                      <RectangleGoggles strokeWidth='1.3' size={20} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={openInbox}
                      aria-label={inboxCount ? `Open inbox, ${inboxCount} activity notifications` : "Open inbox"}
                      title={inboxCountError || undefined}
                      className="relative grid size-8 place-items-center rounded-full transition hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
                    >
                      <Inbox strokeWidth='1.3' size={20} aria-hidden="true" />
                      {inboxCount > 0 && (
                        <span
                          aria-hidden="true"
                          className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white"
                        >
                          {inboxCount > 99 ? "99+" : inboxCount}
                        </span>
                      )}
                    </button>

      {user ? (
        <div className="relative hidden lg:block">
          <button
            type="button"
            title="Profile menu"
            aria-label="Open profile menu"
            aria-haspopup="menu"
            aria-expanded={profileMenuOpen}
            aria-current={location.pathname === "/profile" ? "page" : undefined}
            aria-busy={avatarLoading}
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
                
              {avatarLoading ? (
                <span aria-hidden="true" className="size-full animate-pulse rounded-full bg-zinc-200" />
              ) : (
                <img
                  src={avatarUrl || "/logo.svg"}
                  alt={avatarUrl ? "Profile photo" : "Profile"}
                  className="size-full rounded-full object-cover overflow-hidden"
                />
              )}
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
                onClick={() => {
                  setProfileMenuOpen(false)
                  setLogoutError("")
                  setLogoutDialogOpen(true)
                }}
                className="block w-full rounded px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => openAuthModal("login")}
          title="Login"
          className="hidden lg:flex h-10 items-center rounded-sm bg-black px-4 py-2 text-sm text-white transition active:scale-95"
        >
          Login
        </button>
      )}

      {logoutDialogOpen && createPortal(
        <div
          className="fixed inset-0 z-[12000] flex items-center justify-center bg-black/50 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget && !loggingOut) {
              setLogoutDialogOpen(false)
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
            aria-describedby="logout-dialog-description"
            className="flex w-[370px] max-w-full flex-col items-center rounded-xl border border-gray-200 bg-white px-5 py-6 shadow-md md:w-[460px]"
          >
            <div className="flex items-center justify-center rounded-full bg-transparent p-4">
              <Hand size={24} className="text-rose-400" aria-hidden="true" />
            </div>
            <h2 id="logout-dialog-title" className="mt-4 text-xl font-semibold text-gray-900">
              Are you sure?
            </h2>
            <p id="logout-dialog-description" className="mt-2 text-center text-sm text-gray-600">
              Are you sure you want to log out?
            </p>
            {logoutError && (
              <p role="alert" className="mt-3 text-center text-sm text-red-600">
                {logoutError}
              </p>
            )}
            <div className="mt-5 flex w-full items-center justify-center gap-4">
              <button
                type="button"
                disabled={loggingOut}
                onClick={() => setLogoutDialogOpen(false)}
                className="h-10 w-full rounded-md bg-gray-100  text-sm font-medium text-gray-600 transition hover:bg-gray-100 active:scale-95 disabled:opacity-60 md:w-36"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="h-10 w-full rounded-md bg-rose-500 text-sm font-medium text-white transition  active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 md:w-36"
              >
                {loggingOut ? (<ButtonSpinnerLoader />) : "Log out"}
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {gogglesModalOpen && (
        <VibesGogglesModal onClose={() => setGogglesModalOpen(false)} />
      )}
      {inboxModalOpen && user && (
        <InboxNotificationsModal
          userId={user.id}
          onActivitySeen={markInboxSeen}
          onClose={() => setInboxModalOpen(false)}
        />
      )}

                  </span>

      
    </div>
  )
}

export default AuthNavTop
