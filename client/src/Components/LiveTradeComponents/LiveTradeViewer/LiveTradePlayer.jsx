import { useEffect, useRef, useState } from 'react'
import { Eye, Maximize, MessageCircle, Minimize, Pause, Play, Share, Volume2, VolumeX } from 'lucide-react'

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
  const [isMuted, setIsMuted] = useState(true)
  const [isVideoPlaying, setIsVideoPlaying] = useState(true)
  const [currentTime, setCurrentTime] = useState(0)
  const [videoDuration, setVideoDuration] = useState(0)
  const videoSectionRef = useRef(null)
  const liveVideoRef = useRef(null)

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
    <section
      ref={videoSectionRef}
      aria-label="Live video preview"
      tabIndex={0}
      className={`relative overflow-hidden bg-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400 ${
        isFullscreen
          ? 'absolute inset-0 h-full min-h-0 w-full max-h-none aspect-auto'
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

      <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-full bg-[#f1f1f1] text-[#000]">
            <span className="text-sm font-bold">{liveTrade.host.slice(0, 1)}</span>
          </div>
          <p className="font-semibold text-white">{liveTrade.host}</p>
        </div>
        <div className="flex items-center gap-2">
          <span aria-label="Live now" className="inline-flex items-center gap-2 rounded-full bg-[#f00] px-3 py-1 text-xs font-semibold tracking-wide text-white">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-white" />
            </span>
            LIVE
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1 text-xs text-white">
            <Eye size={14} aria-hidden="true" />
            {viewerCount.toLocaleString()} watching
          </span>
        </div>
      </div>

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

      <div className="absolute right-3 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-3 sm:right-4">
        <button
          type="button"
          onClick={onToggleChat}
          aria-label={isChatOpen ? 'Hide live chat' : 'Show live chat'}
          aria-expanded={isChatOpen}
          aria-controls="live-chat-panel"
          className="grid size-11 place-items-center text-white"
        >
          <MessageCircle fill="#fff" className="shadow-lg" size={24} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={shareLiveTrade}
          aria-label="Share live trade"
          title="Share live trade"
          className="grid size-11 place-items-center text-white"
        >
          <Share size={24} className="shadow-lg" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen video' : 'Enter fullscreen video'}
          title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          className="grid size-11 place-items-center text-white"
        >
          {isFullscreen
            ? <Minimize className="shadow-lg" size={24} strokeWidth="2" aria-hidden="true" />
            : <Maximize className="shadow-lg" size={24} strokeWidth="2" aria-hidden="true" />}
        </button>
      </div>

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

      <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 to-transparent px-4 pb-4 pt-8 sm:px-5">
        <div className="mb-2 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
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
            <span className="text-sm tabular-nums" aria-label="Playback time">
              {formatMediaTime(currentTime)} <span className="text-white/60">/ {formatMediaTime(videoDuration)}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsMuted((muted) => !muted)}
            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
            aria-pressed={!isMuted}
            title={isMuted ? 'Unmute video' : 'Mute video'}
            className="grid size-8 place-items-center"
          >
            {isMuted
              ? <VolumeX size={20} aria-hidden="true" />
              : <Volume2 size={20} aria-hidden="true" />}
          </button>
        </div>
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
          className="h-1 w-full cursor-pointer accent-[#acca00] disabled:cursor-not-allowed"
        />
      </div>
    </section>
  )
}

export default LiveTradePlayer
