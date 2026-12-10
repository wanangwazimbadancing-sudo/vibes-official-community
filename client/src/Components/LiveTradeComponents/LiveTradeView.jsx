import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Eye, Heart, Maximize, MessageCircle, Minimize, Pause, Play,SendHorizonal, Smile, Volume2, VolumeX, X } from 'lucide-react'
import { liveTrades,initialMessages} from '../../assets/LiveTradeData'


const LiveTradeView = () => {
  const { liveId } = useParams()
  const liveTrade = liveTrades.find((trade) => String(trade.id) === liveId)
  const relatedLiveTrades = liveTrade
    ? liveTrades
      .filter((trade) => trade.id !== liveTrade.id)
      .slice(0, 6)
    : []
  const [messages, setMessages] = useState(initialMessages)
  const [messageText, setMessageText] = useState('')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState('')
  const [playbackError, setPlaybackError] = useState('')
  const [isMuted, setIsMuted] = useState(true)
  const [isVideoPlaying, setIsVideoPlaying] = useState(true)
  const [isPlaybackControlVisible, setIsPlaybackControlVisible] = useState(true)
  const videoFrameRef = useRef(null)
  const liveVideoRef = useRef(null)
  const chatMessagesRef = useRef(null)
  const playbackControlTimeoutRef = useRef(null)

  useEffect(() => {
    const syncFullscreenState = () => {
      setIsFullscreen(document.fullscreenElement === videoFrameRef.current)
    }

    document.addEventListener('fullscreenchange', syncFullscreenState)
    return () => document.removeEventListener('fullscreenchange', syncFullscreenState)
  }, [])

  useEffect(() => {
    const chatMessages = chatMessagesRef.current
    if (chatMessages) {
      chatMessages.scrollTo({
        top: chatMessages.scrollHeight,
        behavior: 'smooth',
      })
    }
  }, [messages])

  useEffect(() => () => {
    if (playbackControlTimeoutRef.current) {
      clearTimeout(playbackControlTimeoutRef.current)
    }
  }, [])

  const revealPlaybackControl = () => {
    setIsPlaybackControlVisible(true)
    clearTimeout(playbackControlTimeoutRef.current)
    playbackControlTimeoutRef.current = setTimeout(() => {
      setIsPlaybackControlVisible(false)
      playbackControlTimeoutRef.current = null
    }, 5000)
  }

  const toggleFullscreen = async () => {
    setFullscreenError('')

    try {
      if (document.fullscreenElement === videoFrameRef.current) {
        await document.exitFullscreen()
      } else {
        await videoFrameRef.current?.requestFullscreen()
      }
    } catch {
      setFullscreenError('Fullscreen is unavailable in this browser.')
    }
  }

  const toggleVideoPlayback = async () => {
    const video = liveVideoRef.current
    if (!video) return

    revealPlaybackControl()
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

  const sendMessage = (event) => {
    event.preventDefault()
    const text = messageText.trim()

    if (!text) return

    setMessages((currentMessages) => [
      ...currentMessages,
      { id: Date.now(), author: 'You', text, color: 'bg-lime-500' },
    ])
    setMessageText('')
  }

  if (!liveTrade) {
    return (
      <main className="grid min-h-screen place-items-center bg-zinc-950 px-4 text-center text-zinc-100">
        <div>
          <h1 className="text-2xl font-semibold">Live trade not found</h1>
          <p className="mt-2 text-sm text-zinc-400">This stream may have ended or the link is incorrect.</p>
          <Link to="/auth" className="mt-5 inline-flex items-center gap-2 text-sm text-zinc-100 underline underline-offset-4">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to live trades
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-zinc-950 p-4 text-zinc-100">
      <div className="mx-auto max-w-[1600px]">
        <div
          ref={videoFrameRef}
          className={isFullscreen
            ? 'fixed inset-0 z-50 grid h-screen w-screen grid-cols-1 grid-rows-1 gap-0 overflow-hidden bg-black p-0'
            : 'relative grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start'}
        >
        <section
          aria-label="Live video preview"
          onPointerMove={revealPlaybackControl}
          onPointerDown={revealPlaybackControl}
          className={`relative overflow-hidden bg-zinc-900 ${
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
            className="absolute inset-0 size-full object-cover"
          />

          <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-full bg-[#f1f1f1] text-[#000]">
                <span className="text-sm font-bold">{liveTrade.host.slice(0, 1)}</span>
              </div>
              <div>
                <p className="font-semibold text-white">{liveTrade.host}</p>
                <p className="text-xs text-white/75">{liveTrade.viewers.toLocaleString()} watching</p>
              </div>
            </div>
            <div className="flex items-center">
              <span className="rounded-full bg-[#f00] px-3 py-1 text-xs font-semibold tracking-wide text-white">
                LIVE
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleVideoPlayback}
            aria-label={isVideoPlaying ? 'Pause video' : 'Play video'}
            title={isVideoPlaying ? 'Pause video' : 'Play video'}
            aria-hidden={!isPlaybackControlVisible}
            tabIndex={isPlaybackControlVisible ? 0 : -1}
            className={`absolute left-1/2 top-1/2 z-20 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/45 text-white transition-opacity duration-300 ${
              isPlaybackControlVisible ? 'visible opacity-100' : 'invisible pointer-events-none opacity-0'
            }`}
          >
            {isVideoPlaying
              ? <Pause size={24} fill="#ffffffbc" stroke='none' aria-hidden="true" />
              : <Play size={24} fill="#ffffffbc" stroke='none' aria-hidden="true" />}
          </button>

          <div className="absolute right-3 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-3 sm:right-4">
            <button
              type="button"
              onClick={() => setIsMuted((muted) => !muted)}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              aria-pressed={!isMuted}
              title={isMuted ? 'Unmute video' : 'Mute video'}
              className="grid size-11 place-items-center "
            >
              {isMuted
                ? <VolumeX size={24} fill="#fff" stroke='#fff' className="shadow-lg" aria-hidden="true" />
                : <Volume2 size={24} fill="#fff" stroke='#fff' className="shadow-lg" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => setIsChatOpen((open) => !open)}
              aria-label={isChatOpen ? 'Hide live chat' : 'Show live chat'}
              aria-expanded={isChatOpen}
              aria-controls="live-chat-panel"
              className="grid size-11 place-items-center  text-white  "
            >
              <MessageCircle fill="#fff" className="shadow-lg" size={24} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen video' : 'Enter fullscreen video'}
              title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              className="grid size-11 place-items-center text-white  "
            >
              {isFullscreen
                ? <Minimize className="shadow-lg" size={24} strokeWidth="2" aria-hidden="true" />
                : <Maximize className="shadow-lg" size={24} strokeWidth='2' aria-hidden="true" />}
            </button>
          </div>

          {/* ---------------- error handling fullscreen ---------------- */}
          {(fullscreenError || playbackError) && (
            <p role="alert" className="absolute right-4 top-16 z-20 rounded-lg bg-black/75 px-3 py-2 text-xs text-white">
              {fullscreenError || playbackError}
            </p>
          )}

        </section>

              {/* ------------------- comment section ---------- */}

        <section
            id="live-chat-panel"
            aria-labelledby="live-chat-heading"
            className={`min-h-0 flex-col overflow-hidden bg-[#fff] dark:bg-[#000]  ${
              isFullscreen
                ? isChatOpen
                  ? 'absolute inset-x-3 bottom-3 z-30 flex h-[min(60vh,420px)] rounded-xl sm:inset-y-0 sm:left-auto sm:right-4 sm:h-auto sm:w-[350px]'
                  : 'hidden'
                : isChatOpen
                  ? 'absolute inset-x-3 bottom-3 z-30 flex h-[min(60vh,420px)] rounded-xl lg:static lg:inset-auto lg:z-auto lg:h-[min(70vh,760px)]'
                  : 'hidden lg:flex lg:h-[min(70vh,760px)] lg:rounded-xl'
            }`}
          >


            <header className="flex items-center justify-between px-4 py-4">
              <div>
                <h2 id="live-chat-heading" className="flex items-center gap-2 font-semibold">
                  <MessageCircle size={18} aria-hidden="true" />
                  Live chat
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-zinc-400">
                  {liveTrade.viewers.toLocaleString()} comments
                </span>
                <button
                  type="button"
                  onClick={() => setIsChatOpen(false)}
                  aria-label="Close live chat"
                  className="grid size-8 place-items-center  text-zinc-300"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </header>

            <div ref={chatMessagesRef} aria-live="polite" className="flex-1 space-y-4 overflow-y-auto p-4">
              {messages.map((message) => (
                <article key={message.id} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold text-white ${message.color}`}
                  >
                    {message.author.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-zinc-300">{message.author}</p>
                    <p className="mt-1 break-words text-sm leading-5 text-zinc-100">{message.text}</p>
                  </div>
                </article>
              ))}
            </div>

            <form onSubmit={sendMessage} className=" p-3">
              <div className="flex items-center gap-2 rounded-md bg-zinc-800  px-3 py-2 focus-within:border-zinc-500">
                <Smile />
                <input
                  type="text"
                  value={messageText}
                  onChange={(event) => setMessageText(event.target.value)}
                  aria-label="Send a chat message"
                  placeholder="Say something..."
                  className="min-w-0 flex-1 bg-transparent py-1 text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
                />
                <button
                  type="submit"
                  disabled={!messageText.trim()}
                  aria-label="Send message"
                  className="grid size-9 shrink-0 place-items-center"
                >
                 {messageText ? (<SendHorizonal  aria-hidden="true" />):(<Heart />)}
                </button>

              </div>

            <button aria-label="purchase item" className="grid w-full max-w-[335px] rounded-md bg-[#000] text-[#fff] my-3 p-2" > Purchase Item </button>
            </form>
        </section>

        </div>

        <section aria-labelledby="related-live-trades-heading" className="mt-8 border-t border-zinc-800 pt-6">
          <div className="mb-4">
            <h2 id="related-live-trades-heading" className="text-lg font-semibold">
              Related live trades
            </h2>
            <p className="mt-1 text-sm text-zinc-400">More live streams to watch.</p>
          </div>

          <div className="live-trade-container flex gap-4 overflow-x-auto pb-3">
            {relatedLiveTrades.map((trade) => (
              <Link
                key={trade.id}
                to={`/auth/live/${trade.id}`}
                aria-label={`Watch ${trade.host}'s live trade`}
                onMouseEnter={(event) => event.currentTarget.querySelector('video')?.play()}
                onMouseLeave={(event) => {
                  const video = event.currentTarget.querySelector('video')
                  video?.pause()
                  if (video) video.currentTime = 0
                }}
                className="group relative h-56 w-40 shrink-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 transition hover:border-lime-400/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400 sm:h-64 sm:w-48"
              >
                <video
                  src={trade.video}
                  aria-hidden="true"
                  muted
                  loop
                  playsInline
                  className="absolute inset-0 size-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/20" aria-hidden="true" />

                <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                  <p className="truncate text-sm font-semibold">{trade.host}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-white/75">
                    <Eye size={14} aria-hidden="true" />
                    {trade.viewers.toLocaleString()} watching
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

export default LiveTradeView
