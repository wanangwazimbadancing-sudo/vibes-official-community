import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { mobileNavigationItems } from "../../assets/NavDummyData"
import { useAuth } from "../../lib/AuthContext"
import { supabase } from "../../lib/supabase"

const MobileNav = ({ onOpenSearch}) => {
  const { user } = useAuth()
  const [avatar, setAvatar] = useState(null)
  const avatarUrl = user?.id && avatar?.userId === user.id ? avatar?.url || "" : ""
  const location = useLocation()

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

    return () => {
      cancelled = true
    }
  }, [user?.id])

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-[70] grid h-[72px] grid-cols-5 items-start border-t border-zinc-200 bg-white px-1 pt-2 md:hidden"
      aria-label="Mobile navigation"
    >
      {mobileNavigationItems.map(({ label, icon: Icon, to }) => {
        const active = Boolean(to) && location.pathname === to
        const isCreate = label === "New"
        const isProfile = label === "Profile"
        const className = `flex min-w-0 flex-col items-center gap-1 text-[11px] leading-none transition-colors ${
          active ? "font-semibold text-black" : "text-zinc-400"
        }`
        const contents = (
          <>
            <span
              className={
                isCreate
                  ? "grid size-10 place-items-center translate-y-1.5 rounded-md bg-[#171717] text-white shadow-[0_6px_14px_rgba(0,0,0,0.18)]"
                  : "grid size-9 place-items-center"
              }
            >
              {isProfile && avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt=""
                  className="size-7 rounded-full object-cover ring-1 ring-zinc-300"
                />
              ) : (
                <Icon
                  onClick={() => scrollTo(0, 0)}
                  size={isCreate ? 26 : 22}
                  strokeWidth={isCreate ? 1.8 : active ? 2.3 : 1.5}
                  fill={active && !isCreate ? "currentColor" : "none"}
                  aria-hidden="true"
                />
              )}
            </span>
            {!isCreate && (
              <span className={`truncate ${active ? "font-black text-[14px]" : ""}`}>{label}</span>
            )}
          </>
        )

        return to ? (
          <Link
            key={label}
            to={to}
            aria-current={active ? "page" : undefined}
            className={className}
          >
            {contents}
          </Link>
        ) : (
          <button
            key={label}
            type="button"
            onClick={onOpenSearch}
            aria-haspopup="dialog"
            className={className}
          >
            {contents}
          </button>
        )
      })}
    </nav>
  )
}

export default MobileNav
