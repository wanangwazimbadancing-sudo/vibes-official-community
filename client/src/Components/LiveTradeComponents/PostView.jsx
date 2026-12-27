import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { usePosts } from '../../lib/usePosts'
import PageLoader from '../Loaders/PageLoader'

const PostView = () => {
  const { postId } = useParams()
  const { posts, loading, error } = usePosts()
  const feedRef = useRef(null)

  useEffect(() => {
    const feed = feedRef.current
    if (!feed) return

    // jump to the post that was clicked
    feed.querySelector(`[data-id="${postId}"]`)?.scrollIntoView()

    // play only the video on screen
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        const video = target.querySelector('video')
        if (isIntersecting) video?.play().catch(() => {})
        else video?.pause()
      })
    }, { root: feed, threshold: 0.6 })

    feed.querySelectorAll('[data-id]').forEach((slide) => observer.observe(slide))
    return () => observer.disconnect()
  }, [posts, postId])

  if (loading) return <PageLoader />
  if (error) return <p className="p-6 text-red-500">{error}</p>

  return (
    <main className="relative h-screen bg-white text-zinc-900">
      <Link to="/" aria-label="Back" className="absolute left-4 top-4 z-10 rounded-full bg-zinc-100 p-2">
        <ArrowLeft size={20} />
      </Link>
      <div ref={feedRef} className="h-full snap-y snap-mandatory overflow-y-auto">
        {posts.map((post) => (
          <section key={post.id} data-id={post.id}
            className="flex h-full snap-start snap-always flex-col items-center justify-center gap-3 p-4">
            {post.media_type === 'image' ? (
              <div className="flex h-[75vh] w-full max-w-md snap-x snap-mandatory overflow-x-auto rounded-2xl bg-black">
                {post.image_urls.map((url) => (
                  <img key={url} src={url} alt="" className="h-full w-full shrink-0 snap-center object-contain" />
                ))}
              </div>
            ) : (
              <video src={post.video_url} controls loop muted playsInline
                className="h-[75vh] w-full max-w-md rounded-2xl bg-black" />
            )}
            <div className="w-full max-w-md">
              <p className="font-semibold">
                {post.owner?.display_name || post.owner?.username}
              </p>
              <p className="text-sm text-zinc-600">{post.caption}</p>
            </div>
          </section>
        ))}
      </div>
    </main>
  )
}

export default PostView