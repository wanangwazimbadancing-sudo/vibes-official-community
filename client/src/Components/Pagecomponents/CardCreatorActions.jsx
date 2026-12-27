import { useEffect, useId, useRef, useState } from 'react'
import { MoreVertical } from 'lucide-react'

const CardCreatorActions = ({
  creatorName,
  isFollowing,
  isSubscribed,
  onToggleFollow,
  onSubscribe,
}) => {
  const [isSubscribeModalOpen, setIsSubscribeModalOpen] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const headingId = useId()
  const menuId = useId()
  const menuRef = useRef(null)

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

  return (
    <>
      <div ref={menuRef} className="relative shrink-0 self-end">
        <button
          type="button"
          aria-label={`More options for ${creatorName}`}
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          aria-controls={menuId}
          onClick={() => setIsMenuOpen((open) => !open)}
          className="rounded-full p-2 text-black transition-colors hover:bg-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          <MoreVertical size={20} aria-hidden="true" />
        </button>
        {isMenuOpen && (
          <div
            id={menuId}
            role="menu"
            className="absolute right-0 top-full z-30 mt-1 min-w-40 overflow-hidden rounded-lg border border-zinc-700 bg-zinc-900 py-1 text-sm text-zinc-100 shadow-xl"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onToggleFollow()
                setIsMenuOpen(false)
              }}
              className="block w-full px-4 py-2 text-left hover:bg-zinc-800"
            >
              {isFollowing ? 'Unfollow' : 'Follow'}
            </button>
            <button
              type="button"
              role="menuitem"
              disabled={isSubscribed}
              onClick={() => {
                setIsMenuOpen(false)
                setIsSubscribeModalOpen(true)
              }}
              className="block w-full px-4 py-2 text-left hover:bg-zinc-800 disabled:cursor-default disabled:text-zinc-500 disabled:hover:bg-transparent"
            >
              {isSubscribed ? 'Subscribed' : 'Subscribe'}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => setIsMenuOpen(false)}
              className="block w-full px-4 py-2 text-left text-red-400 hover:bg-zinc-800"
            >
              Report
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
    </>
  )
}

export default CardCreatorActions
