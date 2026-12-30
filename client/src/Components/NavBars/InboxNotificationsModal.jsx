import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Heart, UserPlus, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

const formatTimestamp = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString()
}

const InboxNotificationsModal = ({ userId, onClose, onActivitySeen }) => {
  const closeButtonRef = useRef(null)
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const previouslyFocused = document.activeElement
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus?.()
    }
  }, [onClose])

  useEffect(() => {
    let cancelled = false

    const loadActivity = async () => {
      setLoading(true)
      setErrorMessage('')

      const { data: posts, error: postsError } = await supabase
        .from('videos')
        .select('id, caption')
        .eq('owner_id', userId)

      if (cancelled) return
      if (postsError) {
        setErrorMessage('Could not load post activity.')
        setLoading(false)
        console.error('Failed to load inbox posts', postsError)
        return
      }

      const postIds = (posts ?? []).map((post) => post.id)
      const likesRequest = postIds.length
        ? supabase.from('likes')
          .select('post_id, user_id, created_at')
          .in('post_id', postIds)
          .neq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(50)
        : Promise.resolve({ data: [], error: null })

      const [likesResult, followsResult] = await Promise.all([
        likesRequest,
        supabase.from('follows')
          .select('follower_id, created_at')
          .eq('following_id', userId)
          .neq('follower_id', userId)
          .order('created_at', { ascending: false })
          .limit(50),
      ])

      if (cancelled) return
      if (likesResult.error || followsResult.error) {
        setErrorMessage('Could not load all inbox activity.')
        console.error('Failed to load inbox activity', likesResult.error || followsResult.error)
      }

      const likes = likesResult.data ?? []
      const follows = followsResult.data ?? []
      const actorIds = [...new Set([
        ...likes.map((like) => like.user_id),
        ...follows.map((follow) => follow.follower_id),
      ])]
      const peopleResult = actorIds.length
        ? await supabase.from('public_profiles')
          .select('id, username, display_name, avatar_url')
          .in('id', actorIds)
        : { data: [], error: null }

      if (cancelled) return
      if (peopleResult.error) {
        setErrorMessage('Some profile details could not be loaded.')
        console.error('Failed to load inbox profile details', peopleResult.error)
      }

      const peopleById = new Map((peopleResult.data ?? []).map((person) => [person.id, person]))
      const postsById = new Map((posts ?? []).map((post) => [post.id, post]))
      const likeActivities = likes.map((like) => ({
        id: `like-${like.post_id}-${like.user_id}-${like.created_at}`,
        type: 'like',
        actorId: like.user_id,
        actor: peopleById.get(like.user_id),
        postId: like.post_id,
        postCaption: postsById.get(like.post_id)?.caption,
        createdAt: like.created_at,
      }))
      const followActivities = follows.map((follow) => ({
        id: `follow-${follow.follower_id}-${follow.created_at}`,
        type: 'follow',
        actorId: follow.follower_id,
        actor: peopleById.get(follow.follower_id),
        createdAt: follow.created_at,
      }))

      setActivities([...likeActivities, ...followActivities]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
      setLoading(false)
      if (!likesResult.error && !followsResult.error) onActivitySeen()
    }

    loadActivity()
    return () => {
      cancelled = true
    }
  }, [userId, onActivitySeen])

  return createPortal(
    <div
      className="fixed inset-0 z-[12000] flex items-start justify-center bg-black/40 p-4 pt-16 sm:pt-20"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="inbox-notifications-title"
        className="flex max-h-[min(80vh,680px)] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
          <div>
            <h2 id="inbox-notifications-title" className="text-lg font-semibold text-zinc-900">
              Inbox
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">Likes and follows on your content</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close inbox"
            className="grid size-9 place-items-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="min-h-32 overflow-y-auto">
          {loading ? (
            <p className="p-8 text-center text-sm text-zinc-500">Loading activity...</p>
          ) : activities.length === 0 ? (
            <p className="p-8 text-center text-sm text-zinc-500">No recent activity.</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {activities.map((activity) => {
                const actorName = activity.actor?.display_name || activity.actor?.username || 'A Vibes member'
                const target = activity.type === 'like'
                  ? `/post/${activity.postId}`
                  : `/profile/user/${activity.actorId}`
                const Icon = activity.type === 'like' ? Heart : UserPlus

                return (
                  <li key={activity.id}>
                    <Link
                      to={target}
                      onClick={onClose}
                      className="flex items-center gap-3 px-5 py-4 transition hover:bg-zinc-50"
                    >
                      <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-zinc-100 text-xs font-semibold text-zinc-600">
                        {activity.actor?.avatar_url ? (
                          <img src={activity.actor.avatar_url} alt="" className="size-full object-cover" />
                        ) : (
                          actorName.slice(0, 1).toUpperCase()
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm text-zinc-800">
                          <strong className="font-semibold">{actorName}</strong>{' '}
                          {activity.type === 'like' ? 'liked your post' : 'started following you'}
                        </span>
                        {activity.type === 'like' && activity.postCaption && (
                          <span className="mt-0.5 block truncate text-xs text-zinc-500">
                            {activity.postCaption}
                          </span>
                        )}
                        <span className="mt-1 block text-[11px] text-zinc-400">
                          {formatTimestamp(activity.createdAt)}
                        </span>
                      </span>
                      <Icon
                        size={18}
                        className={activity.type === 'like' ? 'shrink-0 text-rose-500' : 'shrink-0 text-sky-600'}
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
          {errorMessage && (
            <p role="alert" className="border-t border-amber-100 bg-amber-50 px-5 py-3 text-xs text-amber-800">
              {errorMessage}
            </p>
          )}
        </div>
      </section>
    </div>,
    document.body,
  )
}

export default InboxNotificationsModal
