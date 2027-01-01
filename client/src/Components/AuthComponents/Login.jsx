import { Link } from "react-router-dom"
import AuthModal from "./AuthModal"
import { useState } from "react"
import { Eye, EyeOff, Fingerprint } from "lucide-react"
import { signIn, signInWithGoogle } from "../../lib/auth";
import { useAuthModal } from "../../lib/AuthModalContext"
import { supabase } from "../../lib/supabase"

const Login = () => {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const { closeAuthModal } = useAuthModal()

const [password, setPassword] = useState("")
const [showPassword, setShowPassword] = useState(false)
const [loading, setLoading] = useState(false)
const [googleLoading, setGoogleLoading] = useState(false)
const [passkeyLoading, setPasskeyLoading] = useState(false)

const handleSubmit = async (event) => {
  event.preventDefault()
  setError("")
  setLoading(true)

  try {
    await signIn(email.trim(), password)
    closeAuthModal()
  } catch (err) {
    setError(err.message)
  } finally {
    setLoading(false)
  }
}

const handleGoogleSignIn = async () => {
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

const handlePasskeySignIn = async () => {
  setError("")
  setPasskeyLoading(true)
  try {
    const { error: passkeyError } = await supabase.auth.signInWithPasskey()
    if (passkeyError) throw passkeyError
    closeAuthModal()
  } catch (err) {
    setError(err.message)
  } finally {
    setPasskeyLoading(false)
  }
}

  return (
<AuthModal title="Welcome Back">
  <main className="flex w-full flex-col items-center pt-2">
            <form onSubmit={handleSubmit} className="w-full max-w-[440px] text-left text-sm text-zinc-700">

              <fieldset>
               <label className="font-medium" htmlFor="email">Email<sup className="text-red-600">*</sup>:</label>
            <input id="email" value={email} onChange={(event) => {
              setEmail(event.target.value)
              if (error) setError("")
            }} className="mb-4 mt-1.5 w-full rounded border border-zinc-300 bg-zinc-100 px-3 py-3 text-zinc-900 placeholder:text-zinc-500 outline-none focus:border-indigo-500" type="email" placeholder="Enter email" required />
            <label className="font-medium" htmlFor="password">Password<sup className="text-red-600">*</sup>:</label>
            <div className="relative mb-4 mt-1.5">
              <input id="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded border border-zinc-300 bg-zinc-100 py-3 pl-3 pr-10 text-zinc-900 placeholder:text-zinc-500 outline-none focus:border-indigo-500" type={showPassword ? "text" : "password"} placeholder="Enter password" required />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-600 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
              >
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
            
            <Link to="/resetpassword" className="text-blue-500 underline">forgot password?</Link>
            {error && <p className="mb-3 text-red-600" role="alert">{error}</p>}
            <div className="flex w-full items-center justify-center">
            <button disabled={loading} aria-busy={loading} type="submit" className="my-3 inline-flex w-full items-center justify-center gap-2 rounded bg-black px-5 py-3 font-medium text-white disabled:cursor-wait disabled:opacity-70">
              {loading && <span aria-hidden="true" className="h-4 w-4 rounded-full border-2 border-current border-r-transparent animate-spin" />}
              {loading ? "Logging in..." : "login"}
            </button>
            </div>
              </fieldset>




        </form>


  


        <button
        onClick={handleGoogleSignIn}
          type="button"
          disabled={googleLoading}
          aria-busy={googleLoading}
          className="mt-5 flex w-full max-w-[420px] items-center justify-center gap-3 rounded-full bg-gray-100 px-4 py-4 font-medium text-gray-500 transition-colors hover:bg-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-wait disabled:opacity-70"
          aria-label="login with Google"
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
          {googleLoading ? "Connecting..." : "login with Google"}
        </button>

        <button
          onClick={handlePasskeySignIn}
          type="button"
          disabled={passkeyLoading}
          aria-busy={passkeyLoading}
          className="mt-5 flex w-full max-w-[420px] items-center justify-center gap-3 rounded-full bg-gray-100 px-4 py-4 font-medium text-gray-500 transition-colors hover:bg-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-wait disabled:opacity-70"
        >
          <Fingerprint className="h-5 w-5" />
          {passkeyLoading ? "Connecting..." : "Sign in with a passkey"}
        </button>

  </main>
  </AuthModal>
  )
}

export default Login
