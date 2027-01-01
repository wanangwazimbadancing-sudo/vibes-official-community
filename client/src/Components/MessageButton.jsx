import { Link } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { useAuthModal } from '../lib/AuthModalContext'

const MessageButton = ({ userId, className = '' }) => {
  const { user } = useAuth()
  const { openAuthModal } = useAuthModal()
  if (!userId || userId === user?.id) return null

  const classes = `inline-block rounded-full bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-black/60 ${className}`

  if (!user) {
    return (
      <button type="button" onClick={() => openAuthModal('login')} className={classes}>
        Message
      </button>
    )
  }

  return (
    <Link to={`/message?to=${encodeURIComponent(userId)}`} className={classes}>
      Message
    </Link>
  )
}

export default MessageButton
