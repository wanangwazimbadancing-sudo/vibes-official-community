import {Plus,  ShoppingBag,User} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

const AuthNavTop = ({ onOpenSearch, isSearchOpen }) => {
  const location = useLocation()

  return (
                  <div className="sticky z-11111 w-full h-[50px] top-0 right-0 bg-black text-zinc-100 border-b border-[#f1f1f1] dark:border-[#333]  p-4 items-center flex justify-between">


                
                {/*------------------ logo ----------------- */}
                <Link to='/auth'  >Home</Link>
                
                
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

                    <ShoppingBag className='hidden lg:flex' strokeWidth='1.3' size={20}/>

 <Link
        to="/auth/profile"
        title={ "Profile"}
        aria-current={location.pathname === "/auth/profile" ? "page" : undefined}
        className={`hidden md:flex h-10 items-center rounded-sm transition-colors  ${
          location.pathname === "/auth/profile"
            ? "bg-zinc-900 text-gray-400"
            : "text-[#575757]"
        }`}
      >
        <User strokeWidth='1.3' size={20} aria-hidden="true" />
      </Link>


                  </span>

      
    </div>
  )
}

export default AuthNavTop
