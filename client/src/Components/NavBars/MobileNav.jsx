import { Link, useLocation } from "react-router-dom"
import {mobileNavigationItems} from "../../assets/NavDummyData"

const MobileNav = ({ onOpenSearch}) => {
  const location = useLocation()

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-[70] grid h-[82px] grid-cols-5 items-start border-t border-zinc-800/90 bg-zinc-950 px-1 pt-3 pb-[env(safe-area-inset-bottom)]  md:hidden"
      aria-label="Mobile navigation"
    >
      {mobileNavigationItems.map(({ label, icon: Icon, to }) => {
        const active = Boolean(to) && location.pathname === to
        const className = `flex min-w-0 flex-col items-center gap-1.5 text-[12px] leading-none transition-colors ${
          active ? "font-black" : "text-zinc-300"
        }`
        const contents = (
          <>
            <span
              className={`grid size-10 place-items-center rounded-xl `}
            >
              <Icon
                size={25}
                strokeWidth={active ? 2.3 : 1.4}
                fill={active ? "currentColor" : "none"}
                aria-hidden="true"
              />
            </span>
            <span className={`truncate ${active ? "font-black text-[14px]" : ""}`}>{label}</span>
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
