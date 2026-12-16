import { useEffect, useRef, useState } from 'react'
import { Eye, Maximize, MessageCircle, Minimize, PanelLeft, Pause, Play, Share, User, Volume2, VolumeX } from 'lucide-react'

const formatMediaTime = (time) => {
  if (!Number.isFinite(time) || time < 0) return '0:00'

  const minutes = Math.floor(time / 60)
  const seconds = Math.floor(time % 60).toString().padStart(2, '0')
  return `${minutes}:${seconds}`
}

const LiveTradePlayer = ({
  liveTrade,
  viewerCount,
  isFullscreen,
  fullscreenError,
  onToggleFullscreen,
  isChatOpen,
  onToggleChat,
}) => {
  const [playbackError, setPlaybackError] = useState('')
  const [shareStatus, setShareStatus] = useState('')
  const [isFollowing, setIsFollowing] = useState(false)
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [isSubscribeModalOpen, setIsSubscribeModalOpen] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const [isVideoPlaying, setIsVideoPlaying] = useState(true)
  const [currentTime, setCurrentTime] = useState(0)
  const [videoDuration, setVideoDuration] = useState(0)
  const videoSectionRef = useRef(null)
  const liveVideoRef = useRef(null)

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
    const videoSection = videoSectionRef.current
    if (!videoSection) return undefined

    const handleSpacebar = (event) => {
      if (event.code !== 'Space' || event.target !== videoSection) return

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
  }, [])

  const shareLiveTrade = async () => {
    setShareStatus('')

    try {
      if (navigator.share) {
        await navigator.share({
          title: `${liveTrade.host}'s live trade`,
          text: `Watch ${liveTrade.host}'s live trade`,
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
    if (!video) return

    setPlaybackError('')
    if (video.paused) {
      try {
        await video.play()
      } catch {
        setPlaybackError('Video playback could not be started.')
      }
    } else {
      video.pause()
    }
  }

  return (
    <div className="w-full">
      <section
        ref={videoSectionRef}
        aria-label="Live video preview"
        tabIndex={0}
        className={`relative overflow-hidden bg-zinc-900 outline-none ${
          isFullscreen
            ? isChatOpen
              ? 'absolute inset-0 h-full min-h-0 w-full max-h-none aspect-auto lg:right-[366px] lg:w-auto'
              : 'absolute inset-0 h-full min-h-0 w-full max-h-none aspect-auto'
            : 'aspect-[9/16] max-h-[calc(100dvh-120px)] w-full lg:aspect-video lg:max-h-[min(70vh,760px)] lg:rounded-xl'
        }`}
      >
      <video
        ref={liveVideoRef}
        src={liveTrade.video}
        aria-hidden="true"
        autoPlay
        loop
        muted={isMuted}
        playsInline
        onPlay={() => setIsVideoPlaying(true)}
        onPause={() => setIsVideoPlaying(false)}
        onLoadedMetadata={(event) => {
          const duration = event.currentTarget.duration
          setVideoDuration(Number.isFinite(duration) ? duration : 0)
        }}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        className="absolute inset-0 size-full object-contain"
      />

      {!isVideoPlaying && (
        <button
          type="button"
          onClick={toggleVideoPlayback}
          aria-label="Play video"
          className="absolute left-1/2 top-1/2 z-20 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center text-white drop-shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <Play size={72} fill="currentColor" stroke="none" aria-hidden="true" />
        </button>
      )}

      {(fullscreenError || playbackError) && (
        <p role="alert" className="absolute right-4 top-16 z-20 rounded-lg bg-black/75 px-3 py-2 text-xs text-white">
          {fullscreenError || playbackError}
        </p>
      )}
      {shareStatus && (
        <p
          role={shareStatus.startsWith('Could not') ? 'alert' : 'status'}
          className="absolute left-4 top-16 z-20 rounded-lg bg-black/75 px-3 py-2 text-xs text-white"
        >
          {shareStatus}
        </p>
      )}
      <span aria-label="Live now" className="absolute left-4 top-4 z-30 inline-flex shrink-0 items-center gap-1.5 bg-red-600/30 px-2 py-1 text-[10px] font-semibold tracking-wide text-white">
        LIVE
      </span>
      {isFullscreen && (
        <button
          type="button"
          onClick={onToggleChat}
          aria-label={isChatOpen ? 'Hide comments' : 'Show comments'}
          aria-expanded={isChatOpen}
          aria-controls="live-chat-panel"
          title={isChatOpen ? 'Hide comments' : 'Show comments'}
          className="absolute right-4 top-4 z-30 grid size-10 place-items-center rounded-lg bg-black/60 text-white hover:bg-black/80"
        >
          <PanelLeft size={22} aria-hidden="true" />
        </button>
      )}

      <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 to-transparent px-4 pb-4 pt-8 sm:px-5">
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
          className="mb-2 h-1 w-full cursor-pointer accent-green-800 disabled:cursor-not-allowed"
        />
        <div className="flex items-center justify-between text-white">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={toggleVideoPlayback}
              aria-label={isVideoPlaying ? 'Pause video' : 'Play video'}
              title={isVideoPlaying ? 'Pause video' : 'Play video'}
              className="grid size-8 place-items-center"
            >
              {isVideoPlaying
                ? <Pause size={20} fill="#ffffff" stroke="none" aria-hidden="true" />
                : <Play size={20} fill="#ffffff" stroke="none" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => setIsMuted((muted) => !muted)}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              aria-pressed={!isMuted}
              title={isMuted ? 'Unmute video' : 'Mute video'}
              className="grid size-8 shrink-0 place-items-center"
            >
              {isMuted
                ? <VolumeX size={20} aria-hidden="true" />
                : <Volume2 size={20} aria-hidden="true" />}
            </button>
            <span className="text-sm tabular-nums" aria-label="Playback time">
              {formatMediaTime(currentTime)} <span className="text-white/60">/ {formatMediaTime(videoDuration)}</span>
            </span>

          </div>
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen video' : 'Enter fullscreen video'}
            title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="grid size-8 shrink-0 place-items-center"
          >
            {isFullscreen
              ? <Minimize size={20} aria-hidden="true" />
              : <Maximize size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
      </section>
      {!isFullscreen && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 p-3 sm:p-4" style={{ background: "radial-gradient(#ffffff, #ecfdf5)" }}>
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-full bg-[#222] text-[#fff]">
              <User strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold text-zinc-900">{liveTrade.host}</p>
              <span className="inline-flex items-center gap-1.5 py-1 text-xs text-zinc-400">
                <Eye size={14} aria-hidden="true" />
                {viewerCount.toLocaleString()} watching
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleChat}
              aria-label={isChatOpen ? 'Hide comments' : 'Show comments'}
              aria-expanded={isChatOpen}
              aria-controls="live-chat-panel"
              className="inline-flex items-center gap-2 rounded-lg bg-transparent px-3 py-2 text-sm text-zinc-800 hover:bg-zinc-100"
            >
              <MessageCircle size={18} aria-hidden="true" />
              Comments
            </button>
            <button
              type="button"
              onClick={shareLiveTrade}
              aria-label="Share live trade"
              title="Share live trade"
              className="inline-flex items-center gap-2 rounded-lg bg-transparent px-3 py-2 text-sm text-zinc-800 hover:bg-zinc-100"
            >
              <Share size={18} aria-hidden="true" />
              Share
            </button>
            <button
              type="button"
              aria-pressed={isFollowing}
              onClick={() => setIsFollowing((following) => !following)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                isFollowing
                  ? 'bg-zinc-700 text-zinc-900 hover:bg-zinc-600'
                  : 'bg-white text-zinc-950 hover:bg-zinc-200'
              }`}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
            <button
              type="button"
              aria-pressed={isSubscribed}
              aria-label={isSubscribed ? 'Subscribed' : 'Subscribe for K2500'}
              onClick={() => setIsSubscribeModalOpen(true)}
              disabled={isSubscribed}
              className="rounded-full bg-green-800 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-green-700 disabled:cursor-default disabled:opacity-70"
            >
              {isSubscribed ? 'Subscribed' : 'Subscribe'}
            </button>
          </div>
        </div>
      )}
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

export default LiveTradePlayer
