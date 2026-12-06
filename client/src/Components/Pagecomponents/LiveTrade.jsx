import { useRef } from 'react'
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { liveTrades } from '../../assets/LiveTradeData'

const LiveTrade = () => {
  const carouselRef = useRef(null)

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

  return (
<>
<div id='LiveTrade' className="flex items-center justify-between mt-10 ml-4 mr-4 mx-auto ">
    <p className='font-semibold'>Live Trade</p>

    <span className='flex gap-2'>
      <button
        type="button"
        aria-label="Scroll to previous items"
        onClick={() => scrollCarousel(-1)}
        className='hidden lg:grid w-9 h-9 hover:bg-zinc-800 text-zinc-300 rounded-md grid place-items-center'
      >
        <ChevronLeft />
      </button>
      <button
        type="button"
        aria-label="Scroll to next items"
        onClick={() => scrollCarousel(1)}
        className='hidden lg:grid w-9 h-9  hover:bg-zinc-800 text-zinc-300 rounded-md  place-items-center'
      >
        <ChevronRight />
      </button>
    </span>

</div>

 <div
   ref={carouselRef}
   className="live-trade-container flex flex-nowrap items-center mt-10 ml-4 mr-4 mx-auto gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory"
 >
    {liveTrades.map(({ id, host, viewers, video }) => (
      <Link
        key={id}
        to={`/auth/live/${id}`}
        aria-label={`Watch ${host}'s live trade`}
        onMouseEnter={(event) => event.currentTarget.querySelector('video')?.play()}
        onMouseLeave={(event) => {
          const video = event.currentTarget.querySelector('video')
          video?.pause()
          if (video) video.currentTime = 0
        }}
        className="relative flex h-80 w-56 shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[10px] bg-zinc-900 p-4 text-white hover:border hover:border-[#acca00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#acca00]"
      >
        <video
          src={video}
          aria-hidden="true"
          muted
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/25" aria-hidden="true" />
        <span className="relative z-10 w-fit rounded-full bg-[#ff0000] px-3 py-1 text-xs font-semibold tracking-wide">
          LIVE
        </span>
        <div className="relative z-10 mt-auto rounded-lg bg-black/95 p-3">
          <p className="font-semibold">{host}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-white/90">
            <Eye size={16} aria-hidden="true" />
            <span>{viewers.toLocaleString()} watching</span>
          </p>
        </div>
      </Link>
    ))}
 </div>

</>
  )
}

export default LiveTrade
