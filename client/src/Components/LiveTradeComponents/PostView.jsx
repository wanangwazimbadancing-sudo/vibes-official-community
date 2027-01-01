import { useEffect, useRef, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import { usePosts } from '../../lib/usePosts'
import LiveTradeChat from './LiveTradeViewer/LiveTradeChat'
import LiveTradePlayer from './LiveTradeViewer/LiveTradePlayer'
import { useComments } from '../../lib/useComments'
import PageLoader from '../Loaders/PageLoader'

const toProduct = (post) => {
  const p = [].concat(post.products ?? [])[0]
  return p && {
    id: p.id,
    title: p.title,
    price: Number(p.price).toLocaleString(),
    image: p.image_url,
  }
}

const toTrade = (post) => {
  const activeProduct = toProduct(post)
  return {
    id: post.id,
    host: post.owner?.display_name || post.owner?.username || 'Vibes member',
    username: post.owner?.username,
    title: activeProduct?.title || post.caption || 'Untitled post',
    activeProduct,
    avatarUrl: post.owner?.avatar_url,
    video: post.media_type === 'video' ? post.video_url : undefined,
    images: post.media_type === 'image' ? post.image_urls : undefined,
    likes: 0,
    comments: 0,
    shares: 0,
    viewers: 0,
    messages: [],
    isPost: true,
    aiGenerated: post.ai_generated,
    ownerId: post.owner_id,
  }
}

const PostSlide = ({ post, isActive, chatOpen, onToggleChat, onClose, onPrevious, onNext, isProfilePost }) => {
  const { user } = useAuth()
  const { comments, send, remove } = useComments(post.id, isActive)
  const canDelete = (comment) => (
    Boolean(user) && (comment.userId === user.id || post.owner_id === user.id)
  )
  const commentsById = new Map(comments.map((comment) => [
    comment.id,
    { ...comment, canDelete: canDelete(comment), replies: [] },
  ]))
  const messages = []
  commentsById.forEach((comment) => {
    if (comment.parentId && commentsById.has(comment.parentId)) {
      commentsById.get(comment.parentId).replies.push(comment)
    } else {
      messages.push(comment)
    }
  })
  const trade = { ...toTrade(post), comments: comments.length, messages, onSend: send, onDelete: remove }

  return (
    <section data-id={post.id}
      className="flex h-full min-h-full w-full snap-start snap-always items-stretch lg:items-center lg:justify-center lg:px-8 lg:py-4">
      <div className={`relative h-full w-full lg:h-auto ${chatOpen ? 'lg:max-w-[1200px]' : 'lg:max-w-[1040px]'}`}>
        <LiveTradePlayer liveTrade={trade} viewerCount={null} isActive={isActive}
          isChatOpen={chatOpen} onToggleChat={onToggleChat}
          onPrevious={onPrevious} onNext={onNext} isProfilePost={isProfilePost} />
        <LiveTradeChat liveTrade={trade} isChatOpen={chatOpen} onClose={onClose} />
      </div>
    </section>
  )
}

const PostView = () => {
  const { postId } = useParams()
  const location = useLocation()
  const { posts, loading, error } = usePosts()
  const [activeId, setActiveId] = useState(postId)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const feedRef = useRef(null)
  const startId = useRef(postId)

  const goTo = (id, behavior = 'smooth') =>
    feedRef.current?.querySelector(`[data-id="${id}"]`)?.scrollIntoView({ behavior })

  useEffect(() => {
    const feed = feedRef.current
    if (!feed) return
    goTo(startId.current, 'auto')

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        setActiveId(entry.target.dataset.id)
        setIsChatOpen(false)
        window.history.replaceState(window.history.state, '', `/post/${entry.target.dataset.id}`)
      })
    }, { root: feed, threshold: 0.6 })

    feed.querySelectorAll('[data-id]').forEach((slide) => observer.observe(slide))
    return () => observer.disconnect()
  }, [posts])

  if (loading) return <PageLoader />
  if (error) return <p className="p-6 text-red-500">{error}</p>

  return (
    <main className="h-[calc(100vh-72px)] overflow-hidden bg-white text-zinc-900 md:h-screen">
      <div ref={feedRef} className="live-trade-container h-full snap-y snap-mandatory overflow-y-auto overscroll-y-contain">
{posts.map((post, i) => (
  <PostSlide key={post.id} post={post}
    isActive={post.id === activeId}
    chatOpen={post.id === activeId && isChatOpen}
    onToggleChat={() => setIsChatOpen((open) => !open)}
    onClose={() => setIsChatOpen(false)}
    onPrevious={() => goTo(posts[(i - 1 + posts.length) % posts.length].id)}
    onNext={() => goTo(posts[(i + 1) % posts.length].id)}
    isProfilePost={location.state?.fromProfile} />
))}
      </div>
    </main>
  )
}

export default PostView