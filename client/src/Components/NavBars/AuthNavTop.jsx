import { Search, ShoppingBag, ShoppingBasket, ShoppingCart, User} from 'lucide-react'
import { Link } from 'react-router-dom'
const AuthNavTop = () => {
  return (
                  <div className="sticky z-11111 w-full h-[50px] top-0 right-0 bg-black text-zinc-100   p-4 items-center flex justify-between">


                <span className="md:flex lg:hidden w-[40vw] max-w-[430px]   h-10 gap-4 text-zinc-400 items-end justify-start">
                  <ShoppingBasket strokeWidth='1.3' size={20}/>
                </span>
                
                
                {/*------------------ logo ----------------- */}
                <Link to='/auth' className='logo' >Home</Link>
                
                
                {/* -------------------- right items ----------------- */}

                  <span className="flex w-[40vw] max-w-[430px]   h-10 gap-4 text-zinc-400 items-center justify-end">
                  



                     <div className=" hidden lg:flex bg-zinc-800/60 items-center text-sm  h-9  px-2  rounded-sm">
            
                     <input className="p-2  w-[300px] h-full outline-none  bg-transparent" type="text" placeholder="Search" />
            
                     <Search size={18} strokeWidth={1.5} className='text-zinc-600' />
            
                     </div>


                     <Search strokeWidth='1.3' size={20}  className='flex lg:hidden text-zinc-200'/>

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
