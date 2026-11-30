import { useState } from "react"
import { ChevronLeft, MoreHorizontal, Search, SlidersHorizontal } from "lucide-react"
import { Link } from "react-router-dom"
import aboutImage from "../../assets/About.jpg"
import desktopImage from "../../assets/Photos/Desktop.jpg"
import homeImage from "../../assets/Photos/Home.jpg"
import iPhoneImage from "../../assets/Photos/iPhone.jpg"
import iPhonesImage from "../../assets/Photos/iPhones.jpg"
import winnerImage from "../../assets/Photos/Winner.jpg"

const mediaItems = [
  { id: 1, title: "Modern home", image: homeImage, price: 250 },
  { id: 2, title: "Workspace setup", image: desktopImage, price: 450 },
  { id: 3, title: "Motivation", image: winnerImage, price: 25 },
  { id: 4, title: "Anime artwork", image: iPhoneImage, price: 35 },
  { id: 5, title: "Tech collection", image: iPhonesImage, price: 120 },
  { id: 6, title: "City view", image: aboutImage, price: 75 },
]

const priceRanges = [
  { value: "all", label: "Any price", min: 0, max: Infinity },
  { value: "under-50", label: "Under $50", min: 0, max: 50 },
  { value: "50-99", label: "$50 - $99", min: 50, max: 100 },
  { value: "100-249", label: "$100 - $249", min: 100, max: 250 },
  { value: "250-plus", label: "$250+", min: 250, max: Infinity },
]

const MyStore = ({ showNavigation = true }) => {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedPriceRange, setSelectedPriceRange] = useState("all")
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)
  const activeRange = priceRanges.find((range) => range.value === selectedPriceRange)
  const filteredItems = mediaItems.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.trim().toLowerCase())
    const matchesPrice = item.price >= activeRange.min && item.price < activeRange.max

    return matchesSearch && matchesPrice
  })

  return (
    <section className="min-h-screen px-4 pb-24 pt-7 text-[#8f8f8f] sm:px-8">
      <div className="mx-auto max-w-[750px]">
        {showNavigation && (
          <nav
            aria-label="Store navigation"
            className="sticky top-0 z-111 mb-6 flex flex-col gap-2 bg-white py-2 dark:bg-[#09090b]/95"
          >
            <div className="flex w-full items-center gap-3">
              <Link
                to="/auth"
                aria-label="Back to dashboard"
                className="grid size-10 shrink-0 place-items-center rounded-lg border border-[#e4e4e7] text-[#18181b] transition hover:bg-[#f4f4f5] dark:border-[#3f3f46] dark:text-[#f4f4f5] dark:hover:bg-[#27272a]"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </Link>

              <label className="hidden min-w-0 flex-1 items-center gap-2 rounded-lg border border-[#e4e4e7] bg-white px-3 text-[#71717a] md:flex dark:border-[#3f3f46] dark:bg-[#18181b] dark:text-[#a1a1aa]">
                <Search size={18} aria-hidden="true" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search your store"
                  aria-label="Search store items"
                  className="h-10 min-w-0 flex-1 bg-transparent text-sm text-[#18181b] outline-none placeholder:text-[#a1a1aa] dark:text-[#f4f4f5]"
                />
              </label>

              <label className="hidden shrink-0 items-center gap-2 rounded-lg border border-[#e4e4e7] bg-white px-3 text-[#52525b] md:flex dark:border-[#3f3f46] dark:bg-[#18181b] dark:text-[#d4d4d8]">
                <SlidersHorizontal size={16} aria-hidden="true" />
                <select
                  value={selectedPriceRange}
                  onChange={(event) => setSelectedPriceRange(event.target.value)}
                  aria-label="Filter by price range"
                  className="h-10 max-w-28 bg-transparent text-sm text-[#18181b] outline-none dark:text-[#f4f4f5]"
                >
                  {priceRanges.map((range) => (
                    <option key={range.value} value={range.value}>
                      {range.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="ml-auto flex items-center gap-2 md:hidden">
                <button
                  type="button"
                  aria-label="Toggle store search"
                  aria-expanded={mobileSearchOpen}
                  onClick={() => {
                    setMobileSearchOpen((isOpen) => !isOpen)
                    setMobileFilterOpen(false)
                  }}
                  className="grid size-10 place-items-center rounded-lg border border-[#e4e4e7] text-[#18181b] transition hover:bg-[#f4f4f5] dark:border-[#3f3f46] dark:text-[#f4f4f5] dark:hover:bg-[#27272a]"
                >
                  <Search size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Toggle price filter"
                  aria-expanded={mobileFilterOpen}
                  onClick={() => {
                    setMobileFilterOpen((isOpen) => !isOpen)
                    setMobileSearchOpen(false)
                  }}
                  className="grid size-10 place-items-center rounded-lg border border-[#e4e4e7] text-[#18181b] transition hover:bg-[#f4f4f5] dark:border-[#3f3f46] dark:text-[#f4f4f5] dark:hover:bg-[#27272a]"
                >
                  <SlidersHorizontal size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            {mobileSearchOpen && (
              <label className="flex w-full items-center gap-2 rounded-lg border border-[#e4e4e7] bg-white px-3 text-[#71717a] md:hidden dark:border-[#3f3f46] dark:bg-[#18181b] dark:text-[#a1a1aa]">
                <Search size={18} aria-hidden="true" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search your store"
                  aria-label="Search store items"
                  className="h-10 min-w-0 flex-1 bg-transparent text-sm text-[#18181b] outline-none placeholder:text-[#a1a1aa] dark:text-[#f4f4f5]"
                />
              </label>
            )}

            {mobileFilterOpen && (
              <label className="flex w-full items-center gap-2 rounded-lg border border-[#e4e4e7] bg-white px-3 text-[#52525b] md:hidden dark:border-[#3f3f46] dark:bg-[#18181b] dark:text-[#d4d4d8]">
                <SlidersHorizontal size={16} aria-hidden="true" />
                <select
                  value={selectedPriceRange}
                  onChange={(event) => setSelectedPriceRange(event.target.value)}
                  aria-label="Filter by price range"
                  className="h-10 w-full bg-transparent text-sm text-[#18181b] outline-none dark:text-[#f4f4f5]"
                >
                  {priceRanges.map((range) => (
                    <option key={range.value} value={range.value}>
                      {range.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </nav>
        )}

        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="relative overflow-hidden rounded-xl bg-[#f4f4f5] dark:bg-[#18181b]"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="block aspect-[3/4] w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-10 text-white"
                >
                  <div>
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="mt-1 text-sm">${item.price.toFixed(2)}</p>
                  </div>
                  <MoreHorizontal size={18} aria-hidden="true" />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-[#e4e4e7] px-4 py-10 text-center text-sm text-[#71717a] dark:border-[#3f3f46] dark:text-[#a1a1aa]">
            No store items match your search and price filter.
          </p>
        )}
      </div>
    </section>
  )
}

export default MyStore
