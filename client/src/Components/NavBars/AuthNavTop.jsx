import {Crown, Gem, LogIn, Plus,  RectangleGoggles,  ShoppingBag,User} from 'lucide-react'
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom'

const AuthNavTop = ({ onOpenSearch, isSearchOpen }) => {
  const location = useLocation()
  const[isLoggedIn, setIsLoggedIn] = useState(false);

  return (
                  <div className="sticky z-11111 w-full h-[50px] top-0 right-0 bg-white/90 backdrop-blur-sm text-zinc-900 border-b border-zinc-200 p-4 items-center flex justify-between">


                
                {/*------------------ logo ----------------- */}
                <Link to='/'  >Home</Link>
                
                
                {/* -------------------- right items ----------------- */}

                  <span className="flex w-[40vw] max-w-[430px]   h-10 gap-4 text-zinc-400 items-center justify-end">
                  





                     <button
                       type="button"
                       onClick={onOpenSearch}
                       aria-label="Search Vibes"
                       aria-haspopup="dialog"
                       aria-expanded={isSearchOpen}
                       className="grid size-9 place-items-center text-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-400 lg:hidden"
                     >
                       <Plus strokeWidth="1.3" size={20} aria-hidden="true" />
                     </button>

                    <RectangleGoggles className='hidden lg:flex' strokeWidth='1.3' size={20}/>
                    <Gem className='hidden lg:flex' strokeWidth='1.3' size={20}/>
                    <Crown className='hidden lg:flex' strokeWidth='1.3' size={20}/>

 <Link
        to={`${isLoggedIn ? "/profile" : "/login"}`}
        title={ "Profile"}
        aria-current={location.pathname === "/profile" ? "page" : undefined}
        className={`hidden md:flex h-10 items-center rounded-sm transition-colors  ${
          location.pathname === "/profile"
            ? "bg-zinc-900 text-gray-400"
            : "text-[#575757]"
        }`}
      >
       { isLoggedIn ? (<button className="bg-[#d52cff] text-white rounded-full grid place-items-center p-2"><User strokeWidth='1.3' size={20} aria-hidden="true" /></button>) : (<button type="button" className="bg-black text-white active:scale-95 transition text-sm flex items-center px-4 py-2 gap-2 rounded w-max ">  Login </button>) }

      </Link>


                  </span>

      
    </div>
  )
}

export default AuthNavTop
