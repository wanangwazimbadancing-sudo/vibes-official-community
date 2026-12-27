import { liveTrades } from '../../assets/LiveTradeData'
import { LiveTradeCard } from './LiveTrade'

const TrendingVideos = () => {
  const trendingVideos = [...liveTrades]
    .sort((first, second) => second.viewers - first.viewers)
    .slice(0, 4)

  return (
    <section
      id="TrendingVideos"
      className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6"
      aria-labelledby="trending-videos-heading"
    >
      <h2
        id="trending-videos-heading"
        className="mb-5 text-xl font-semibold text-zinc-900"
      >
        Videos trending
      </h2>
      <div className="grid grid-cols-1 gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        {trendingVideos.map((trade) => (
          <LiveTradeCard key={trade.id} trade={trade} variant="video" />
        ))}
      </div>
    </section>
  )
}

export default TrendingVideos
