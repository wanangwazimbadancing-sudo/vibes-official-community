import { useEffect } from 'react'
import Logo from '../NavBars/Logo'
import { signOut } from '../../lib/auth'

const linkFailed = window.location.hash.includes('error=')

const Confirmed = () => {
  useEffect(() => {
    if (!linkFailed) signOut().catch(console.error)
  }, [])

  return (
    <div className="grid min-h-screen place-items-center bg-white p-6 text-center text-zinc-900">
      <Logo />
      <p>
        {linkFailed
          ? 'This link is invalid or has expired. Try logging in to the Vibes app.'
          : 'Email confirmed. Go back to the Vibes app and log in.'}
      </p>
    </div>
  )
}

export default Confirmed