import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'

const RelatedLiveTrades = ({ trades }) => (
  <section aria-labelledby="related-live-trades-heading" className="mt-8 border-t border-zinc-800 pt-6">
    <div className="mb-4">
      <h2 id="related-live-trades-heading" className="text-lg font-semibold">Related live trades</h2>
    </div>

    <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {trades.map((trade) => (
        <Link
          key={trade.id}
          to={`/live/${trade.id}`}
          aria-label={`Watch ${trade.host}'s live trade`}
          onMouseEnter={(event) => event.currentTarget.querySelector('video')?.play()}
          onMouseLeave={(event) => {
            const preview = event.currentTarget.querySelector('video')
            preview?.pause()
            if (preview) preview.currentTime = 0
          }}
          onClick={()=>scrollTo(0,0)} 
          className="group min-w-0 rounded-lg text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
        >
          <div className="relative aspect-video overflow-hidden  bg-zinc-900">
            <video
              src={trade.video}
              aria-hidden="true"
              muted
              loop
              playsInline
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" aria-hidden="true" />
            <span className="absolute left-3 top-3 rounded-md bg-red-600 px-2 py-1 text-xs font-bold leading-none text-white">
              LIVE
            </span>
            <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded bg-black/70 px-2 py-1 text-sm font-medium text-white">
              <Eye size={15} aria-hidden="true" />
              {trade.viewers.toLocaleString()} viewers
            </span>
          </div>
          <div className="mt-3 ml-2 flex items-start gap-3">
            <span
              aria-hidden="true"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-zinc-200 text-sm font-semibold text-zinc-900"
            >
              {trade.host.split(' ').map((part) => part[0]).join('')}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-semibold">
                Live trade with {trade.host}
              </h3>
              <p className="mt-1 text-sm text-zinc-400">{trade.host}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="inline-flex rounded-full bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-200">
                  Live trade
                </span>
                <span className="inline-flex rounded-full bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-200">
                  {trade.language}
                </span>
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  </section>
)

export default RelatedLiveTrades
