import { useEffect, useRef, useState } from 'react'
import { Heart, MessageCircle, SendHorizonal, Smile, X } from 'lucide-react'
import { initialMessages } from '../../../assets/LiveTradeData'

const LiveTradeChat = ({ liveTrade, isFullscreen, isChatOpen, onClose }) => {
  const [messages, setMessages] = useState(initialMessages)
  const [messageText, setMessageText] = useState('')
  const [floatingReactions, setFloatingReactions] = useState([])
  const reactionIdRef = useRef(0)
  const chatMessagesRef = useRef(null)

  useEffect(() => {
    const chatMessages = chatMessagesRef.current
    if (chatMessages) {
      chatMessages.scrollTo({
        top: chatMessages.scrollHeight,
        behavior: 'smooth',
      })
    }
  }, [messages])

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

  const sendHeartReaction = () => {
    const driftOffsets = [-28, 0, 28]
    const newReactions = driftOffsets.map((drift, index) => ({
      id: ++reactionIdRef.current,
      drift,
      delay: index * 90,
    }))
    setFloatingReactions((currentReactions) => [...currentReactions, ...newReactions])
  }

  return (
    <section
      id="live-chat-panel"
      aria-labelledby="live-chat-heading"
      className={`relative min-h-0 flex-col overflow-hidden bg-[#fff] dark:bg-[#000] ${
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
        <h2 id="live-chat-heading" className="flex items-center gap-2 font-semibold">
          <MessageCircle size={18} aria-hidden="true" />
          Live chat
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-sm text-zinc-400">
            {liveTrade.viewers.toLocaleString()} comments
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close live chat"
            className="grid size-8 place-items-center text-zinc-300"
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

      <form onSubmit={sendMessage} className="p-3">
        <div className="flex items-center gap-2 rounded-md bg-zinc-800 px-3 py-2 focus-within:border-zinc-500">
          <Smile aria-hidden="true" />
          <input
            type="text"
            value={messageText}
            onChange={(event) => setMessageText(event.target.value)}
            aria-label="Send a chat message"
            placeholder="Say something..."
            className="min-w-0 flex-1 bg-transparent py-1 text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
          />
          <button
            type={messageText.trim() ? 'submit' : 'button'}
            onClick={messageText.trim() ? undefined : sendHeartReaction}
            aria-label={messageText.trim() ? 'Send message' : 'Send heart reaction'}
            className="grid size-9 shrink-0 place-items-center text-zinc-400 transition-colors hover:text-rose-400"
          >
            {messageText
              ? <SendHorizonal aria-hidden="true" />
              : <Heart aria-hidden="true" />}
          </button>
        </div>
        <button
          aria-label="purchase item"
          className="my-3 grid w-full max-w-[335px] rounded-md bg-[#fff] p-2 text-[#000]"
        >
          Purchase Item
        </button>
      </form>
    </section>
  )
}

export default LiveTradeChat
