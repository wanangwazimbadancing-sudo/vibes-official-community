import { useEffect, useRef, useState } from "react"
import { Compass, Radio, Search, Store, X } from "lucide-react"
import { Link } from "react-router-dom"
import { mobileNavigationItems } from "../../assets/NavDummyData"
import { liveTrades } from "../../assets/LiveTradeData"
import { productItems } from "../../assets/ProductDummyData"
import { storeData } from "../../assets/StoreDummyData"

const categories = ["All", "Products", "Stores", "Live", "Pages"]

const searchItems = [
  ...productItems.map((product) => ({
    id: `product-${product.id}`,
    category: "Products",
    title: product.title,
    description: `${product.category} · $${product.price.toFixed(2)}`,
    keywords: `${product.description} ${product.seller}`,
    image: product.image,
    to: `/auth/store/${product.id}`,
  })),
  ...storeData.map((store) => ({
    id: `store-${store.id}`,
    category: "Stores",
    title: store.name,
    description: `${store.location} · ${store.description}`,
    keywords: store.description,
    image: store.img,
    to: "/auth/store",
  })),
  ...liveTrades.map((trade) => ({
    id: `live-${trade.id}`,
    category: "Live",
    title: trade.host,
    description: `${trade.viewers.toLocaleString()} watching · Live trade`,
    keywords: "live trade stream",
    to: `/auth/live/${trade.id}`,
  })),
  ...mobileNavigationItems.map((page) => ({
    id: `page-${page.to}`,
    category: "Pages",
    title: page.label,
    description: "Platform page",
    keywords: page.label,
    to: page.to,
  })),
]

const SearchPage = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState("All")
  const [recentSearches, setRecentSearches] = useState([])
  const inputRef = useRef(null)
  const dialogRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    inputRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== "Tab") return

      const focusableElements = dialogRef.current?.querySelectorAll(
        'a[href], button:not(:disabled), input:not(:disabled)',
      )
      if (!focusableElements?.length) return

      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen, onClose])

  const matchingItems = searchItems.filter((item) => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory
    const searchableText = `${item.title} ${item.description} ${item.keywords}`.toLowerCase()
    const matchesQuery = searchableText.includes(query.trim().toLowerCase())

    return matchesCategory && matchesQuery
  })

  const visibleItems = query.trim() ? matchingItems.slice(0, 8) : matchingItems.slice(0, 5)

  const rememberSearch = (searchTerm) => {
    const normalizedTerm = searchTerm.trim()
    if (!normalizedTerm) return

    setRecentSearches((searches) => [
      normalizedTerm,
      ...searches.filter((search) => search !== normalizedTerm),
    ].slice(0, 5))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    rememberSearch(query)
  }

  const resultIcon = (category) => {
    if (category === "Stores") return <Store size={18} aria-hidden="true" />
    if (category === "Live") return <Radio size={18} aria-hidden="true" />
    return <Compass size={18} aria-hidden="true" />
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="platform-search-heading"
        className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-xl overflow-y-auto rounded-2xl border border-neutral-200 bg-white text-neutral-900 shadow-2xl dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 sm:max-h-[min(90dvh,42rem)]"
      >
        <div className="flex items-center justify-between gap-4 px-5 pt-5">
          <div>
            <h2 id="platform-search-heading" className="text-lg font-semibold">
              Search items
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="grid size-9 shrink-0 place-items-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-500 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:outline-zinc-400"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} role="search" className="px-5 pt-4">
          <label className="flex h-11 items-center gap-3 rounded-sm bg-neutral-200 px-4 shadow-sm focus-within:border-neutral-400 dark:bg-zinc-800 dark:focus-within:border-zinc-500">
            <Search size={18} className="shrink-0 text-neutral-500 dark:text-zinc-400" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search anything on Vibes"
              aria-label="Search products, stores, live trades, and pages"
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400 dark:placeholder:text-zinc-500"
            />
          </label>
        </form>

        <div className="live-trade-container mt-4 flex gap-2 overflow-x-auto px-5 pb-1">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
              className={`shrink-0 rounded-full px-3.5 py-2 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-500 ${
                activeCategory === category
                  ? "bg-neutral-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="px-5 pb-5 pt-4">
          <div className="mb-2 flex items-center justify-between">
            {!query.trim() && recentSearches.length > 0 && (
              <button
                type="button"
                onClick={() => setRecentSearches([])}
                className="text-xs text-neutral-500 underline-offset-2 hover:text-neutral-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Clear
              </button>
            )}
          </div>

          {!query.trim() && recentSearches.length > 0 ? (
            <ul className="space-y-1 rounded-2xl bg-[#e9e9e9] p-2 dark:bg-zinc-800">
              {recentSearches.map((search) => (
                <li key={search} className="flex items-center gap-2 rounded-xl bg-white px-3 py-1 dark:bg-zinc-900">
                  <button
                    type="button"
                    onClick={() => setQuery(search)}
                    className="min-w-0 flex-1 truncate py-2 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-500"
                  >
                    {search}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecentSearches((searches) => searches.filter((item) => item !== search))}
                    aria-label={`Remove ${search} from recent searches`}
                    className="grid size-7 shrink-0 place-items-center rounded-full text-neutral-500 hover:bg-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-500 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : visibleItems.length > 0 ? (
            <ul className="max-h-[min(48vh,400px)] space-y-1 overflow-y-auto">
              {visibleItems.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.to}
                    onClick={() => {
                      rememberSearch(query || item.title)
                      onClose()
                    }}
                    className="flex min-w-0 items-center gap-3 rounded-xl bg-white px-3 py-2.5 transition hover:bg-neutral-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-500 dark:bg-zinc-900 dark:hover:bg-zinc-800"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{item.title}</span>
                      <span className="mt-0.5 block truncate text-xs text-neutral-500 dark:text-zinc-400">
                        {item.description}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-neutral-400 dark:text-zinc-500">{item.category}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl bg-[#e9e9e9] px-4 py-8 text-center text-sm text-neutral-600 dark:bg-zinc-800 dark:text-zinc-300">
              No matches found. Try another search or category.
            </p>
          )}
        </div>
      </section>
    </div>
  )
}

export default SearchPage
