import {Plus, Search} from 'lucide-react'
import { Link } from 'react-router-dom'
const AuthNavTop = () => {
  return (
                  <div className="sticky z-11111 w-full h-[50px] top-0 right-0 bg-black text-zinc-100   p-4 items-center flex justify-between">

                
                
                {/*------------------ logo ----------------- */}
                <Link to='/auth' className='logo' >OnTrib</Link>
                
                
                {/* -------------------- right items ----------------- */}

                  <span className="flex w-[40vw] max-w-[600px]   h-10 gap-4 text-zinc-400 items-center justify-center">
                  



                     <div className=" hidden lg:flex bg-zinc-800 items-center text-sm  h-9  px-2  rounded-sm">
            
                     <input className="p-2  w-[300px] h-full outline-none  bg-transparent" type="text" placeholder="Search" />
            
                     <Search size={18} strokeWidth={1.5} className='text-zinc-600' />
            
                     </div>


                     <Search size={20} strokeWidth={1}  className='flex lg:hidden text-zinc-200'/>

                     <button className=' w-23 h-8.5 flex justify-evenly items-center bg-zinc-800 rounded-sm px-2 text-zinc-500  transition-all duration-300'>
                      <p className='text-md'>create</p>
                      <Plus size={20} strokeWidth={1.2}/>
                     </button>


                  </span>

      
    </div>
  )
}

export default AuthNavTop
