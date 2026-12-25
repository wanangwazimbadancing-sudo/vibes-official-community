import { Link, useLocation } from "react-router-dom"
import {mobileNavigationItems} from "../../assets/NavDummyData"

const MobileNav = ({ onOpenSearch}) => {
  const location = useLocation()

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-[70] grid h-[82px] grid-cols-5 items-start border-t border-zinc-200 bg-white px-1 pt-2 md:hidden"
      aria-label="Mobile navigation"
    >
      {mobileNavigationItems.map(({ label, icon: Icon, to }) => {
        const active = Boolean(to) && location.pathname === to
        const isCreate = label === "New"
        const className = `flex min-w-0 flex-col items-center gap-1.5 text-[12px] leading-none transition-colors ${
          active ? "font-semibold text-black" : "text-zinc-400"
        }`
        const contents = (
          <>
            <span
              className={
                isCreate
                  ? "grid size-[58px] place-items-center -translate-y-3 rounded-full bg-[#171717] text-white shadow-[0_8px_18px_rgba(0,0,0,0.18)]"
                  : "grid size-10 place-items-center"
              }
            >
              <Icon
                onClick={()=>scrollTo(0,0)} 
                size={isCreate ? 30 : 24}
                strokeWidth={isCreate ? 1.8 : active ? 2.3 : 1.5}
                fill={active && !isCreate ? "currentColor" : "none"}
                aria-hidden="true"
              />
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
