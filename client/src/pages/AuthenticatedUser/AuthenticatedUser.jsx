import { useCallback, useState } from "react"
import { Outlet, useLocation } from "react-router-dom"
import SideBar from "../.././Components/NavBars/SideBar"
import MobileNav from "../.././Components/NavBars/MobileNav"
import AuthNavTop from "../.././Components/NavBars/AuthNavTop"
import SearchPage from "../../Components/Pagecomponents/SearchPage"

const AuthenticatedUser = () => {
  const { pathname } = useLocation()
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const showTopNav = pathname === "/"
  const showMobileNav = !pathname.startsWith("/live/") && pathname !== "/message"
  const openSearch = useCallback(() => setIsSearchOpen(true), [])
  const closeSearch = useCallback(() => setIsSearchOpen(false), [])

  return (
    <div className="flex min-h-screen w-full">
      <div className="hidden shrink-0 md:block">
        <SideBar onOpenSearch={openSearch} isSearchOpen={isSearchOpen} />
      </div>
      <main className={`relative z-10 min-w-0 flex-1 ${showMobileNav ? "pb-[72px]" : "pb-0"} md:pb-0`}>
        
        {showTopNav && (
          <AuthNavTop onOpenSearch={openSearch} isSearchOpen={isSearchOpen} />
        )}
        <Outlet />
      </main>
      {showMobileNav && <MobileNav onOpenSearch={openSearch} isSearchOpen={isSearchOpen} />}
      <SearchPage isOpen={isSearchOpen} onClose={closeSearch} />
      
    </div>
  )
}

export default AuthenticatedUser
