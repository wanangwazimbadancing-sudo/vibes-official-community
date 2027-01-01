import { useEffect, useId, useRef, useState } from 'react'
import { MoreHorizontal, MoreVertical } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/AuthContext'
import { useAuthModal } from '../../lib/AuthModalContext'

const REPORT_REASONS = ['Spam', 'Scam or fake product', 'Nudity', 'Violence', 'Hate or harassment', 'Other']

const CardCreatorActions = ({
  creatorName,
  isFollowing,
  isSubscribed,
  onToggleFollow,
  onSubscribe,
  menuPlacement = 'bottom',
  overlay = false,
  hideSubscribe = false,
  postId,
  onRequireLogin,
}) => {
  const { user } = useAuth()
  const { openAuthModal } = useAuthModal()
  const [isSubscribeModalOpen, setIsSubscribeModalOpen] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isReportModalOpen, setIsReportModalOpen] = useState(false)
  const headingId = useId()
  const menuId = useId()
  const menuRef = useRef(null)
  const requireLogin = () => {
    if (onRequireLogin) onRequireLogin()
    else openAuthModal('login')
  }

  useEffect(() => {
    if (!isMenuOpen) return undefined

    const handlePointerDown = (event) => {
      if (!menuRef.current?.contains(event.target)) setIsMenuOpen(false)
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen])

  const report = async (reason) => {
    if (!user) {
      requireLogin()
      return
    }
    const { error } = await supabase.from('reports')
      .insert({ post_id: postId, reporter_id: user.id, reason })
    setIsReportModalOpen(false)
    if (error?.code === '23505') alert('You already reported this post.')
    else alert(error ? error.message : 'Thanks, your report was sent.')
  }

  return (
    <>
      <div ref={menuRef} className={`relative shrink-0 ${overlay ? 'self-center' : 'self-end'}`}>
        <button
          type="button"
          aria-label={`More options for ${creatorName}`}
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          aria-controls={menuId}
          onClick={() => setIsMenuOpen((open) => !open)}
          className={`rounded-full p-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
            overlay
              ? 'text-white focus-visible:outline-white'
              : 'text-black hover:bg-zinc-200 focus-visible:outline-black'
          }`}
        >
          {overlay
            ? <MoreHorizontal size={20} aria-hidden="true" />
            : <MoreVertical size={20} aria-hidden="true" />}
        </button>
        {isMenuOpen && (
          <div
            id={menuId}
            role="menu"
            className={`absolute right-0 z-30 min-w-40 overflow-hidden rounded-lg border border-zinc-100 bg-white py-1 text-sm text-zinc-100 shadow-xl ${
              menuPlacement === 'top' ? 'bottom-full mb-1' : 'top-full mt-1'
            }`}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                if (!user) requireLogin()
                else onToggleFollow()
                setIsMenuOpen(false)
              }}
              className="block w-full px-4 py-2 text-left hover:bg-zinc-100"
            >
              {isFollowing ? 'Unfollow' : 'Follow'}
            </button>
            {!hideSubscribe && (
              <button
                type="button"
                role="menuitem"
                disabled={isSubscribed}
                onClick={() => {
                  setIsMenuOpen(false)
                  if (!user) requireLogin()
                  else setIsSubscribeModalOpen(true)
                }}
                className="block w-full px-4 py-2 text-left hover:bg-zinc-100 disabled:cursor-default disabled:text-zinc-500 disabled:hover:bg-transparent"
              >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              disabled={!postId}
              onClick={() => {
                setIsMenuOpen(false)
                if (!user) requireLogin()
                else setIsReportModalOpen(true)
              }}
              title={postId ? 'Report this post.' : 'Reporting is not available yet.'}
              className="block w-full px-4 py-2 text-left text-red-400/60 disabled:cursor-not-allowed disabled:text-red-400/60"
            >
              {postId ? 'Report' : 'Report (coming soon)'}
            </button>
          </div>
        )}
      </div>

      {isSubscribeModalOpen && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/75 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={headingId}
            className="w-full max-w-sm rounded-xl border border-zinc-700 bg-zinc-950 p-5 text-zinc-100 shadow-2xl"
          >
            <h2 id={headingId} className="text-lg font-semibold">
              Subscribe to {creatorName}
            </h2>
            <p className="mt-2 text-sm text-zinc-300">
              Subscribe K2500 to support the content creator.
            </p>
            <p className="mt-2 text-xs text-zinc-500">Demo only. No payment will be charged.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsSubscribeModalOpen(false)}
                className="rounded-md px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onSubscribe()
                  setIsSubscribeModalOpen(false)
                }}
                className="rounded-md bg-green-800 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
              >
                Confirm subscription
              </button>
            </div>
          </section>
        </div>
      )}

      {isReportModalOpen && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/70 p-4">
          <div className="w-full max-w-xs rounded-2xl bg-white p-4 text-zinc-900">
            <h2 className="mb-3 font-semibold">Why are you reporting this?</h2>
            {REPORT_REASONS.map((reason) => (
              <button key={reason} type="button" onClick={() => report(reason)}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100">
                {reason}
              </button>
            ))}
            <button type="button" onClick={() => setIsReportModalOpen(false)}
              className="mt-2 w-full py-2 text-sm text-zinc-500">
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default CardCreatorActions
