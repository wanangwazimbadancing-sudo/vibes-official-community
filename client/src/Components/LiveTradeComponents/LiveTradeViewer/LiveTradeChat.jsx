import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, Pin, SendHorizonal, Smile, X } from 'lucide-react'
import { initialMessages } from '../../../assets/LiveTradeData'

const LiveTradeChat = ({ liveTrade, isChatOpen, onClose }) => {
  const navigate = useNavigate()
  const [messages, setMessages] = useState(liveTrade.messages ?? initialMessages)
  const [messageText, setMessageText] = useState('')
  const [likedMessageIds, setLikedMessageIds] = useState(() => new Set())
  const [isOrderOpen, setIsOrderOpen] = useState(false)
  const [orderConfirmed, setOrderConfirmed] = useState(false)
  const [floatingReactions, setFloatingReactions] = useState([])
  const [dragOffset, setDragOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const list = liveTrade.isPost ? liveTrade.messages : messages
  const reactionIdRef = useRef(0)
  const chatMessagesRef = useRef(null)
  const dragStartRef = useRef(null)

  useEffect(() => {
    const chatMessages = chatMessagesRef.current
    if (chatMessages) {
      chatMessages.scrollTo({
        top: chatMessages.scrollHeight,
        behavior: 'smooth',
      })
    }
  }, [list.length])

  const sendMessage = async (event) => {
    event.preventDefault()
    const text = messageText.trim()

    if (!text) return

    if (liveTrade.isPost) {
      if (await liveTrade.onSend(text)) setMessageText('')
      return
    }

    setMessages((currentMessages) => [
      ...currentMessages,
      { id: Date.now(), author: 'You', text, },
    ])
    setMessageText('')
  }

  const sendHeartReaction = () => {
    const driftOffsets = [-28, 0, 28]
    const newReactions = driftOffsets.map((drift, index) => ({
      id: ++reactionIdRef.current,
      drift,
      delay: index * 90,
    }))
    setFloatingReactions((currentReactions) => [...currentReactions, ...newReactions])
  }

  const openOrderConfirmation = () => {
    setOrderConfirmed(false)
    setIsOrderOpen(true)
  }

  const closeOrderConfirmation = () => {
    setIsOrderOpen(false)
    setOrderConfirmed(false)
  }

  const startPanelDrag = (event) => {
    if (window.matchMedia('(min-width: 1024px)').matches) return
    if (event.target instanceof Element && event.target.closest('button')) return

    dragStartRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startTime: performance.now(),
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsDragging(true)
  }

  const movePanelDrag = (event) => {
    const dragStart = dragStartRef.current
    if (!dragStart || dragStart.pointerId !== event.pointerId) return

    setDragOffset(Math.max(0, event.clientY - dragStart.startY))
  }

  const finishPanelDrag = (event) => {
    const dragStart = dragStartRef.current
    if (!dragStart || dragStart.pointerId !== event.pointerId) return

    const distance = Math.max(0, event.clientY - dragStart.startY)
    const velocity = distance / Math.max(1, performance.now() - dragStart.startTime)
    dragStartRef.current = null
    setIsDragging(false)
    setDragOffset(0)

    if (distance > 120 || velocity > 1.1) onClose()
  }

  const cancelPanelDrag = () => {
    dragStartRef.current = null
    setIsDragging(false)
    setDragOffset(0)
  }

  return (
    <section
      id="live-chat-panel"
      aria-labelledby="live-chat-heading"
      style={{
        transform: `translateY(${dragOffset}px)`,
        transition: isDragging ? 'none' : 'transform 180ms ease-out',
      }}
      className={`min-h-0 flex-col overflow-hidden border border-zinc-200 bg-white shadow-xl ${
        !isChatOpen
          ? 'hidden'
          : 'absolute inset-x-0 bottom-0 top-[23dvh] z-[80] flex rounded-t-2xl lg:bottom-auto lg:left-auto lg:-right-8 lg:top-0 lg:z-40 lg:h-[min(56dvh,460px)] lg:w-[420px] lg:rounded-2xl'
      }`}
    >
      <header
        onPointerDown={startPanelDrag}
        onPointerMove={movePanelDrag}
        onPointerUp={finishPanelDrag}
        onPointerCancel={cancelPanelDrag}
        className="relative flex h-14 shrink-0 touch-none cursor-grab items-center justify-start border-b border-zinc-100 pl-12 pr-4 active:cursor-grabbing lg:h-16 lg:touch-auto lg:cursor-default lg:justify-center lg:px-4"
      >
        <span aria-hidden="true" className="absolute left-1/2 top-1.5 h-1 w-10 -translate-x-1/2 rounded-full bg-zinc-300 lg:hidden" />
        <h2 id="live-chat-heading" className="text-sm font-semibold text-zinc-900">
          Comment section
        </h2>
        <span className="absolute left-4 hidden text-xs text-zinc-500 lg:block">
          {liveTrade.comments?.toLocaleString() ?? liveTrade.viewers.toLocaleString()}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close comments"
          className="absolute right-3 grid size-9 place-items-center rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      {liveTrade.activeProduct && (
        <div className="mx-3 mt-3 hidden shrink-0 rounded-xl bg-zinc-100 p-2.5 lg:block">
          <div className="flex items-center gap-3">
            <img
              src={liveTrade.activeProduct.image}
              alt=""
              className="size-12 shrink-0 rounded-lg object-cover"
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-zinc-900">
                {liveTrade.activeProduct.title}
              </span>
              <span className="mt-1 block text-xs font-semibold text-zinc-600">
                {liveTrade.isPost ? 'K ' : '$'}{liveTrade.activeProduct.price}
              </span>
            </span>
            <button
              type="button"
              onClick={liveTrade.isPost
                ? () => navigate(`/store/${liveTrade.activeProduct.id}`)
                : openOrderConfirmation}
              aria-haspopup="dialog"
              className="shrink-0 rounded-full bg-zinc-900 px-3 py-2 text-xs font-semibold text-white"
            >
              Shop
            </button>
          </div>
        </div>
      )}

      <div
        ref={chatMessagesRef}
        aria-live="polite"
        className={`flex-1 overflow-y-auto px-3 py-4 ${
          list.length ? 'space-y-5' : 'grid place-items-center'
        }`}
      >
        {list.length === 0 ? (
          <p className="text-sm text-zinc-500">No comments yet</p>
        ) : list.map((message, index) => {
          const isLiked = likedMessageIds.has(message.id)
          return (
          <article key={message.id} className="flex items-start gap-2.5">
            <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-amber-100 text-xs font-semibold text-amber-800">
              {message.author.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="break-words text-xs leading-5 text-zinc-800">
                <span className="mr-1 font-semibold text-zinc-700">{message.author}</span>
                {index === 0 && !liveTrade.isPost && (
                  <span className="mr-1 rounded-sm bg-amber-100 px-1 py-0.5 text-[10px] font-semibold text-amber-700">
                    Creator
                  </span>
                )}
                {message.text}
              </p>
             {index === 0 && !liveTrade.isPost && (
                <p className="mt-1 inline-flex items-center gap-1 text-[10px] text-zinc-500">
                  <Pin size={11} fill="currentColor" aria-hidden="true" />
                  Pinned by creator
                </p>
              )}
              <div className="mt-1.5 flex items-center gap-3 text-[10px] text-zinc-400">
                <span>{message.time ?? '1m'}</span>
                <button
                  type="button"
                  onClick={() => setMessageText((current) => `${current}${current ? ' ' : ''}@${message.author} `)}
                  className="hover:text-zinc-700"
                >
                  Reply
                </button>
              </div>
            </div>
            <button
              type="button"
              aria-label={`${isLiked ? 'Unlike' : 'Like'} ${message.author}'s comment`}
              aria-pressed={isLiked}
              onClick={() => setLikedMessageIds((current) => {
                const next = new Set(current)
                if (next.has(message.id)) next.delete(message.id)
                else next.add(message.id)
                return next
              })}
              className={`flex shrink-0 flex-col items-center gap-0.5 ${
                isLiked ? 'text-rose-500' : 'text-zinc-400'
              }`}
            >
              <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} aria-hidden="true" />
              {isLiked && <span className="text-[9px]">1</span>}
            </button>
          </article>
          )
        })}
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute bottom-20 right-7 z-20 h-44 w-12">
        {floatingReactions.map((reaction) => (
          <Heart
            key={reaction.id}
            fill="currentColor"
            className="live-chat-reaction-heart absolute bottom-0 left-1/2 size-6 text-rose-500"
            style={{
              '--heart-drift': `${reaction.drift}px`,
              animationDelay: `${reaction.delay}ms`,
            }}
            onAnimationEnd={() => {
              setFloatingReactions((currentReactions) => (
                currentReactions.filter(({ id }) => id !== reaction.id)
              ))
            }}
          />
        ))}
      </div>

      <form onSubmit={sendMessage} className="shrink-0 border-t border-zinc-100 bg-white p-3">
        <div className="flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-2 focus-within:ring-2 focus-within:ring-zinc-300">
          <Smile size={19} className="shrink-0 text-zinc-500" aria-hidden="true" />
          <input
            type="text"
            value={messageText}
            onChange={(event) => setMessageText(event.target.value)}
            aria-label="Send a chat message"
            placeholder="Add a comment..."
            className="min-w-0 flex-1 bg-transparent px-1 py-1 text-sm text-zinc-900 outline-none placeholder:text-zinc-500"
          />
          <button
            type={messageText.trim() ? 'submit' : 'button'}
            onClick={messageText.trim() ? undefined : sendHeartReaction}
            aria-label={messageText.trim() ? 'Send message' : 'Send heart reaction'}
            className="grid size-9 shrink-0 place-items-center text-zinc-600 transition-colors hover:text-zinc-900"
          >
            {messageText
              ? <SendHorizonal aria-hidden="true" />
              : <Heart fill="currentColor" aria-hidden="true" />}
          </button>
        </div>
      </form>

      {isOrderOpen && liveTrade.activeProduct && (
        <div className="absolute inset-0 z-50 grid place-items-center bg-black/80 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-confirmation-heading"
            className="w-full max-w-sm rounded-xl border border-zinc-700 bg-zinc-950 p-5 text-zinc-100 shadow-2xl"
          >
            {orderConfirmed ? (
              <>
                <h3 id="order-confirmation-heading" className="text-lg font-semibold">
                  Demo order confirmed
                </h3>
                <p className="mt-2 text-sm text-zinc-300">
                  No real order was submitted and no payment was taken.
                </p>
                <button
                  type="button"
                  onClick={closeOrderConfirmation}
                  className="mt-5 w-full rounded-md bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-600"
                >
                  Done
                </button>
              </>
            ) : (
              <>
                <h3 id="order-confirmation-heading" className="text-lg font-semibold">
                  Place an order
                </h3>
                <p className="mt-2 text-sm text-zinc-300">
                  {liveTrade.activeProduct.title} - ${liveTrade.activeProduct.price}
                </p>
                <p className="mt-2 text-xs text-zinc-400">
                  Demo only. This will not submit a real order or charge you.
                </p>
                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeOrderConfirmation}
                    className="rounded-md px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderConfirmed(true)}
                    className="rounded-md bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-600"
                  >
                    Confirm demo order
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </section>
  )
}

export default LiveTradeChat
