import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { liveTrades } from '../../assets/LiveTradeData'
import LiveTradeChat from './LiveTradeViewer/LiveTradeChat'
import LiveTradePlayer from './LiveTradeViewer/LiveTradePlayer'

const LiveTradeView = () => {
  const { liveId } = useParams()
  const navigate = useNavigate()
  const routeTrade = liveTrades.find((trade) => String(trade.id) === liveId)
  const [activeTradeId, setActiveTradeId] = useState(routeTrade?.id ?? liveTrades[0]?.id)
  const activeTradeIdRef = useRef(activeTradeId)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const [viewerCounts, setViewerCounts] = useState({})
  const feedRef = useRef(null)
  const slidesRef = useRef(new Map())
  const initialTradeIdRef = useRef(routeTrade?.id)
  const activeTrade = liveTrades.find((trade) => trade.id === activeTradeId)

  const scrollToTrade = useCallback((tradeId, behavior = 'smooth') => {
    const feed = feedRef.current
    const slide = slidesRef.current.get(tradeId)
    if (!feed || !slide) return

    const top = slide.getBoundingClientRect().top
      - feed.getBoundingClientRect().top
      + feed.scrollTop
    feed.scrollTo({ top, behavior })
  }, [])

  useEffect(() => {
    const feed = feedRef.current
    if (!feed) return undefined

    const observer = new IntersectionObserver((entries) => {
      let mostVisibleEntry = null
      entries.forEach((entry) => {
        if (
          entry.isIntersecting
          && entry.intersectionRatio >= 0.6
          && (!mostVisibleEntry || entry.intersectionRatio > mostVisibleEntry.intersectionRatio)
        ) {
          mostVisibleEntry = entry
        }
      })

      if (!mostVisibleEntry) return
      const nextActiveId = Number(mostVisibleEntry.target.dataset.tradeId)
      if (nextActiveId === activeTradeIdRef.current) return

      activeTradeIdRef.current = nextActiveId
      setActiveTradeId(nextActiveId)
      setIsChatOpen(false)
      navigate(`/live/${nextActiveId}`, { replace: true })
    }, {
      root: feed,
      threshold: [0.6],
    })

    slidesRef.current.forEach((slide) => observer.observe(slide))
    return () => observer.disconnect()
  }, [navigate])

  useEffect(() => {
    if (initialTradeIdRef.current) scrollToTrade(initialTradeIdRef.current, 'auto')
  }, [scrollToTrade])

  useEffect(() => {
    if (!routeTrade || routeTrade.id === activeTradeIdRef.current) return

    activeTradeIdRef.current = routeTrade.id
    setActiveTradeId(routeTrade.id)
    setIsChatOpen(false)
    scrollToTrade(routeTrade.id)
  }, [routeTrade, scrollToTrade])

  useEffect(() => {
    if (!activeTrade) return undefined

    const intervalId = window.setInterval(() => {
      const change = Math.ceil(Math.random() * 3) * (Math.random() < 0.5 ? -1 : 1)
      setViewerCounts((currentCounts) => ({
        ...currentCounts,
        [activeTrade.id]: Math.max(1, (currentCounts[activeTrade.id] ?? activeTrade.viewers) + change),
      }))
    }, 5000)

    return () => window.clearInterval(intervalId)
  }, [activeTrade])

  if (!routeTrade) {
    return (
      <main className="grid min-h-screen place-items-center bg-white px-4 text-center text-zinc-900">
        <div>
          <h1 className="text-2xl font-semibold">Live trade not found</h1>
          <p className="mt-2 text-sm text-zinc-400">This stream may have ended or the link is incorrect.</p>
          <Link to="/" className="mt-5 inline-flex items-center gap-2 text-sm text-zinc-100 underline underline-offset-4">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to live trades
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="h-screen overflow-hidden bg-white text-zinc-900">
      <div
        ref={feedRef}
        aria-label="Live video feed"
        className="h-full snap-y snap-mandatory overflow-y-auto overscroll-y-contain"
      >
        {liveTrades.map((trade, index) => {
          const isActive = trade.id === activeTradeId
          const slideChatOpen = isActive && isChatOpen
          const previousTrade = liveTrades[(index - 1 + liveTrades.length) % liveTrades.length]
          const nextTrade = liveTrades[(index + 1) % liveTrades.length]

          return (
            <section
              key={trade.id}
              ref={(element) => {
                if (element) slidesRef.current.set(trade.id, element)
                else slidesRef.current.delete(trade.id)
              }}
              data-trade-id={trade.id}
              aria-label={`Video ${index + 1} of ${liveTrades.length}`}
              className={`flex h-full min-h-full w-full snap-start snap-always ${
                slideChatOpen
                  ? 'items-start justify-start px-0 py-0 lg:items-center lg:justify-center lg:px-8 lg:py-4'
                  : 'items-stretch justify-start px-0 py-0 lg:items-center lg:justify-center lg:px-8 lg:py-4'
              }`}
            >
              <div className={`relative w-full ${
                slideChatOpen
                  ? 'h-full max-w-none lg:h-auto lg:max-w-[1200px]'
                  : 'h-full max-w-none lg:h-auto lg:max-w-[1040px]'
              }`}>
                <LiveTradePlayer
                  liveTrade={trade}
                  viewerCount={viewerCounts[trade.id] ?? trade.viewers}
                  isActive={isActive}
                  isMuted={isMuted}
                  onToggleMute={() => setIsMuted((muted) => !muted)}
                  isChatOpen={slideChatOpen}
                  onToggleChat={() => setIsChatOpen((open) => !open)}
                  onPrevious={() => scrollToTrade(previousTrade.id)}
                  onNext={() => scrollToTrade(nextTrade.id)}
                />
                <LiveTradeChat
                  key={trade.id}
                  liveTrade={trade}
                  isChatOpen={slideChatOpen}
                  onClose={() => setIsChatOpen(false)}
                />
              </div>
            </section>
          )
        })}
      </div>
    </main>
  )
}

export default LiveTradeView
