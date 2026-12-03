import { Outlet, useLocation } from "react-router-dom"
import SideBar from "../.././Components/NavBars/SideBar"
import MobileNav from "../.././Components/NavBars/MobileNav"
import AuthNavTop from "../.././Components/NavBars/AuthNavTop"

const AuthenticatedUser = () => {
  const { pathname } = useLocation()
  const showTopNav = pathname === "/auth" || pathname === "/auth/"



  return (
    <div className="flex min-h-screen w-full">
      <div className="hidden shrink-0 md:block">
        
        <SideBar  />
      </div>
      <main className="relative z-10 min-w-0 flex-1 pb-[82px] md:pb-0">
        
        {showTopNav && <AuthNavTop />}
        <Outlet />
      </main>
      <MobileNav />
      
    </div>
  )
}

export default AuthenticatedUser
