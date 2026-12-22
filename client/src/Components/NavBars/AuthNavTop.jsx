import {Crown, Gem, RectangleGoggles,User} from 'lucide-react'
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom'

const AuthNavTop = () => {
  const location = useLocation()
  const[isLoggedIn, setIsLoggedIn] = useState(false);

  return (
                  <div className="sticky z-11111 w-full h-[50px] top-0 right-0 bg-white/95 backdrop-blur-xl  p-4 items-center gap-4">


                
                <Link to="/" className="absolute grid place-items-center font-black left-4 top-4 md:left-6 md:top-6">
                  VIBES
                </Link>
                
                {/* -------------------- right items ----------------- */}

                  <span className="flex w-full  h-10 gap-4 text-zinc-400 items-center justify-end">
                  





                    <button className="bg-[#fff] border border-gray-200 md:shadow-sm text-gray-400 rounded-md grid place-items-center p-2"><RectangleGoggles strokeWidth='1.3' size={20} aria-hidden="true" /></button>
                    <button className="bg-[#fff] border border-gray-200 md:shadow-sm text-gray-400 rounded-md grid place-items-center p-2"><Gem strokeWidth='1.3' size={20} aria-hidden="true" /></button>
                    <button className="bg-[#fff] border border-gray-200 md:shadow-sm text-gray-400 rounded-md grid place-items-center p-2"><Crown strokeWidth='1.3' size={20} aria-hidden="true" /></button>

 <Link
        to={`${isLoggedIn ? "/profile" : "/login"}`}
        title={ "Profile"}
        aria-current={location.pathname === "/profile" ? "page" : undefined}
        className={`hidden lg:flex  h-10 items-center rounded-sm transition-colors  ${
          location.pathname === "/profile"
            ? "bg-zinc-900 text-gray-400"
            : "text-[#575757]"
        }`}
      >
       { isLoggedIn ? (<button className="bg-[#f8f8fd] text-gray-400 rounded-full grid place-items-center p-2"><User strokeWidth='1.3' size={20} aria-hidden="true" /></button>) : (<button type="button" className="bg-black text-white active:scale-95 transition text-sm flex items-center px-4 py-2 gap-2 rounded-md w-max ">  Login </button>) }

      </Link>


                  </span>

      
    </div>
  )
}

export default AuthNavTop
