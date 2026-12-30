import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bot, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Eye, Gift, Heart, MessageCircle, Play, Share, Volume2, VolumeX } from 'lucide-react'
import { useLike } from '../../../lib/useLike'
import { useShare } from '../../../lib/useShare'
import { useFollow } from '../../../lib/useFollow'
import CardCreatorActions from '../../Pagecomponents/CardCreatorActions'
import DeletePostButton from './DeletePostButton'
import { useAuth } from '../../../lib/AuthContext'
const formatMediaTime = (time) => {
  if (!Number.isFinite(time) || time < 0) return '0:00'

  const minutes = Math.floor(time / 60)
  const seconds = Math.floor(time % 60).toString().padStart(2, '0')
  return `${minutes}:${seconds}`
}

const LiveTradePlayer = ({
  liveTrade,
  viewerCount,
  isActive,
  isChatOpen,
  onToggleChat,
  onPrevious,
  onNext,
  isProfilePost = false,
}) => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [playbackError, setPlaybackError] = useState('')
  const [shareStatus, setShareStatus] = useState('')
  const [isFollowing, setIsFollowing] = useState(false)
  const [isLiked, setIsLiked] = useState(false)
  const postLike = useLike(liveTrade.id, Boolean(liveTrade.isPost && isActive))
  const postShare = useShare(liveTrade.id, Boolean(liveTrade.isPost && isActive))
  const follow = useFollow(liveTrade.ownerId, Boolean(liveTrade.isPost && isActive))
  const following = liveTrade.isPost ? follow.following : isFollowing
  const hideFollow = liveTrade.isPost && follow.isOwn
  const toggleFollow = () => {
    if (!user) return requireLogin()
    if (liveTrade.isPost) return follow.toggle()
    setIsFollowing((v) => !v)
  }
  const liked = liveTrade.isPost ? postLike.liked : isLiked
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [isSubscribeModalOpen, setIsSubscribeModalOpen] = useState(false)
  const [isVideoPlaying, setIsVideoPlaying] = useState(isActive)
  const [isVideoMuted, setIsVideoMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [videoDuration, setVideoDuration] = useState(0)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const videoSectionRef = useRef(null)
  const liveVideoRef = useRef(null)
  const imageCarouselRef = useRef(null)
  const likeCount = liveTrade.isPost ? postLike.count : 1_000_000 + (isLiked ? 1 : 0)
  const commentCount = liveTrade.comments ?? liveTrade.viewers
  const shareCount = liveTrade.isPost ? postShare.count : liveTrade.shares ?? 2_000
  const requireLogin = () => navigate('/login')

  const formatCount = (count) => {
    if (count >= 1_000_000) return `${Math.floor(count / 1_000_000)}M`
    if (count >= 1_000) return `${(count / 1_000).toFixed(1)}k`
    return String(count)
  }

  const scrollToImage = (index) => {
    const carousel = imageCarouselRef.current
    if (carousel) {
      carousel.scrollTo({ left: index * carousel.clientWidth, behavior: 'smooth' })
    }
  }

  const renderEngagementRail = (overlay = false) => (
    <div className={`flex flex-col items-center ${overlay ? 'gap-4' : 'gap-5'}`}>
      <button
        type="button"
        onClick={() => user ? setIsSubscribeModalOpen(true) : requireLogin()}
        aria-label={isSubscribed ? 'Subscribed' : 'Send a gift to the creator'}
        disabled={isSubscribed}
        className={`grid size-10 place-items-center rounded-full shadow-sm transition ${
          isSubscribed
            ? 'cursor-default bg-black text-white'
            : 'bg-black text-white hover:bg-zinc-700'
        }`}
      >
        <Gift size={overlay ? 22 : 25} fill="currentColor" stroke='#000' aria-hidden="true" />
      </button>
<EngagementButton
  Icon={Heart}
  count={formatCount(likeCount)}
  label={liked ? 'Unlike video' : 'Like video'}
  onClick={liveTrade.isPost
    ? () => user ? postLike.toggle() : requireLogin()
    : () => setIsLiked((v) => !v)}
  pressed={liked}
  overlay={overlay}
  activeColor={overlay ? 'text-white' : 'text-black'}
      />
      <EngagementButton
        Icon={MessageCircle}
        count={formatCount(commentCount)}
        label={isChatOpen ? 'Hide comments' : 'Show comments'}
        onClick={() => user ? onToggleChat() : requireLogin()}
        pressed={isChatOpen}
        overlay={overlay}
        activeColor="text-black"
      />
      <EngagementButton
        Icon={Share}
        count={formatCount(shareCount)}
        label="Share live trade"
        onClick={shareLiveTrade}
        overlay={overlay}
      />
      {overlay && liveTrade.isPost && !hideFollow && (
        <CardCreatorActions
          creatorName={liveTrade.host}
          isFollowing={following}
          isSubscribed={isSubscribed}
          onToggleFollow={toggleFollow}
          onSubscribe={() => setIsSubscribed(true)}
          onRequireLogin={requireLogin}
          menuPlacement="top"
          overlay
          postId={liveTrade.id}
        />
      )}
    </div>
  )

  useEffect(() => {
    if (!isSubscribeModalOpen) return undefined

    const previousBodyOverflow = document.body.style.overflow
    const previousRootOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousBodyOverflow
      document.documentElement.style.overflow = previousRootOverflow
    }
  }, [isSubscribeModalOpen])

  useEffect(() => {
    const video = liveVideoRef.current
    if (!video) return

    if (!isActive) {
      video.pause()
      return
    }

    video.muted = false
    video.play().catch(() => {
      video.muted = true
      video.play().catch(() => setPlaybackError('Video playback could not be started.'))
    })
  }, [isActive, liveTrade.video])

  useEffect(() => {
    const videoSection = videoSectionRef.current
    if (!videoSection) return undefined

    const handleSpacebar = (event) => {
      if (!isActive || event.code !== 'Space' || event.target !== videoSection) return

      event.preventDefault()
      const video = liveVideoRef.current
      if (!video) return

      setPlaybackError('')
      if (video.paused) {
        video.play().catch(() => setPlaybackError('Video playback could not be started.'))
      } else {
        video.pause()
      }
    }

    videoSection.addEventListener('keydown', handleSpacebar)
    return () => videoSection.removeEventListener('keydown', handleSpacebar)
  }, [isActive])

const shareLiveTrade = async () => {
  setShareStatus('')
  if (liveTrade.isPost) postShare.record()

    try {
      if (navigator.share) {
        await navigator.share({
          title: `${liveTrade.host}'s live trade`,
          text: `Watch ${liveTrade.host}'`,
          url: window.location.href,
        })
      } else {
        await navigator.clipboard.writeText(window.location.href)
        setShareStatus('Live trade link copied.')
        
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        setShareStatus('Could not share this live trade.')
      }
    }
  }

  const toggleVideoPlayback = async () => {
    const video = liveVideoRef.current
    if (!video || !isActive) return

    setPlaybackError('')
    if (video.paused) {
      try {
        await video.play()
      } catch {
        setPlaybackError('Video playback could not be started.')
        if (video.muted && !video.paused) {
  video.muted = false
  return
}
      }
    } else {
      video.pause()
    }
  }

  const toggleVideoMute = () => {
    const video = liveVideoRef.current
    if (!video) return

    video.muted = !video.muted
  }

  return (
    <div className="h-full w-full lg:flex lg:h-auto lg:items-center lg:justify-center lg:gap-8">
      <div className={`fixed left-20 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-8 ${isActive ? 'lg:flex' : ''}`}>
        <button
          type="button"
          onClick={onPrevious}
          aria-label="Previous video"
          className="grid size-10 place-items-center rounded-full text-zinc-900 hover:bg-zinc-100"
        >
          <ChevronUp size={22} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label="Next video"
          className="grid size-10 place-items-center rounded-full text-zinc-900 hover:bg-zinc-100"
        >
          <ChevronDown size={22} aria-hidden="true" />
        </button>
      </div>
      <div className="relative mx-auto h-full w-full max-w-none lg:mx-0 lg:h-auto lg:max-w-[348px]">
      <section
        ref={videoSectionRef}
        aria-label="Live video preview"
        tabIndex={0}
        className={`relative ${
          isChatOpen
            ? 'h-[23dvh] min-h-[120px] w-full rounded-none lg:aspect-[9/16] lg:h-auto lg:max-h-[min(78dvh,620px)] lg:min-h-0 lg:rounded-2xl'
            : 'h-full w-full rounded-none lg:aspect-[9/16] lg:h-auto lg:max-h-[min(78dvh,620px)] lg:rounded-2xl'
        } touch-pan-y overflow-hidden bg-zinc-900 outline-none`}
      >


{liveTrade.images?.length ? (
  <>
  <div
    ref={imageCarouselRef}
    onScroll={(event) => {
      const carousel = event.currentTarget
      if (carousel.clientWidth) {
        setActiveImageIndex(Math.round(carousel.scrollLeft / carousel.clientWidth))
      }
    }}
    className="live-trade-container absolute inset-0 z-20 flex snap-x snap-mandatory overflow-x-auto bg-black"
  >
    {liveTrade.images.map((url) => (
      <img key={url} src={url} alt="" className="size-full shrink-0 snap-center object-contain" />
    ))}
  </div>
  {liveTrade.images.length > 1 && (
    <>
    <button
      type="button"
      aria-label="Previous photo"
      disabled={activeImageIndex === 0}
      onClick={() => scrollToImage(activeImageIndex - 1)}
      className="absolute left-3 top-1/2 z-30 hidden size-7 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-zinc-900 shadow transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 lg:grid"
    >
      <ChevronLeft size={20} aria-hidden="true" />
    </button>
    <button
      type="button"
      aria-label="Next photo"
      disabled={activeImageIndex === liveTrade.images.length - 1}
      onClick={() => scrollToImage(activeImageIndex + 1)}
      className="absolute right-3 top-1/2 z-30 hidden size-7 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-zinc-900 shadow transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 lg:grid"
    >
      <ChevronRight size={20} aria-hidden="true" />
    </button>
    <div
      role="group"
      aria-label="Image carousel pagination"
      className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2"
    >
      {liveTrade.images.map((_, index) => (
        <button
          key={index}
          type="button"
          aria-label={`Show image ${index + 1}`}
          aria-current={activeImageIndex === index ? 'true' : undefined}
          onClick={() => scrollToImage(index)}
          className={`size-2 rounded-full transition-colors ${
            activeImageIndex === index ? 'bg-white' : 'bg-white/50'
          }`}
        />
      ))}
    </div>
    </>
  )}
  </>
) : (
<video
  ref={liveVideoRef}
  src={liveTrade.video}
  aria-hidden="true"
  loop
  playsInline
  preload={isActive ? 'auto' : 'none'}
        onPlay={() => setIsVideoPlaying(true)}
        onPause={() => setIsVideoPlaying(false)}
        onVolumeChange={(event) => setIsVideoMuted(event.currentTarget.muted)}
        onLoadedMetadata={(event) => {
          const duration = event.currentTarget.duration
          setVideoDuration(Number.isFinite(duration) ? duration : 0)
        }}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        className="absolute inset-0 size-full object-cover"
      />
      )}

      {isActive && !liveTrade.images?.length && (
        <button
          type="button"
          onClick={toggleVideoPlayback}
          aria-label={isVideoPlaying ? 'Pause live video' : 'Play live video'}
          aria-pressed={isVideoPlaying}
          className="absolute inset-0 z-10 cursor-pointer bg-transparent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
        />
      )}

      {viewerCount != null && (
      <span className="pointer-events-none absolute left-1/2 top-4 z-30 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/50 px-3 py-1.5 text-xs font-medium text-white">
        <Eye size={14} aria-hidden="true" />
        {viewerCount.toLocaleString()} watching
      </span>)}

      {isActive && !liveTrade.images?.length && !isVideoPlaying && (
        <button
          type="button"
          onClick={toggleVideoPlayback}
          aria-label="Play video"
          className="absolute left-1/2 top-1/2 z-20 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center text-white drop-shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <Play size={72} fill="currentColor" stroke="none" aria-hidden="true" />
        </button>
      )}

      {liveTrade.isPost && liveTrade.activeProduct && (
        <Link
          to={`/store/${liveTrade.activeProduct.id}`}
          className="absolute left-3 top-4 z-30 flex max-w-[75%] items-center gap-2 rounded-xl bg-white/90 p-2 text-zinc-900 shadow"
        >
          <img src={liveTrade.activeProduct.image} alt="" className="size-10 rounded-lg object-cover" />
          <span className="min-w-0 text-xs font-semibold">
            <span className="block truncate">{liveTrade.activeProduct.title}</span>
            <span>K {liveTrade.activeProduct.price} · Shop</span>
          </span>
        </Link>
      )}

      {liveTrade.isPost && follow.isOwn && (
        !isProfilePost && <DeletePostButton postId={liveTrade.id} />
      )}
      {playbackError && (
        <p role="alert" className="pointer-events-none absolute right-4 top-16 z-20 rounded-lg bg-black/75 px-3 py-2 text-xs text-white">
          {playbackError}
        </p>
      )}
      {shareStatus && (
        <p
          role={shareStatus.startsWith('Could not') ? 'alert' : 'status'}
          className="pointer-events-none absolute left-4 top-16 z-20 rounded-lg bg-black/75 px-3 py-2 text-xs text-white"
        >
          {shareStatus}
        </p>
      )}
      <div className={`${isChatOpen ? 'hidden' : 'absolute bottom-[10%] right-3 z-30 flex'} lg:hidden`}>
        {renderEngagementRail(true)}
      </div>
      <div className={`${isChatOpen ? 'hidden' : 'pointer-events-none absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/80 via-black/25 to-transparent px-4 pb-2 pt-20 text-white'} lg:hidden`}>
            <div className="flex items-end gap-3 pr-14">
              <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-white/20 text-sm font-semibold text-white">
                {liveTrade.avatarUrl ? (
                  <img src={liveTrade.avatarUrl} alt="" className="size-full rounded-full object-cover overflow-hidden" />
                ) : (
                  liveTrade.host.split(' ').map((part) => part[0]).join('')
                )}
              </span>
              <div className="min-w-0">
                <h2 className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-white">
                  <span className="truncate">{liveTrade.isPost ? liveTrade.title : liveTrade.host}</span>
                  {liveTrade.aiGenerated && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-yellow-500/80 px-1.5 py-0.5 text-[10px] font-medium text-black">
                      AI <Bot size={11} strokeWidth={2.5} aria-hidden="true" />
                    </span>
                  )}
                </h2>
                <p className="mt-0.5 truncate text-xs text-white/80">
                  @{liveTrade.username || liveTrade.host.replace(/\s+/g, '')}
                </p>
              </div>
              {!liveTrade.isPost && (
                <button
                  type="button"
                  aria-pressed={following}
                  onClick={toggleFollow}
                  hidden={hideFollow}
                  className={`pointer-events-auto ml-auto shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                    following ? 'bg-white/80 text-zinc-700' : 'bg-white text-zinc-900'
                  }`}
                >
                  {following ? 'Following' : 'Follow'}
                </button>
              )}
            </div>
      </div>

      {!liveTrade.images?.length && (
        <button
          type="button"
          onClick={toggleVideoMute}
          aria-label={isVideoMuted ? 'Unmute video' : 'Mute video'}
          aria-pressed={!isVideoMuted}
          className="absolute bottom-7 left-4 z-40 hidden size-8 place-items-center rounded-full bg-white/30 text-white transition hover:bg-white/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:grid"
        >
          {isVideoMuted
            ? <VolumeX size={18} aria-hidden="true" />
            : <Volume2 size={18} aria-hidden="true" />}
        </button>
      )}

      {!liveTrade.images?.length && (
        <span
          aria-label={`Video time ${formatMediaTime(currentTime)} of ${formatMediaTime(videoDuration)}`}
          className="absolute bottom-7 right-4 z-30 hidden rounded bg-[#f1f1f1]/40 px-1.5 py-0.5 text-[10px] font-black tabular-nums text-white lg:block"
        >
          {formatMediaTime(currentTime)} / {formatMediaTime(videoDuration)}
        </span>
      )}

      <input
        type="range"
        min="0"
        max={videoDuration || 0}
        step="0.1"
        value={Math.min(currentTime, videoDuration || 0)}
        aria-label="Video timeline"
        aria-valuetext={`${formatMediaTime(currentTime)} of ${formatMediaTime(videoDuration)}`}
        disabled={!videoDuration}
        onChange={(event) => {
          const time = event.currentTarget.valueAsNumber
          setCurrentTime(time)
          if (liveVideoRef.current) liveVideoRef.current.currentTime = time
        }}
        style={{
          '--timeline-progress': `${videoDuration ? Math.min((currentTime / videoDuration) * 100, 100) : 0}%`,
        }}
        className={`live-video-timeline absolute inset-x-4 bottom-3 z-30 hidden h-1.5 w-[calc(100%-2rem)] cursor-pointer disabled:cursor-not-allowed lg:block ${liveTrade.images?.length ? '!hidden' : ''}`}
      />
      </section>
      </div>
      <aside className="hidden w-[340px] shrink-0 flex-col items-start gap-28 lg:flex">
        <div className="ml-2 flex w-20 justify-center">
          {renderEngagementRail()}
        </div>
        <div className="flex w-full min-w-0 items-center gap-3">
          <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-zinc-200 text-sm font-semibold text-zinc-700">
            {liveTrade.avatarUrl ? (
              <img src={liveTrade.avatarUrl} alt="" className="size-full rounded-full object-cover overflow-hidden" />
            ) : (
              liveTrade.host.split(' ').map((part) => part[0]).join('')
            )}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-zinc-900">
              <span className="truncate">{liveTrade.isPost ? liveTrade.title : liveTrade.host}</span>
              {liveTrade.aiGenerated && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-yellow-500/80 px-1.5 py-0.5 text-[10px] font-medium text-black">
                  AI <Bot size={11} strokeWidth={2.5} aria-hidden="true" />
                </span>
              )}
            </h2>
            <p className="mt-0.5 truncate text-xs text-zinc-500">
              @{liveTrade.username || liveTrade.host.replace(/\s+/g, '')}
            </p>
          </div>
          {liveTrade.isPost ? (
            !hideFollow && (
              <CardCreatorActions
                creatorName={liveTrade.host}
                isFollowing={following}
                isSubscribed={isSubscribed}
                onToggleFollow={toggleFollow}
                onSubscribe={() => setIsSubscribed(true)}
                onRequireLogin={requireLogin}
                menuPlacement="top"
                postId={liveTrade.id}
              />
            )
          ) : (
            <button
              type="button"
              aria-pressed={following}
              onClick={toggleFollow}
              hidden={hideFollow}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                following
                  ? 'bg-zinc-200 text-zinc-600'
                  : 'bg-black text-white hover:bg-black/80'
              }`}
            >
              {following ? 'Following' : 'Follow'}
            </button>
          )}
        </div>
      </aside>
      {isSubscribeModalOpen && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/75 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="subscribe-dialog-heading"
            className="w-full max-w-sm rounded-xl border border-zinc-700 bg-zinc-950 p-5 text-zinc-100 shadow-2xl"
          >
            <h2 id="subscribe-dialog-heading" className="text-lg font-semibold">
              Subscribe
            </h2>
            <p className="mt-2 text-sm text-zinc-300">
              Subscribe K2500 to support the content creator.
            </p>
            <p className="mt-2 text-xs text-zinc-500">
              Demo only. No payment will be charged.
            </p>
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
                  setIsSubscribed(true)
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
    </div>
  )
}

const EngagementButton = ({
  Icon,
  count,
  label,
  onClick,
  pressed,
  overlay = false,
  activeColor = 'text-white',
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={`${label}${count ? `, ${count}` : ''}`}
    aria-pressed={pressed}
    aria-controls={label.toLowerCase().includes('comment') || label.toLowerCase().includes('hide') ? 'live-chat-panel' : undefined}
    className={`flex flex-col items-center gap-1 transition ${
      pressed
        ? activeColor
        : overlay
          ? 'text-white drop-shadow-md'
          : 'text-zinc-900'
    }`}
  >
    <Icon
      size={overlay ? 29 : 30}
      fill={pressed ? 'currentColor' : 'none'}
      strokeWidth={2.4}
      aria-hidden="true"
    />
    <span className="text-xs font-medium leading-none">{count}</span>
  </button>
)

export default LiveTradePlayer
