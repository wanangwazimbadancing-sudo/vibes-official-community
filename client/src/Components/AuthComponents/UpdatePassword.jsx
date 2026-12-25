import { useState } from 'react'
import Logo from '../NavBars/Logo'
import { useNavigate, useSearchParams } from 'react-router-dom'
import AuthVideoPanel from './AuthVideoPanel'
import { updatePassword, signOut } from '../../lib/auth'



const UpdatePassword = () => {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
const fromApp = searchParams.get('from') === 'app'
const [done, setDone] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (password !== confirm) {
      setError('Your passwords do not match.')
      return
    }

    setLoading(true)
    try {
      await updatePassword(password)
      if (fromApp) {
  setDone(true)
  await signOut()
} else {
  navigate('/')
}
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "rounded-full border border-zinc-200 px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400"


if (done) {
  return (
    <div className="grid min-h-screen place-items-center bg-white p-6 text-center text-zinc-900">
      <p>Password updated. Go back to the Vibes app and log in.</p>
    </div>
  )
}


  return (
    <div className="relative flex min-h-screen w-full bg-white lg:grid lg:grid-cols-2 lg:gap-6 lg:p-6">
      <main className="flex w-full flex-col items-center justify-center px-4 py-8 lg:px-8">
        <Logo />
        <h2 className="text-2xl font-bold mb-6">Update Password</h2>

        <form onSubmit={handleSubmit} className="flex w-full max-w-md flex-col space-y-4 p-6">
          <div className="flex flex-col space-y-2">
            <label htmlFor="password" className="text-sm text-zinc-700">New password</label>
            <input id="password" type="password" required minLength={6} value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password" className={inputClass} />
          </div>

          <div className="flex flex-col space-y-2">
            <label htmlFor="confirm" className="text-sm text-zinc-700">Confirm password</label>
            <input id="confirm" type="password" required value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Confirm password" className={inputClass} />
          </div>

          {error && <p className="text-sm text-red-500" role="alert">{error}</p>}

          <button type="submit" disabled={loading} className="w-40 self-center py-3 active:scale-95 transition text-sm text-white rounded-full bg-black">
            {loading ? 'Saving...' : 'Reset'}
          </button>
        </form>
      </main>
      <AuthVideoPanel />
    </div>
  )
}

export default UpdatePassword