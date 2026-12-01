import {Plus, Search, User} from 'lucide-react'
import { Link } from 'react-router-dom'
const AuthNavTop = () => {
  return (
                  <div className="sticky z-11111 w-full h-[50px] top-0 right-0 bg-black text-zinc-100   p-4 items-center flex justify-between">


                <span className="md:flex lg:hidden w-[40vw] max-w-[430px]   h-10 gap-4 text-zinc-400 items-center justify-start">
                  <Plus className='text-10'/>
                </span>
                
                
                {/*------------------ logo ----------------- */}
                <Link to='/auth' className='logo' >OnTrib</Link>
                
                
                {/* -------------------- right items ----------------- */}

                  <span className="flex w-[40vw] max-w-[430px]   h-10 gap-4 text-zinc-400 items-center justify-end">
                  



                     <div className=" hidden lg:flex bg-zinc-800 items-center text-sm  h-9  px-2  rounded-sm">
            
                     <input className="p-2  w-[300px] h-full outline-none  bg-transparent" type="text" placeholder="Search" />
            
                     <Search size={18} strokeWidth={1.5} className='text-zinc-600' />
            
                     </div>


                     <Search size={20} strokeWidth={1}  className='flex lg:hidden text-zinc-200'/>

                     <button className='hidden  w-8 h-8 lg:flex justify-evenly items-center bg-zinc-800 rounded-full px-2   transition-all duration-300'>
                      <Plus size={20} strokeWidth={1.2}/>
                     </button>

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
        <User size={21} strokeWidth={1.8} aria-hidden="true" />
      </Link>


                  </span>

      
    </div>
  )
}

export default AuthNavTop
