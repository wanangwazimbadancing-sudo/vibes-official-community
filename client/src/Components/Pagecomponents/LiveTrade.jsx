import { useState } from 'react'
import { Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { liveTrades } from '../../assets/LiveTradeData'
import CardCreatorActions from './CardCreatorActions'

export const LiveTradeCard = ({ trade, variant = 'live' }) => {
  const [isFollowing, setIsFollowing] = useState(false)
  const [isSubscribed, setIsSubscribed] = useState(false)
  const { id, host, viewers, video, language } = trade
  const isLive = variant === 'live'

  return (
    <article className="min-w-0 text-zinc-100">
      <Link
        to={`/live/${id}`}
        aria-label={isLive ? `Watch ${host}'s live trade` : `Watch ${host}'s trending video`}
        onMouseEnter={(event) => event.currentTarget.querySelector('video')?.play()}
        onMouseLeave={(event) => {
          const preview = event.currentTarget.querySelector('video')
          preview?.pause()
          if (preview) preview.currentTime = 0
        }}
        onClick={() => scrollTo(0, 0)}
        className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
      >
        <div className="relative aspect-video overflow-hidden bg-zinc-900">
          <video
            src={video}
            aria-hidden="true"
            muted
            loop
            playsInline
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" aria-hidden="true" />
          {isLive && (
            <span className="absolute left-3 top-3 rounded-md bg-red-600 px-2 py-1 text-xs font-bold leading-none text-white">
              LIVE
            </span>
          )}
          <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded bg-black/70 px-2 py-1 text-sm font-medium text-white">
            <Eye size={15} aria-hidden="true" />
            {viewers.toLocaleString()} {isLive ? 'viewers' : 'views'}
          </span>
        </div>
      </Link>
      <div className="mt-3 ml-2 flex items-end gap-3">
        <Link
          to={`/live/${id}`}
          aria-label={isLive ? `Watch ${host}'s live trade` : `Watch ${host}'s trending video`}
          onClick={() => scrollTo(0, 0)}
          className="flex min-w-0 flex-1 items-start gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
        >
          <span
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-zinc-200 text-sm font-semibold text-zinc-900"
          >
            {host.split(' ').map((part) => part[0]).join('')}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-semibold">
              {isLive ? `Live trade with ${host}` : `Video from ${host}`}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">{host}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="inline-flex rounded-full bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-200">
                {isLive ? 'Live trade' : 'Trending video'}
              </span>
              <span className="inline-flex rounded-full bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-200">
                {language}
              </span>
            </div>
          </div>
        </Link>
        <CardCreatorActions
          creatorName={host}
          isFollowing={isFollowing}
          isSubscribed={isSubscribed}
          onToggleFollow={() => setIsFollowing((following) => !following)}
          onSubscribe={() => setIsSubscribed(true)}
        />
      </div>
    </article>
  )
}

const LiveTrade = () => {
  return (
    <section id="LiveTrade" className="mx-auto w-full max-w-[1600px] px-0 py-6 sm:px-6">
      <h1 className="mb-5 ml-3 text-xl font-semibold text-zinc-100">Live now</h1>
      <div className="grid grid-cols-1 gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        {liveTrades.map((trade) => (
          <LiveTradeCard key={trade.id} trade={trade} />
        ))}
      </div>
    </section>
  )
}

export default LiveTrade
