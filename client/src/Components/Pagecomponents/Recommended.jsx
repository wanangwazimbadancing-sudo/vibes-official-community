import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { liveTrades } from '../../assets/LiveTradeData'
import { storeData } from '../../assets/StoreDummyData'

const Recommended = () => {
  const [type, setType] = useState('lives')
  const carouselRef = useRef(null)
  const recommendations = type === 'lives' ? liveTrades : storeData

  const scrollCarousel = (direction) => {
    const carousel = carouselRef.current
    const firstCard = carousel?.firstElementChild

    if (!carousel || !firstCard) return

    const gap = Number.parseFloat(window.getComputedStyle(carousel).columnGap) || 0
    carousel.scrollBy({
      left: direction * (firstCard.getBoundingClientRect().width + gap),
      behavior: 'smooth',
    })
  }

  const selectType = (nextType) => {
    setType(nextType)
    carouselRef.current?.scrollTo({ left: 0, behavior: 'smooth' })
  }

  return (
    <section className="mx-auto w-full max-w-[1600px] px-4 pt-6 sm:px-6" aria-labelledby="recommended-heading">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <h2 id="recommended-heading" className="text-xl font-semibold text-zinc-100">
            Recommended for you
          </h2>
          <div className="flex gap-2" aria-label="Recommendation type">
            {[
              { value: 'lives', label: 'Lives' },
              { value: 'stores', label: 'Stores' },
            ].map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={type === value}
                onClick={() => selectType(value)}
                className={`rounded-full px-3 py-1 text-sm font-medium ${
                  type === value
                    ? 'bg-rose-800 text-white'
                    : 'bg-zinc-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Scroll recommended items left"
            onClick={() => scrollCarousel(-1)}
            className="grid h-9 w-9 place-items-center rounded-md text-zinc-300 hover:bg-zinc-800"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Scroll recommended items right"
            onClick={() => scrollCarousel(1)}
            className="grid h-9 w-9 place-items-center rounded-md text-zinc-300 hover:bg-zinc-800"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={carouselRef}
        className="live-trade-container flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth"
      >
        {recommendations.map((item) => {
          if (type === 'lives') {
            return (
              <Link
                key={item.id}
                to={`/auth/live/${item.id}`}
                aria-label={`Watch ${item.host}'s live trade`}
                onMouseEnter={(event) => event.currentTarget.querySelector('video')?.play()}
                onMouseLeave={(event) => {
                  const preview = event.currentTarget.querySelector('video')
                  preview?.pause()
                  if (preview) preview.currentTime = 0
                }}
                className="group w-64 shrink-0 snap-start text-zinc-100 sm:w-72"
              >
                <div className="relative aspect-video overflow-hidden rounded-lg bg-zinc-900">
                  <video
                    src={item.video}
                    aria-hidden="true"
                    muted
                    loop
                    playsInline
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-3 top-3 rounded-md bg-red-600 px-2 py-1 text-xs font-bold leading-none">
                    LIVE
                  </span>
                  <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded bg-black/70 px-2 py-1 text-sm font-medium">
                    <Eye size={15} aria-hidden="true" />
                    {item.viewers.toLocaleString()} viewers
                  </span>
                </div>
                <p className="mt-2 truncate font-semibold ">
                  Live trade with {item.host}
                </p>
                <p className="mt-1 truncate text-sm text-zinc-400">
                  {item.host} | {item.language}
                </p>
              </Link>
            )
          }

          return (
            <Link
              key={item.id}
              to="/auth/store"
              aria-label={`Browse ${item.name}`}
              className="group w-64 shrink-0 snap-start text-zinc-100 sm:w-72"
            >
              <div className="aspect-video overflow-hidden rounded-lg bg-zinc-900">
                <img
                  src={item.img}
                  alt={item.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-2 truncate font-semibold">{item.name}</p>
              <p className="mt-1 truncate text-sm text-zinc-400">{item.location}</p>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export default Recommended
