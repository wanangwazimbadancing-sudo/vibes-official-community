import { useRef } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import personImage from '../../assets/Photos/Person.jpg'
import desktopImage from '../../assets/Photos/Desktop.jpg'
import winnerImage from '../../assets/Photos/Winner.jpg'
import iPhoneImage from '../../assets/Photos/iPhone.jpg'

const following = [
  { id: 1, name: 'Johnny', image: personImage },
  { id: 2, name: 'Caroline', image: desktopImage },
  { id: 3, name: 'JK Brody', image: winnerImage, live: true },
  { id: 4, name: 'Ja Alok', image: iPhoneImage },
]

const Following = () => {
  const carouselRef = useRef(null)

  const scrollCarousel = (direction) => {
    const carousel = carouselRef.current
    const item = carousel?.firstElementChild

    if (!carousel || !item) return

    const gap = Number.parseFloat(window.getComputedStyle(carousel).columnGap) || 0
    carousel.scrollBy({
      left: direction * (item.getBoundingClientRect().width + gap) * 2,
      behavior: 'smooth',
    })
  }

  return (
    <section id="Following" className="mt-5 mb-7" aria-label="Following">
      <div className="mx-4 mb-3 flex items-center justify-between">
        <h2 className="font-semibold text-zinc-100">Following</h2>


        <div className="flex gap-1">
          <button
            type="button"
            aria-label="Scroll to previous followed people"
            onClick={() => scrollCarousel(-1)}
            className="hidden lg:grid  h-8 w-8 place-items-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            aria-label="Scroll to next followed people"
            onClick={() => scrollCarousel(1)}
            className="hidden lg:grid  h-8 w-8 place-items-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            <ChevronRight size={18} />
          </button>
        </div>

      </div>







      <div
        ref={carouselRef}
        className="live-trade-container flex flex-nowrap items-start gap-5 overflow-x-auto px-4 pb-1 scroll-smooth snap-x snap-mandatory sm:gap-7"
      >
        <div className="flex w-16 shrink-0 snap-start flex-col items-center gap-2 sm:w-20">
          <button
            type="button"
            aria-label="Add to your story"
            className="relative block h-16 w-16 sm:h-20 sm:w-20"
          >
            <img
              src={personImage}
              alt=""
              className="h-full w-full rounded-full border-2 border-zinc-700 object-cover"
            />
            <span className="absolute -bottom-0.5 -right-0.5 grid h-7 w-7 place-items-center rounded-full border-[3px] border-[#09090b] bg-[#acca00] text-black">
              <Plus size={16} strokeWidth={3} />
            </span>
          </button>
          <span className="w-full truncate text-center text-xs font-medium text-zinc-300 sm:text-sm">Your story</span>
        </div>

        {following.map(({ id, name, image, live }) => (
          <div key={id} className="flex w-16 shrink-0 snap-start flex-col items-center gap-2 sm:w-20">
            <button type="button" aria-label={`View ${name}`} className="relative block h-16 w-16 sm:h-20 sm:w-20">
              <span
                className="block h-full w-full rounded-full p-[2px]"
                style={{ background: 'linear-gradient(135deg, #acca00 5%, #eab308 45%, #ef4444 75%, #ec4899 100%)' }}
              >
                <span className="block h-full w-full rounded-full border-2 border-[#09090b] bg-[#09090b] p-[2px]">
                  <img
                    src={image}
                    alt=""
                    className="h-full w-full rounded-full object-cover"
                  />
                </span>
              </span>
              {live && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1 rounded-sm border-2 border-[#09090b] bg-red-600 px-1.5 py-0.5 text-[9px] font-bold leading-none text-white">
                  LIVE
                </span>
              )}
            </button>
            <span className="w-full truncate text-center text-xs font-medium text-zinc-300 sm:text-sm">{name}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Following
