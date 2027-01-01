import { usePosts } from '../../lib/usePosts'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import CardGridSkeleton from '../Loaders/CardGridSkeleton'
import { Bot, Flame, Heart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useFollow } from '../../lib/useFollow'
import CardCreatorActions from './CardCreatorActions'
import VideoThumbnail from '../VideoThumbnail'
import { supabase } from '../../lib/supabase'

const DAY_MS = 24 * 60 * 60 * 1000
const LIKE_PAGE_SIZE = 1000

const PostCard = ({ post, likeCount }) => {
  const [isSubscribed, setIsSubscribed] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const follow = useFollow(post.owner_id, true)
  const name = post.owner?.display_name || post.owner?.username || 'Vibes member'

  return (
    <article className="min-w-0 text-zinc-900">
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-zinc-100">
<Link to={`/post/${post.id}`} aria-label={`Open ${post.caption || 'post'}`} className="block h-full">
  {post.media_type === 'image' ? (
    <img src={post.video_url} alt={post.caption || 'Photo'} loading="lazy"
      className="h-full w-full object-cover" />
  ) : (
    <VideoThumbnail src={post.video_url} poster={post.cover_url}
      className="h-full w-full bg-black object-cover" />
  )}
</Link>
        {post.image_urls?.length > 1 && (
          <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white">
            {post.image_urls.length} photos
          </span>
        )}
        {post.ai_generated && (
          <span className="absolute left-2 top-2 flex shadow items-center gap-1 rounded-full bg-yellow-500/70 px-2 py-0.5 text-xs text-black">
           <p> AI </p> <Bot size={12} strokeWidth={2.5} aria-hidden="true" />
          </span>
        )}
        {typeof likeCount === 'number' && (
          <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-xs text-white">
            <Heart size={12} fill="currentColor" aria-hidden="true" />
            {likeCount}
          </span>
        )}
      </div>
      <div className="mt-3 flex min-w-0 items-center gap-3">
        {post.owner_id ? (
          <button
            type="button"
            onClick={() =>
              navigate(`/profile/user/${encodeURIComponent(post.owner_id)}`, {
                state: { backgroundLocation: location },
              })
            }
            aria-label={`View ${name}'s profile`}
            aria-haspopup="dialog"
            className="shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
          >
            {post.owner?.avatar_url ? (
              <img src={post.owner.avatar_url} alt="" className="size-9 rounded-full object-cover" />
            ) : (
              <span className="grid size-9 place-items-center rounded-full bg-zinc-200 text-sm font-semibold">
                {name[0].toUpperCase()}
              </span>
            )}
          </button>
        ) : post.owner?.avatar_url ? (
          <img src={post.owner.avatar_url} alt="" className="size-9 rounded-full object-cover" />
        ) : (
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-zinc-200 text-sm font-semibold">
            {name[0].toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold">{post.caption || post.category}</h3>
          {post.owner_id ? (
            <Link
              to={`/profile/user/${encodeURIComponent(post.owner_id)}`}
              aria-label={`View ${name}'s profile`}
              className="block truncate text-sm text-zinc-500 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-900"
            >
              {name}
            </Link>
          ) : (
            <p className="truncate text-sm text-zinc-500">{name}</p>
          )}
        </div>
        {!follow.isOwn && (
          <CardCreatorActions
            creatorName={name}
            isFollowing={follow.following}
            isSubscribed={isSubscribed}
            onToggleFollow={follow.toggle}
            onSubscribe={() => setIsSubscribed(true)}
          />
        )}
      </div>
    </article>
  )
}

const PostCategories = () => {
  const { posts: categoryPosts, loading, error } = usePosts()
  const {
    posts: recentPosts,
    loading: trendingLoading,
    error: trendingFetchError,
  } = usePosts({ recentWithinMs: DAY_MS, limit: null })
  const [trendingResult, setTrendingResult] = useState({ posts: [], error: '', ready: false })

  useEffect(() => {
    if (trendingLoading || trendingFetchError) return undefined

    let cancelled = false
    const loadTrendingPosts = async () => {
      const postIds = recentPosts.map((post) => post.id)
      const counts = {}

      if (!postIds.length) {
        await Promise.resolve()
        if (!cancelled) setTrendingResult({ posts: [], error: '', ready: true })
        return
      }

      let offset = 0
      while (true) {
        const { data, error: likesError } = await supabase
          .from('likes')
          .select('post_id')
          .in('post_id', postIds)
          .range(offset, offset + LIKE_PAGE_SIZE - 1)
        if (likesError) throw likesError

        data.forEach(({ post_id: postId }) => {
          counts[postId] = (counts[postId] ?? 0) + 1
        })
        if (data.length < LIKE_PAGE_SIZE) break
        offset += LIKE_PAGE_SIZE
      }

      const trendingPosts = recentPosts
        .map((post) => ({ ...post, likeCount: counts[post.id] ?? 0 }))
        .filter((post) => post.likeCount > 0)
        .sort((a, b) => b.likeCount - a.likeCount
          || new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

      if (!cancelled) setTrendingResult({ posts: trendingPosts, error: '', ready: true })
    }

    loadTrendingPosts().catch((likesError) => {
      console.error('Failed to load trending post likes', likesError)
      if (!cancelled) {
        setTrendingResult({
          posts: [],
          error: 'Unable to load trending posts.',
          ready: true,
        })
      }
    })

    return () => {
      cancelled = true
    }
  }, [recentPosts, trendingLoading, trendingFetchError])

  const postsByCategory = categoryPosts.reduce((groups, post) => {
    const category = post.category?.trim() || 'Other'
    if (!groups[category]) groups[category] = []
    groups[category].push(post)
    return groups
  }, {})

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6">
      <section id="TrendingPosts" className="py-6" aria-labelledby="trending-posts-heading">
        <h2 id="trending-posts-heading" className="mb-5 flex items-center gap-2 text-xl font-semibold text-zinc-900">
          Trending
          <Flame size={20} fill='#a4a4a4' stroke='#a4a4a4' aria-hidden="true" />
        </h2>
        {trendingFetchError && <p className="text-sm text-red-500">{trendingFetchError}</p>}
        {trendingLoading ? (
          <CardGridSkeleton
            label="trending posts"
            aspectClassName="aspect-[3/4]"
            showCreator
            className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
          />
        ) : !trendingFetchError && !trendingResult.ready ? (
          <p className="text-sm text-zinc-500" role="status">Loading trending posts…</p>
        ) : !trendingFetchError && trendingResult.error ? (
          <p className="text-sm text-red-500" role="alert">{trendingResult.error}</p>
        ) : !trendingFetchError && trendingResult.posts.length === 0 ? (
          <p className="text-sm text-zinc-500">No recent posts yet.</p>
        ) : !trendingFetchError && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {trendingResult.posts.map((post) => (
              <PostCard key={post.id} post={post} likeCount={post.likeCount} />
            ))}
          </div>
        )}
      </section>

      <section id="PostCategories" className="py-6" aria-labelledby="post-categories-heading">
        <h2 id="post-categories-heading" className="mb-5 text-xl font-semibold text-zinc-900">
          Posts by category
        </h2>
        {error && <p className="text-sm text-red-500">{error}</p>}
        {!loading && !error && categoryPosts.length === 0 && (
          <p className="text-sm text-zinc-500">No posts yet.</p>
        )}
        {loading ? (
          <CardGridSkeleton
            label="posts by category"
            aspectClassName="aspect-[3/4]"
            showCreator
            className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
          />
        ) : !error && (
          <div className="space-y-10">
            {Object.entries(postsByCategory).map(([category, categoryPosts]) => (
              <section key={category} aria-label={`${category} posts`}>
                <h3 className="mb-4 text-lg font-semibold text-zinc-900">{category}</h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                  {categoryPosts.map((post) => <PostCard key={post.id} post={post} />)}
                </div>
              </section>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default PostCategories