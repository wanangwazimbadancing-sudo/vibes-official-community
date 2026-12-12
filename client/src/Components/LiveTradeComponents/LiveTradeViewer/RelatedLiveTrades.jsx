import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'

const RelatedLiveTrades = ({ trades }) => (
  <section aria-labelledby="related-live-trades-heading" className="mt-8 border-t border-zinc-800 pt-6">
    <div className="mb-4">
      <h2 id="related-live-trades-heading" className="text-lg font-semibold">Related live trades</h2>
    </div>

    <div className="live-trade-container flex gap-4 overflow-x-auto pb-3">
      {trades.map((trade) => (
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
)

export default RelatedLiveTrades
