import { usePosts } from '../../lib/usePosts'
import { Link } from 'react-router-dom'
import CardGridSkeleton from '../Loaders/CardGridSkeleton'
import { Bot } from 'lucide-react'
import { useState } from 'react'
import { useFollow } from '../../lib/useFollow'
import CardCreatorActions from './CardCreatorActions'

const PostCard = ({ post }) => {
  const [isSubscribed, setIsSubscribed] = useState(false)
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
    <video src={post.video_url} muted playsInline preload="metadata"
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
      </div>
      <div className="mt-3 flex min-w-0 items-center gap-3">
        {post.owner?.avatar_url ? (
          <img src={post.owner.avatar_url} alt="" className="size-9 rounded-full object-cover" />
        ) : (
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-zinc-200 text-sm font-semibold">
            {name[0].toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold">{post.caption || post.category}</h3>
          <p className="truncate text-sm text-zinc-500">{name}</p>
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

const TrendingVideos = () => {
  const { posts, loading, error } = usePosts()

  return (
    <section id="TrendingVideos" className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6"
      aria-labelledby="trending-videos-heading">
      <h2 id="trending-videos-heading" className="mb-5 text-xl font-semibold text-zinc-900">
        Latest posts
      </h2>
      {error && <p className="text-sm text-red-500">{error}</p>}
      {!loading && !error && posts.length === 0 && (
        <p className="text-sm text-zinc-500">No posts yet.</p>
      )}
      {loading ? (
        <CardGridSkeleton
          label="latest posts"
          aspectClassName="aspect-[3/4]"
          showCreator
          className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
        />
      ) : !error && (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {posts.map((post) => <PostCard key={post.id} post={post} />)}
        </div>
      )}
    </section>
  )
}

export default TrendingVideos