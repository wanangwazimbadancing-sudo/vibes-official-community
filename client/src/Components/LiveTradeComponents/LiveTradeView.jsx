import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { liveTrades } from '../../assets/LiveTradeData'
import LiveTradeChat from './LiveTradeViewer/LiveTradeChat'
import LiveTradePlayer from './LiveTradeViewer/LiveTradePlayer'
import RelatedLiveTrades from './LiveTradeViewer/RelatedLiveTrades'

const LiveTradeView = () => {
  const { liveId } = useParams()
  const liveTrade = liveTrades.find((trade) => String(trade.id) === liveId)
  const relatedLiveTrades = liveTrade
    ? liveTrades
      .filter((trade) => trade.id !== liveTrade.id)
      .slice(0, 6)
    : []
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState('')
  const [viewerCounts, setViewerCounts] = useState({})
  const viewerCount = liveTrade
    ? viewerCounts[liveTrade.id] ?? liveTrade.viewers
    : 0
  const videoFrameRef = useRef(null)

  useEffect(() => {
    const syncFullscreenState = () => {
      const fullscreen = document.fullscreenElement === videoFrameRef.current
      setIsFullscreen(fullscreen)
    }

    document.addEventListener('fullscreenchange', syncFullscreenState)
    return () => document.removeEventListener('fullscreenchange', syncFullscreenState)
  }, [])

  useEffect(() => {
    if (!liveTrade) return undefined

    const intervalId = window.setInterval(() => {
      const change = Math.ceil(Math.random() * 3) * (Math.random() < 0.5 ? -1 : 1)
      setViewerCounts((currentCounts) => ({
        ...currentCounts,
        [liveTrade.id]: Math.max(1, (currentCounts[liveTrade.id] ?? liveTrade.viewers) + change),
      }))
    }, 5000)

    return () => window.clearInterval(intervalId)
  }, [liveTrade])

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
          <LiveTradePlayer
            liveTrade={liveTrade}
            viewerCount={viewerCount}
            isFullscreen={isFullscreen}
            fullscreenError={fullscreenError}
            onToggleFullscreen={toggleFullscreen}
            isChatOpen={isChatOpen}
            onToggleChat={() => setIsChatOpen((open) => !open)}
          />
          <LiveTradeChat
            liveTrade={liveTrade}
            isFullscreen={isFullscreen}
            isChatOpen={isChatOpen}
            onClose={() => setIsChatOpen(false)}
          />
        </div>

        <RelatedLiveTrades trades={relatedLiveTrades} />
      </div>
    </main>
  )
}

export default LiveTradeView
