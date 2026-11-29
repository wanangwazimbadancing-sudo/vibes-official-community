import { useRef } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import personImage from '../../assets/Photos/Person.jpg'
import desktopImage from '../../assets/Photos/Desktop.jpg'
import winnerImage from '../../assets/Photos/Winner.jpg'
import iPhoneImage from '../../assets/Photos/iPhone.jpg'

const following = [
  { id: 1, name: 'Johnny', image: personImage, ring: 'border-[#acca00]' },
  { id: 2, name: 'Caroline', image: desktopImage, ring: 'border-[#1f1f]' },
  { id: 3, name: 'JK Brody', image: winnerImage, ring: 'border-red-600', live: true },
  { id: 4, name: 'Ja Alok', image: iPhoneImage, ring: 'border-[#1f1f]' },

]

const Following = () => {
  const carouselRef = useRef(null)

  const scrollCarousel = (direction) => {
    const carousel = carouselRef.current
    const firstItem = carousel?.firstElementChild

    if (!carousel || !firstItem) return

    const gap = Number.parseFloat(window.getComputedStyle(carousel).columnGap) || 0
    carousel.scrollBy({
      left: direction * (firstItem.getBoundingClientRect().width + gap),
      behavior: 'smooth',
    })
  }

  return (
    <section id="Following" className="my-7" aria-label="Following">
      <div className="mx-4 mb-4 flex items-center justify-between">
        <p className="font-semibold">Following</p>
        <span className="flex gap-2">
          <button
            type="button"
            aria-label="Scroll to previous followed people"
            onClick={() => scrollCarousel(-1)}
            className="grid h-9 w-9 place-items-center rounded-md text-zinc-300 hover:bg-zinc-800"
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            aria-label="Scroll to next followed people"
            onClick={() => scrollCarousel(1)}
            className="grid h-9 w-9 place-items-center rounded-md text-zinc-300 hover:bg-zinc-800"
          >
            <ChevronRight />
          </button>
        </span>
      </div>

      <div
        ref={carouselRef}
        className="live-trade-container mx-4 flex flex-nowrap items-center gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory sm:gap-8"
      >
      <div className="flex shrink-0 snap-start flex-col items-center gap-2">
        <span className="relative h-17 w-17 sm:h-20 sm:w-20">
          <img
            src={personImage}
            alt=""
            className="h-full w-full rounded-full border-2 border-zinc-400 object-cover"
          />
          <button
            type="button"
            aria-label="Add to following"
            className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full border-2 border-[#09090b] bg-zinc-600 text-white transition-colors"
          >
            <Plus size={16} strokeWidth={2.5} />
          </button>
        </span>
        <span className="text-sm font-semibold sm:text-base">Johnny</span>
      </div>

      {following.slice(1).map(({ id, name, image, ring, live }, index) => (
        <div key={`${id}-${index}`} className="flex shrink-0 snap-start flex-col items-center gap-2">
          <button type="button" aria-label={`View ${name}`} className="relative block">
            <span
              className={`block h-17 w-17 rounded-full border-2 p-1 sm:h-20 sm:w-20 ${ring}`}
            >
              <img
                src={image}
                alt=""
                className="h-full w-full rounded-full object-cover"
              />
            </span>
            {live && (<span className="absolute bottom-0 right-0 rounded-full w-3 h-3 bg-red-600  font-bold leading-none "/> )}
          </button>
          <span className="text-sm font-semibold whitespace-nowrap sm:text-base text-zinc-300">{name}</span>
        </div>
      ))}
      </div>
    </section>
  )
}

export default Following
