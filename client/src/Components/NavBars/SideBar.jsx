import { Link, useLocation } from "react-router-dom"
import {Home, Search} from "lucide-react"
import {navigationItems} from "../../assets/NavDummyData"
import Following from "../Pagecomponents/Following"


const SideBar = ({ onOpenSearch, isSearchOpen }) => {

  const location = useLocation();

  return (
    <aside className="sticky top-0 z-20 flex gap-5 h-screen shrink-0 flex-col bg-white px-3 pt-5 text-zinc-900 border-r border-zinc-200 transition-[width] duration-300 w-[70px]" aria-label="Primary navigation">
      <div className="flex h-12 items-center justify-center ">

        <Link to="/" aria-label="Home" className="group relative grid size-9 place-items-center rounded-lg text-zinc-300 transition-colors">
          <Home fill={(location.pathname === "/") ? "currentColor" : "none"} size={19} strokeWidth={2} className="absolute dark:text-[#fff] text-[#000]" aria-hidden="true" />
          <span className="pointer-events-none invisible absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md bg-zinc-100 px-3 py-2 text-sm font-medium text-zinc-900 opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100">
            Home
          </span>
        </Link>
      </div>

      <nav className="mt-8 flex flex-1 flex-col gap-2" aria-label="App navigation">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search Vibes"
          aria-haspopup="dialog"
          aria-expanded={isSearchOpen}
          className="group relative flex h-10 items-center justify-center rounded-sm transition-colors hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500"
        >
          <Search size={22} strokeWidth={2} aria-hidden="true" />
          <span className="pointer-events-none invisible absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md bg-[#fff] px-3 py-2 text-sm font-medium text-black opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100">
            Search
          </span>
        </button>

        {navigationItems.filter(({ to }) => to).map(({ label, icon: Icon, to }) => {
          const active = location.pathname === to

          return (
            <Link
              key={label}
              to={to}
              state={to === "/upload" && location.pathname !== "/upload"
                ? { backgroundLocation: location }
                : undefined}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={`group relative flex h-10 items-center justify-center rounded-sm transition-colors
                 ${
                active
                  ? "bg-zinc-100 text-zinc-900"
                  : "hover:bg-zinc-100"
              }`}
            >
                 <Icon onClick={()=>scrollTo(0,0)} className={ `${active  ? "font-[400]": " font-900" }`} fill={active ? "currentColor" : "none"} size={22}  stroke={`${active ? "#f3f4f6" : "currentColor"}`}  aria-hidden="true" />
              <span className="pointer-events-none invisible absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md bg-zinc-100 px-3 py-2 text-sm font-medium text-zinc-900 opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100">
                {label}
              </span>
            </Link>
          )
        })}
      </nav>

      <Following />

    </aside>
  )
}

export default SideBar