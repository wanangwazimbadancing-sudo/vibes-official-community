import { useState } from "react"
import {ArrowLeft,ArrowUpDown,LayoutGrid,List,MoreHorizontal,SlidersHorizontal,X,
} from "lucide-react"
import { Link } from "react-router-dom"
import { productItems } from "../../assets/ProductDummyData"
import{maximumCatalogPrice,priceRanges} from "../../assets/StoreDummyData"


const categories = [...new Set(productItems.map((item) => item.category))]

const MyStore = ({ showNavigation = true }) => {
  const [minimumPrice, setMinimumPrice] = useState(0)
  const [maximumPrice, setMaximumPrice] = useState(maximumCatalogPrice)
  const [selectedCategories, setSelectedCategories] = useState([])
  const [sortOrder, setSortOrder] = useState("relevance")
  const [viewMode, setViewMode] = useState("grid")
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  const matchingPriceRange = priceRanges.find(
    (range) => range.min === minimumPrice && range.max === maximumPrice,
  )
  const priceRangeValue = matchingPriceRange?.value ?? "custom"
  const filteredItems = productItems
    .filter((item) => (
      item.price >= minimumPrice
      && item.price <= maximumPrice
      && (selectedCategories.length === 0 || selectedCategories.includes(item.category))
    ))
    .sort((first, second) => {
      if (sortOrder === "price-low") return first.price - second.price
      if (sortOrder === "price-high") return second.price - first.price
      if (sortOrder === "name") return first.title.localeCompare(second.title)
      return 0
    })

  const setPriceRange = (value) => {
    const range = priceRanges.find((item) => item.value === value)
    if (!range) return
    setMinimumPrice(range.min)
    setMaximumPrice(range.max)
  }

  const toggleCategory = (category) => {
    setSelectedCategories((currentCategories) => (
      currentCategories.includes(category)
        ? currentCategories.filter((item) => item !== category)
        : [...currentCategories, category]
    ))
  }

  const clearFilters = () => {
    setSelectedCategories([])
    setMinimumPrice(0)
    setMaximumPrice(maximumCatalogPrice)
  }

  const activeFilters = [
    ...selectedCategories.map((category) => ({ id: category, label: category })),
    ...(minimumPrice > 0 || maximumPrice < maximumCatalogPrice
      ? [{ id: "price", label: `$${minimumPrice} - $${maximumPrice}` }]
      : []),
  ]

  const removeFilter = (filterId) => {
    if (filterId === "price") {
      setMinimumPrice(0)
      setMaximumPrice(maximumCatalogPrice)
      return
    }
    setSelectedCategories((currentCategories) =>
      currentCategories.filter((category) => category !== filterId),
    )
  }

  return (
    <section className="min-h-screen px-1 pb-2 text-[#8f8f8f] sm:px-1 md:bg-white md:text-neutral-900 dark:md:bg-[#09090b] dark:md:text-neutral-100">
      <div className="mx-auto max-w-[700px] md:hidden">
        {showNavigation && (
          <nav
            aria-label="Store navigation"
            className="sticky top-0 z-30 mb-2 flex flex-col gap-5 bg-white py-2 dark:bg-[#09090b]"
          >
            <div className="flex w-full items-center gap-3">
              <Link
                to="/auth"
                aria-label="Back to dashboard"
                className="lg:hidden md:inline dark:border-[#3f3f46] dark:text-[#f4f4f5] dark:hover:bg-[#27272a]"
              >
                <ArrowLeft size={20} aria-hidden="true" />
              </Link>

              <p className="lg:hidden md:inline">Store</p>

              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Toggle price filter"
                  aria-expanded={mobileFilterOpen}
                  onClick={() => setMobileFilterOpen((isOpen) => !isOpen)}
                  className="grid size-10 place-items-center text-[#18181b] transition hover:bg-[#f4f4f5] dark:text-[#f4f4f5] dark:hover:bg-[#27272a]"
                >
                  <ArrowUpDown size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            {mobileFilterOpen && (
              <label className="flex w-full items-center gap-2 rounded-lg border border-[#e4e4e7] bg-white px-3 text-[#52525b] dark:border-[#3f3f46] dark:bg-[#18181b] dark:text-[#d4d4d8]">
                <SlidersHorizontal size={16} aria-hidden="true" />
                <select
                  value={priceRangeValue}
                  onChange={(event) => setPriceRange(event.target.value)}
                  aria-label="Filter by price range"
                  className="h-10 w-full bg-transparent text-sm text-[#18181b] outline-none dark:text-[#f4f4f5]"
                >
                  {priceRanges.map((range) => (
                    <option key={range.value} value={range.value} disabled={range.value === "custom"}>
                      {range.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </nav>
        )}

        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-2 gap-1">
            {filteredItems.map((item) => (
              <Link
                key={item.id}
                to={`/auth/store/${item.id}`}
                aria-label={`View ${item.title}`}
                className="relative overflow-hidden rounded-lg bg-[#f4f4f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white dark:bg-[#18181b]"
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
              </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-[#e4e4e7] px-4 py-10 text-center text-sm text-[#71717a] dark:border-[#3f3f46] dark:text-[#a1a1aa]">
            No store items match these filters.
          </p>
        )}
      </div>

      <div className="mx-auto hidden max-w-[1600px] px-5 py-5 md:block lg:px-8">
        <div className="grid gap-6 md:grid-cols-[170px_minmax(0,1fr)] lg:grid-cols-[210px_minmax(0,1fr)]">
          <aside className="sticky top-4 self-start  p-5" aria-label="Product filters">
            <div className="mb-5 flex items-center justify-between ">
              <h1 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">Filters</h1>
              {activeFilters.length > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                >
                  Reset
                </button>
              )}
            </div>

            <fieldset className=" pb-5">
              <legend className="mb-3 text-sm font-medium text-neutral-800 dark:text-neutral-200">Category</legend>
              <div className="space-y-2.5">
                {categories.map((category) => (
                  <label key={category} className="flex cursor-pointer items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(category)}
                      onChange={() => toggleCategory(category)}
                      className="size-3.5 accent-neutral-900 dark:accent-neutral-200"
                    />
                    <span>{category}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className=" py-5">
              <legend className="mb-3 text-sm font-medium text-neutral-800 dark:text-neutral-200">Price</legend>
              <div className="space-y-4">
                <label className="block text-xs text-neutral-500 dark:text-neutral-400">
                  Minimum: <span className="font-medium text-neutral-800 dark:text-neutral-200">${minimumPrice}</span>
                  <input
                    type="range"
                    min="0"
                    max={maximumCatalogPrice}
                    step="5"
                    value={minimumPrice}
                    onChange={(event) => setMinimumPrice(Math.min(Number(event.target.value), maximumPrice))}
                    aria-label="Minimum product price"
                    className="mt-2 block w-full accent-neutral-900 dark:accent-neutral-200"
                  />
                </label>
                <label className="block text-xs text-neutral-500 dark:text-neutral-400">
                  Maximum: <span className="font-medium text-neutral-800 dark:text-neutral-200">${maximumPrice}</span>
                  <input
                    type="range"
                    min="0"
                    max={maximumCatalogPrice}
                    step="5"
                    value={maximumPrice}
                    onChange={(event) => setMaximumPrice(Math.max(Number(event.target.value), minimumPrice))}
                    aria-label="Maximum product price"
                    className="mt-2 block w-full accent-neutral-900 dark:accent-neutral-200"
                  />
                </label>
                <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
                  <span>${minimumPrice.toFixed(2)}</span>
                  <span>${maximumPrice.toFixed(2)}</span>
                </div>
              </div>
            </fieldset>

          </aside>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-md text-neutral-500 dark:text-neutral-400" aria-live="polite">
                Store
              </p>
              <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">


                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                  className={`grid size-8 place-items-center rounded-md ${viewMode === "grid" ? "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100" : "text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"}`}
                >
                  <LayoutGrid size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                  className={`grid size-8 place-items-center rounded-md ${viewMode === "list" ? "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100" : "text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"}`}
                >
                  <List size={17} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="live-trade-container mt-4 flex min-h-8 flex-wrap items-center gap-2 overflow-x-auto pb-2">
              {activeFilters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => removeFilter(filter.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-600 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  {filter.label}
                  <X size={12} aria-hidden="true" />
                </button>
              ))}
              {activeFilters.length > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs text-neutral-600 underline underline-offset-2 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                >
                  Clear all
                </button>
              )}
            </div>

            {filteredItems.length > 0 ? (
              <ul className={viewMode === "grid" ? "grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3" : "grid grid-cols-1 gap-4"}>
                {filteredItems.map((item) => (
                  <li key={item.id} className="min-w-0">
                    <article className={viewMode === "list" ? "group flex gap-4 rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-900" : "group min-w-0"}>
                      <div className={viewMode === "list" ? "relative w-40 shrink-0 overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-900" : "relative overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-900"}>
                        <Link to={`/auth/store/${item.id}`} aria-label={`View ${item.title}`}>
                          <img
                            src={item.image}
                            alt={item.title}
                            className={`w-full object-cover transition duration-300 group-hover:scale-[1.02] ${viewMode === "grid" ? "aspect-[4/3]" : "aspect-[4/3] h-full"}`}
                          />
                        </Link>
                      </div>
                      <div className={viewMode === "list" ? "min-w-0 flex-1 py-1" : "pt-2.5"}>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400">{item.category}</p>
                        <Link
                          to={`/auth/store/${item.id}`}
                          className="mt-1 block truncate text-sm font-medium text-neutral-900 hover:underline dark:text-neutral-100"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-1 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                          ${item.price.toFixed(2)}
                        </p>
                        {viewMode === "list" && (
                          <p className="mt-2 line-clamp-2 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                            {item.description}
                          </p>
                        )}
                        <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">{item.format}</p>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-neutral-200 px-4 py-10 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                No products match these filters.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default MyStore
