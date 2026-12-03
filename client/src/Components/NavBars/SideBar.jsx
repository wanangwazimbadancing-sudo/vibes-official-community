import { Link, useLocation } from "react-router-dom"
import {Plus} from "lucide-react"
import {navigationItems} from "../../assets/NavDummyData"
import Following from "../Pagecomponents/Following"


const SideBar = () => {

  const location = useLocation();

  return (
    <aside className="sticky top-0 z-20 flex gap-5 h-screen shrink-0 flex-col  bg-black px-3 pt-5 text-zinc-100 border-r border-zinc-900 transition-[width] duration-300 w-[80px]" aria-label="Primary navigation">
      <div className="flex h-12 items-center justify-center ">

        <button type="button"   className="grid size-9 place-items-center rounded-lg text-zinc-300 transition-colors">
          <Plus size={19} strokeWidth={2} className=" absolute text-black" />
        </button>
      </div>

      <nav className="mt-8 flex flex-1 flex-col gap-2" aria-label="App navigation">
        {navigationItems.map(({ label, icon: Icon, to }) => {
          const active = location.pathname === to

          return (
            <Link
              key={label}
              to={to}
              title={label}
              aria-current={active ? "page" : undefined}
              className={`flex h-10 items-center rounded-sm transition-colors justify-center
                 ${
                active
                  ? "bg-zinc-900  text-[#8f8f8f]"
                  : " hover:bg-zinc-900"
              }`}
            >
              <Icon className={ `${active  ? "font-[400]": " font-900" }`}  size={22} strokeWidth={2}  aria-hidden="true" />
            </Link>
          )
        })}
      </nav>

      <Following />

    </aside>
  )
}

export default SideBar