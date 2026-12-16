import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { liveTrades } from '../../assets/LiveTradeData'
import { storeData } from '../../assets/StoreDummyData'

const Recommended = () => {
  const [type, setType] = useState('lives')
  const [activeIndex, setActiveIndex] = useState(0)
  const [slideDirection, setSlideDirection] = useState('next')
  const pointerStartX = useRef(null)
  const swipeHandled = useRef(false)
  const recommendations = type === 'lives' ? liveTrades : storeData
  const activeItem = recommendations[activeIndex]
  const previousItem = recommendations[(activeIndex - 1 + recommendations.length) % recommendations.length]
  const nextItem = recommendations[(activeIndex + 1) % recommendations.length]

  const selectType = (nextType) => {
    setSlideDirection('next')
    setType(nextType)
    setActiveIndex(0)
  }

  const selectRecommendation = (index, direction = index > activeIndex ? 'next' : 'previous') => {
    if (index === activeIndex) return

    setSlideDirection(direction)
    setActiveIndex(index)
  }

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    pointerStartX.current = event.clientX
    swipeHandled.current = false
  }

  const handlePointerUp = (event) => {
    if (pointerStartX.current === null) return

    const distance = event.clientX - pointerStartX.current
    pointerStartX.current = null
    if (Math.abs(distance) < 45) return

    const direction = distance < 0 ? 'next' : 'previous'
    const offset = direction === 'next' ? 1 : -1
    swipeHandled.current = true
    selectRecommendation((activeIndex + offset + recommendations.length) % recommendations.length, direction)
  }

  const renderMedia = (item, isLive, className, isActive = false, aspectRatio = '10 / 13') => (
    <div
      className={`relative overflow-hidden rounded-2xl bg-zinc-100 ${className}`}
      style={{ aspectRatio }}
    >
      {isLive ? (
        <video
          src={item.video}
          aria-hidden="true"
          muted
          loop
          playsInline
          autoPlay={isActive}
          preload={isActive ? 'auto' : 'metadata'}
          className="h-full w-full object-cover"
        />
      ) : (
        <img src={item.img} alt="" className="h-full w-full object-cover" />
      )}
      {isLive && (
        <>
          <span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-bold tracking-wide text-white">
            LIVE
          </span>
          <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5 text-xs font-medium text-white">
            <Eye size={14} aria-hidden="true" />
            {item.viewers.toLocaleString()} watching
          </span>
        </>
      )}
    </div>
  )

  const renderSideItem = (item, index, isLive, direction) => (
    <button
      type="button"
      onClick={() => selectRecommendation(index, direction)}
      aria-label={`Show ${isLive ? item.host : item.name}`}
      className="group hidden shrink-0 text-center lg:block"
      style={{ width: '240px', maxWidth: '240px' }}
    >
      {renderMedia(item, isLive, 'transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lg')}
      <span className="mt-3 block truncate text-sm font-medium text-zinc-600 sm:text-base">
        {isLive ? item.host : item.name}
      </span>
    </button>
  )

  const isLive = type === 'lives'
  const activeTitle = isLive ? activeItem.host : activeItem.name
  const getItemSubtitle = (item) => isLive
    ? `${item.language} · ${item.viewers.toLocaleString()} watching`
    : item.location

  return (
    <section className="mx-auto w-full max-w-[1600px] px-4 pt-8 sm:px-6" aria-labelledby="recommended-heading">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 id="recommended-heading" className="text-xl font-semibold text-zinc-900">
          Recommended for you
        </h2>
        <div className="flex items-center gap-1 rounded-md bg-zinc-100 p-1" aria-label="Recommendation type">
          {[
            { value: 'lives', label: 'Lives' },
            { value: 'stores', label: 'Stores' },
          ].map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={type === value}
              onClick={() => selectType(value)}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                type === value
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="mx-auto w-full touch-pan-y lg:hidden"
        style={{ maxWidth: 'min(88vw, 440px)', touchAction: 'pan-y' }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => { pointerStartX.current = null }}
        onClickCapture={(event) => {
          if (!swipeHandled.current) return
          event.preventDefault()
          event.stopPropagation()
          swipeHandled.current = false
        }}
      >
        <div className="relative" style={{ paddingTop: '48px' }}>
          <div
            aria-hidden="true"
            className="absolute bottom-0 rounded-2xl border border-zinc-200 bg-white shadow-sm"
            style={{ left: '12%', right: '12%', top: 0 }}
          />
          <div
            aria-hidden="true"
            className="absolute bottom-0 rounded-2xl border border-zinc-200 bg-white shadow-sm"
            style={{ left: '6%', right: '6%', top: '16px' }}
          />
          <div
            aria-hidden="true"
            className="absolute bottom-0 rounded-2xl border border-zinc-200 bg-white shadow-sm"
            style={{ left: 0, right: 0, top: '32px' }}
          />
          <Link
            key={`${type}-${activeItem.id}`}
            to={isLive ? `/auth/live/${activeItem.id}` : '/auth/store'}
            aria-label={isLive ? `Watch ${activeTitle}'s live trade` : `Browse ${activeTitle}`}
            className={`group recommendation-card-enter-${slideDirection} relative z-10 block overflow-hidden rounded-2xl bg-white px-3 shadow-lg`}
          >
            {renderMedia(activeItem, isLive, 'shadow-lg transition-shadow group-hover:shadow-xl', true, '1.62 / 1')}
            <div className="mt-3 text-center">
              <span className="text-xl font-semibold text-zinc-900 group-hover:text-rose-700">
                {activeTitle}
              </span>
              <p className="mt-1 text-sm text-zinc-600">{getItemSubtitle(activeItem)}</p>
            </div>
          </Link>
        </div>
      </div>

      <div className="relative mx-auto hidden w-full min-w-0 max-w-[1080px] items-center justify-center gap-3 sm:gap-5 lg:flex">
        {renderSideItem(previousItem, (activeIndex - 1 + recommendations.length) % recommendations.length, isLive, 'previous')}

        <div
          key={`${type}-${activeItem.id}`}
          className={`shrink-0 recommendation-card-enter-${slideDirection}`}
          style={{ width: 'min(82vw, 360px)' }}
        >
          <Link
            to={isLive ? `/auth/live/${activeItem.id}` : '/auth/store'}
            aria-label={isLive ? `Watch ${activeTitle}'s live trade` : `Browse ${activeTitle}`}
            className="group block"
          >
            {renderMedia(activeItem, isLive, 'shadow-xl transition duration-300 group-hover:shadow-2xl', true)}
          </Link>
          <div className="mt-4 text-center">
            <Link
              to={isLive ? `/auth/live/${activeItem.id}` : '/auth/store'}
              className="text-xl font-semibold text-zinc-900 hover:text-rose-700"
            >
              {activeTitle}
            </Link>
            <p className="mt-1 text-sm text-zinc-600 sm:text-base">{getItemSubtitle(activeItem)}</p>
          </div>
        </div>

        {renderSideItem(nextItem, (activeIndex + 1) % recommendations.length, isLive, 'next')}

        <button
          type="button"
          aria-label="Previous recommendation"
          onClick={() => selectRecommendation((activeIndex - 1 + recommendations.length) % recommendations.length, 'previous')}
          className="absolute left-0 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-md transition hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
          style={{ top: '43%' }}
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Next recommendation"
          onClick={() => selectRecommendation((activeIndex + 1) % recommendations.length, 'next')}
          className="absolute right-0 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-md transition hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
          style={{ top: '43%' }}
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="mt-5 flex items-center justify-center gap-2" aria-label="Recommendation slides">
        {recommendations.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Show recommendation ${index + 1}: ${isLive ? item.host : item.name}`}
            aria-current={index === activeIndex ? 'true' : undefined}
            onClick={() => selectRecommendation(index)}
            className={`h-2.5 rounded-full transition-all ${
              index === activeIndex ? 'w-5 bg-zinc-900' : 'w-2.5 bg-zinc-300 hover:bg-zinc-400'
            }`}
          />
        ))}
      </div>

    </section>
  )
}

export default Recommended
