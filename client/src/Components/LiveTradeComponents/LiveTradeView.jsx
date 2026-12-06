import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Eye, Maximize, MessageCircle, Minus, Minimize, Package, Plus, Send, X } from 'lucide-react'
import { productItems } from '../../assets/ProductDummyData'
import { liveTrades } from '../../assets/LiveTradeData'

const initialMessages = [
  { id: 1, author: 'lexfinds', text: 'Love this! 😍', color: 'bg-violet-500' },
  { id: 2, author: 'mikecollects', text: 'Is it oversized?', color: 'bg-rose-500' },
  { id: 3, author: 'sarahh.lee', text: 'Those details are beautiful!', color: 'bg-amber-500' },
]

const LiveTradeView = () => {
  const { liveId } = useParams()
  const liveTrade = liveTrades.find((trade) => String(trade.id) === liveId)
  const liveProducts = liveTrade
    ? productItems.filter((product) => liveTrade.productIds.includes(product.id))
    : []
  const relatedLiveTrades = liveTrade
    ? liveTrades
      .filter((trade) => trade.id !== liveTrade.id)
      .sort((first, second) => {
        const firstSharedProducts = first.productIds.filter((id) => liveTrade.productIds.includes(id)).length
        const secondSharedProducts = second.productIds.filter((id) => liveTrade.productIds.includes(id)).length
        return secondSharedProducts - firstSharedProducts
      })
      .slice(0, 6)
    : []
  const [messages, setMessages] = useState(initialMessages)
  const [messageText, setMessageText] = useState('')
  const [featuredProductSelection, setFeaturedProductSelection] = useState(null)
  const [priceOverrides, setPriceOverrides] = useState({})
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState('')
  const videoFrameRef = useRef(null)
  const chatMessagesRef = useRef(null)
  const featuredProductId = featuredProductSelection && featuredProductSelection.liveId === liveTrade?.id
    ? featuredProductSelection.productId
    : liveTrade?.featuredProductId
  const getPriceInCents = (product) => (
    priceOverrides[`${liveTrade.id}:${product.id}`] ?? Math.round(product.price * 100)
  )

  const adjustPrice = (product, adjustment) => {
    const priceKey = `${liveTrade.id}:${product.id}`
    setPriceOverrides((currentPrices) => ({
      ...currentPrices,
      [priceKey]: Math.max(0, (currentPrices[priceKey] ?? Math.round(product.price * 100)) + adjustment),
    }))
  }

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
    <main className="min-h-screen bg-zinc-950 p-0 text-zinc-100">
      <div className="mx-auto max-w-[1600px]">
        <div
          ref={videoFrameRef}
          className={isFullscreen
            ? 'fixed inset-0 z-50 grid h-screen w-screen grid-cols-1 grid-rows-1 gap-0 overflow-hidden bg-black p-0'
            : 'relative grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start'}
        >
        <section
          aria-label="Live video preview"
          className={`relative overflow-hidden bg-zinc-900 ${
            isFullscreen
              ? 'absolute inset-0 h-full min-h-0 w-full max-h-none aspect-auto'
              : 'aspect-[9/16] max-h-[calc(100dvh-120px)] w-full lg:aspect-video lg:max-h-[min(70vh,760px)] lg:rounded-xl'
          }`}
        >
          <video
            src={liveTrade.video}
            aria-hidden="true"
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 size-full object-cover"
          />

          <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-full bg-zinc-100 text-zinc-900">
                <span className="text-sm font-bold">{liveTrade.host.slice(0, 1)}</span>
              </div>
              <div>
                <p className="font-semibold text-white">{liveTrade.host}</p>
                <p className="text-xs text-white/75">Live now</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold tracking-wide text-white">
                LIVE
              </span>
              <button
                type="button"
                onClick={() => setIsChatOpen((open) => !open)}
                aria-label={isChatOpen ? 'Hide live chat' : 'Show live chat'}
                aria-expanded={isChatOpen}
                aria-controls="live-chat-panel"
                className={`grid size-9 place-items-center rounded-lg border border-white/15 bg-black/50 text-white backdrop-blur transition hover:bg-black/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isFullscreen ? '' : 'lg:hidden'
                }`}
              >
                <MessageCircle size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen video' : 'Enter fullscreen video'}
                title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="grid size-9 place-items-center rounded-lg border border-white/15 bg-black/50 text-white backdrop-blur transition hover:bg-black/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {isFullscreen
                  ? <Minimize size={18} aria-hidden="true" />
                  : <Maximize size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>

          {fullscreenError && (
            <p role="alert" className="absolute right-4 top-16 z-20 rounded-lg bg-black/75 px-3 py-2 text-xs text-white">
              {fullscreenError}
            </p>
          )}

          <section
            aria-labelledby="products-heading"
            className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/95 via-black/85 to-transparent px-3 pb-3 pt-10 sm:px-5 sm:pb-5 sm:pt-12"
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <div>
                <h2 id="products-heading" className="flex items-center gap-2 text-sm font-semibold text-white sm:text-base">
                  <Package size={18} aria-hidden="true" />
                  Products in this live
                </h2>
                <p className="mt-1 text-xs text-white/70">Feature a product and adjust its price.</p>
              </div>
              <span className="shrink-0 text-xs text-white/70">{liveProducts.length} items</span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 sm:gap-3">
              {liveProducts.map((product) => {
                const isFeatured = product.id === featuredProductId
                const priceInCents = getPriceInCents(product)

                return (
                  <article
                    key={product.id}
                    className={`flex w-[min(82vw,320px)] shrink-0 items-center gap-2 rounded-xl border p-2.5 backdrop-blur-md sm:gap-3 sm:p-3 ${
                      isFeatured
                        ? 'border-lime-400/70 bg-zinc-950/85'
                        : 'border-white/15 bg-zinc-950/70'
                    }`}
                  >
                    <img
                      src={product.image}
                      alt=""
                      aria-hidden="true"
                      className="size-12 shrink-0 rounded-lg object-cover sm:size-14"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">{product.title}</p>
                      {isFeatured ? (
                        <div className="mt-1 flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => adjustPrice(product, -100)}
                            disabled={priceInCents === 0}
                            aria-label={`Decrease ${product.title} price by $1`}
                            className="grid size-7 place-items-center rounded-md bg-zinc-800 text-zinc-100 transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span aria-live="polite" className="min-w-[58px] text-center text-sm text-zinc-200">
                            ${(priceInCents / 100).toFixed(2)}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustPrice(product, 100)}
                            aria-label={`Increase ${product.title} price by $1`}
                            className="grid size-7 place-items-center rounded-md bg-zinc-800 text-zinc-100 transition-colors hover:bg-zinc-700"
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <p className="mt-1 text-sm text-zinc-300">${(priceInCents / 100).toFixed(2)}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setFeaturedProductSelection({
                        liveId: liveTrade.id,
                        productId: product.id,
                      })}
                      aria-pressed={isFeatured}
                      className={`shrink-0 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400 sm:px-3 ${
                        isFeatured
                          ? 'bg-lime-400 text-zinc-950'
                          : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                      }`}
                    >
                      {isFeatured ? 'Featured' : 'Feature'}
                    </button>
                  </article>
                )
              })}
            </div>
          </section>
        </section>

        <section
            id="live-chat-panel"
            aria-labelledby="live-chat-heading"
            className={`min-h-0 flex-col overflow-hidden border border-zinc-800 bg-zinc-900/90 ${
              isFullscreen
                ? isChatOpen
                  ? 'absolute inset-x-3 bottom-3 z-30 flex h-[min(60vh,420px)] rounded-xl sm:inset-y-4 sm:left-auto sm:right-4 sm:h-auto sm:w-[360px]'
                  : 'hidden'
                : isChatOpen
                  ? 'absolute inset-x-3 bottom-3 z-30 flex h-[min(60vh,420px)] rounded-xl lg:static lg:inset-auto lg:z-auto lg:h-[min(70vh,760px)]'
                  : 'hidden lg:flex lg:h-[min(70vh,760px)] lg:rounded-xl'
            }`}
          >
            <header className="flex items-center justify-between border-b border-zinc-800 px-4 py-4">
              <div>
                <h2 id="live-chat-heading" className="flex items-center gap-2 font-semibold">
                  <MessageCircle size={18} aria-hidden="true" />
                  Live chat
                </h2>
                <p className="mt-1 text-xs text-zinc-400">Chat with your viewers</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-zinc-400">
                  {liveTrade.viewers.toLocaleString()} watching
                </span>
                <button
                  type="button"
                  onClick={() => setIsChatOpen(false)}
                  aria-label="Close live chat"
                  className="grid size-8 place-items-center rounded-md text-zinc-300 hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400 lg:hidden"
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

            <form onSubmit={sendMessage} className="border-t border-zinc-800 p-3">
              <div className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 focus-within:border-zinc-500">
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
                  className="grid size-9 shrink-0 place-items-center rounded-lg bg-lime-400 text-zinc-950 transition-colors hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send size={16} aria-hidden="true" />
                </button>
              </div>
            </form>
        </section>

        </div>

        <section aria-labelledby="related-live-trades-heading" className="mt-8 border-t border-zinc-800 pt-6">
          <div className="mb-4">
            <h2 id="related-live-trades-heading" className="text-lg font-semibold">
              Related live trades
            </h2>
            <p className="mt-1 text-sm text-zinc-400">More live streams featuring similar products.</p>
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
                <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white">
                  LIVE
                </span>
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
