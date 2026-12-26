import { signInWithGoogle } from "../../lib/auth";
import { Link, useNavigate } from "react-router-dom"
import Logo from "../NavBars/Logo"
import AuthVideoPanel from "./AuthVideoPanel"
import { signUp } from "../../lib/auth"
import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import FailureAlert from "../AlertComponents/FailureAlert";
import SuccessAlert from "../AlertComponents/SuccessAlert";
import ButtonSpinnerLoader from "../Loaders/ButtonSpinnerLoader";

const SignUp = () => {
 const navigate = useNavigate()
const [name, setName] = useState("")
const [email, setEmail] = useState("")
const [password, setPassword] = useState("")
const [showPassword, setShowPassword] = useState(false)
const [error, setError] = useState("")
const [loading, setLoading] = useState(false)
const [googleLoading, setGoogleLoading] = useState(false)
const [message, setMessage] = useState("")

const handleSubmit = async (event) => {
  event.preventDefault()
  setError("")
  setLoading(true)

  try {
    const data = await signUp(name.trim(), email.trim(), password)
    if (data.session) {
  navigate("/")
} else {
  setMessage("We've sent a link to your email. Click it to confirm your account.")
}
  } catch (err) {
    setError(err.message)
  } finally {
    setLoading(false)
  }
}

const handleGoogleSignUp = async () => {
  setError("")
  setGoogleLoading(true)
  try {
    await signInWithGoogle()
  } catch (err) {
    setError(err.message)
  } finally {
    setGoogleLoading(false)
  }
}

  return (
<div className="relative flex min-h-screen w-full bg-white lg:grid lg:grid-cols-2 lg:gap-6 lg:p-6">
  <main className="flex w-full flex-col items-center justify-center px-4 py-8 lg:px-8">

    <Logo />
  <legend className="text-2xl font-bold mb-6">Create Account</legend>


            <form onSubmit={handleSubmit} className="text-zinc-300 max-w-[340px] mx-4 p-6 text-left text-sm">


              <fieldset>
                 {/*---------- name input field ---------------*/}
            <label className="font-medium" htmlFor="username">Name<sup className="text-red-600">*</sup> :</label>
            <input id="username" value={name} onChange={(event) => {
              setName(event.target.value)
              if (error) setError("")
            }} className="w-full border mt-1.5 mb-4 border-zinc-700 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500 outline-none rounded py-2.5 px-3 focus:border-indigo-500" type="text" placeholder="Enter Name" required />
            

            {/* ------------- email input field ---------------- */}
            <label className="font-medium" htmlFor="email">Email<sup className="text-red-600">*</sup> :</label>
            <input id="email" value={email} onChange={(event) => {
              setEmail(event.target.value)
              if (error) setError("")
            }} className="w-full border mt-1.5 mb-4 border-zinc-700 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500 outline-none rounded py-2.5 px-3 focus:border-indigo-500" type="email" placeholder="Enter email" required />
            
            {error && <FailureAlert message={error} />}
            {message && <SuccessAlert message={message} />}

             {/* // password input field */}
            <label className="font-medium" htmlFor="password">Password<sup className="text-red-600">*</sup> :</label>
             <div className="relative mt-1.5 mb-4">
               <input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => {
                 setPassword(event.target.value)
                 if (error) setError("")
               }}
             minLength={6}
              className="w-full border border-zinc-700 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500 outline-none rounded py-2.5 pl-3 pr-10 focus:border-indigo-500" placeholder="Enter password" required />
               <button
                 type="button"
                 onClick={() => setShowPassword((visible) => !visible)}
                 aria-label={showPassword ? "Hide password" : "Show password"}
                 aria-pressed={showPassword}
                 className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400 hover:text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
               >
                 {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
               </button>
             </div>
            <div className="flex items-center justify-between">

            <div className="w-full flex justify-center items-center "> 
            
            <button disabled={loading} aria-busy={loading} type="submit" className="my-3 w-full inline-flex items-center justify-center gap-2 bg-[#000] text-[#fff] dark:bg-[#fff] dark:text-[#000] py-2 px-5 rounded font-medium disabled:cursor-wait disabled:opacity-70">
              {loading && <span aria-hidden="true" className="h-4 w-4 rounded-full border-2 border-current border-r-transparent animate-spin" />}
              {loading ? "Creating account..." : "Register"}
            </button>
            </div>

            
            </div>
              </fieldset>

have an account ?<Link to="/login" className="text-[#000]/60 dark:text-[#c1c1c1]/60 text-blue-500 underline"> login</Link>


        </form>

        <button
          onClick={handleGoogleSignUp}
          type="button"
          disabled={googleLoading}
          aria-busy={googleLoading}
          className="mx-4 flex w-full max-w-[280px] items-center justify-center gap-3 rounded-full bg-gray-100 px-4 py-3 font-medium text-zinc-800 transition-colors hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-wait disabled:opacity-70"
          aria-label="Sign up with Google"
        >
          {googleLoading ? (
            <span aria-hidden="true" className="h-5 w-5 rounded-full border-2 border-current border-r-transparent animate-spin" />
          ) : (
            <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
              <path fill="#4285F4" d="M43.6 24.5c0-1.5-.1-3-.4-4.5H24v8.5h11c-.5 2.7-2 4.9-4.2 6.4v5.3h6.8c4-3.7 6-9.1 6-15.7z" />
              <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.8-5.3c-1.8 1.2-4 2-6.7 2-5.2 0-9.6-3.5-11.2-8.2H5.8v5.5A20 20 0 0 0 24 44z" />
              <path fill="#FBBC05" d="M12.8 27.6a12 12 0 0 1 0-7.2v-5.5H5.8a20 20 0 0 0 0 18.2z" />
              <path fill="#EA4335" d="M24 12.2c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6.1 29.5 4 24 4 16.3 4 9.6 8.4 5.8 14.9l7 5.5c1.6-4.7 6-8.2 11.2-8.2z" />
            </svg>
          )}
          {googleLoading ? (<ButtonSpinnerLoader />) : "Sign up with Google"}
        </button>

        <button
          type="button"
          className="mx-4 my-2 flex w-full max-w-[280px] items-center justify-center gap-3 rounded-full bg-gray-100 px-4 py-3 font-medium text-zinc-800 transition-colors hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
          aria-label="Sign up with facebook"
        >
          <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
            <path fill="#1877F2" d="M24 4C12.95 4 4 12.95 4 24c0 9.93 7.16 18.13 16.5 19.8v-14h-5v-6.8h5v-5c0-5 3-7.8 7.6-7.8 2.2 0 4.5.4 4.5.4v5h-2.6c-2.6 0-3.4 1.6-3.4 3.2v3.8h6l-.8 6.8h-5v14C36.84 42.13 44 33.93 44 24c0-11.05-8.95-20-20-20z" />
          </svg>
          Sign up with facebook
        </button>

  </main>
  <AuthVideoPanel />
        
</div>
  )
}

export default SignUp
