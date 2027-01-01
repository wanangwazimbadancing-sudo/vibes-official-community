import {ArrowLeft,Heart,ShoppingBag,SlidersHorizontal,X} from "lucide-react"
import { Link, useLocation } from "react-router-dom"
import { useEffect, useState } from "react"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../lib/AuthContext"
import CardGridSkeleton from "../../Components/Loaders/CardGridSkeleton"


const categoryLabels = {
  "Home and lifestyle": "Home",
  Technology: "Tech",
  Lifestyle: "Lifestyle",
  "Art and design": "Design",
  Photography: "Photo",
  Hoodie: "Hoodie",
}
const formatPrice = (item) => `K ${Number(item.price).toLocaleString()}`

const MyStore = ({ showNavigation = true, profileView = false }) => {

  const { user } = useAuth()
  const location = useLocation()
const [products, setProducts] = useState([])
const [loadedProductsUserId, setLoadedProductsUserId] = useState(null)
const [productsError, setProductsError] = useState("")
const [selectedCategories, setSelectedCategories] = useState([])
const [minimumPrice, setMinimumPrice] = useState(0)
const [priceLimit, setMaximumPrice] = useState(null)

const categories = [...new Set(products.map((item) => item.category))]
const maximumCatalogPrice = Math.ceil(Math.max(0, ...products.map((p) => p.price)) / 5) * 5
const maximumPrice = priceLimit ?? maximumCatalogPrice
const productsLoading = Boolean(user?.id && loadedProductsUserId !== user.id)

useEffect(() => {
  if (!user?.id) return

  let cancelled = false
  const loadProducts = async () => {
    try {
      const { data, error } = await supabase.from("stores")
        .select("products(*)").eq("owner_id", user.id).maybeSingle()
      if (error) throw error
      if (cancelled) return
      setProductsError("")
      setProducts((data?.products ?? []).map((product) => ({ ...product, image: product.image_url })))
    } catch (error) {
      if (cancelled) return
      console.error("Failed to load store products", error)
      setProductsError("Unable to load store products.")
    } finally {
      if (!cancelled) setLoadedProductsUserId(user.id)
    }
  }
  loadProducts()

  return () => {
    cancelled = true
  }
}, [user?.id])



  const [likedProducts, setLikedProducts] = useState(() => new Set())

  const filteredItems = products.filter((item) => (
    item.price >= minimumPrice
    && item.price <= maximumPrice
    && (selectedCategories.length === 0 || selectedCategories.includes(item.category))
  ))

  const toggleCategory = (category) => {
    setSelectedCategories((currentCategories) => (
      currentCategories.includes(category)
        ? currentCategories.filter((item) => item !== category)
        : [...currentCategories, category]
    ))
  }

  const toggleProductLike = (productId) => {
    setLikedProducts((currentLikedProducts) => {
      const nextLikedProducts = new Set(currentLikedProducts)
      if (nextLikedProducts.has(productId)) {
        nextLikedProducts.delete(productId)
      } else {
        nextLikedProducts.add(productId)
      }
      return nextLikedProducts
    })
  }

  const resetFilters = () => {
    setSelectedCategories([])
    setMinimumPrice(0)
    setMaximumPrice(null)
  }

  const activeFilters = [
    ...selectedCategories,
    ...(minimumPrice > 0 || maximumPrice < maximumCatalogPrice
      ? [`Price range: ${minimumPrice} - ${maximumPrice}`]
      : []),
  ]

  return (
    <section
      className={
        profileView
          ? "w-full bg-white px-4 pb-8 pt-6 text-[#111] sm:px-6"
          : "min-h-screen bg-[#fafafa] px-4 pb-8 pt-3 text-[#111] sm:px-6 md:bg-white"
      }
    >
      <div className={`mx-auto w-full ${profileView ? "max-w-6xl" : "max-w-[760px]"}`}>
        {showNavigation && (
          <nav
            aria-label="Store navigation"
            className="sticky top-0 z-40 -mx-4 flex h-14 items-center justify-between gap-3 border-b border-black/[0.04] bg-[#fafafa]/95 px-4 backdrop-blur md:hidden"
          >
            <div className="flex items-center gap-3">
              <Link
                to="/"
                aria-label="Back to dashboard"
                className="grid size-9 place-items-center rounded-full text-[#171717] transition hover:bg-[#ededed]"
              >
                <ArrowLeft size={19} aria-hidden="true" />
              </Link>
              <h1 className="text-base font-semibold">Store</h1>
            </div>
            <PriceFilter
              className="md:hidden"
              minimumPrice={minimumPrice}
              maximumPrice={maximumPrice}
              maximumCatalogPrice={maximumCatalogPrice}
              onMinimumChange={(value) => setMinimumPrice(Math.min(value, maximumPrice))}
              onMaximumChange={(value) => setMaximumPrice(Math.max(value, minimumPrice))}
              onReset={resetFilters}
            />
          </nav>
        )}

        {!profileView && (
          <Link
            to="/upload"
            state={{ postType: "product", backgroundLocation: location }}
            className="my-3 inline-flex min-h-11 items-center justify-center rounded-xl bg-black px-4 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            Add a product
          </Link>
        )}

        <div className="sticky top-14 z-30 -mx-2 flex items-center gap-2 border-b border-black/[0.04] bg-[#fafafa]/95 px-2 py-2 backdrop-blur md:top-0 md:bg-white/95">
          <div
            role="group"
            aria-label="Filter products by category"
            className="live-trade-container flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-1"
          >
            {categories.map((category) => {
              const isSelected = selectedCategories.includes(category)

              return (
                <button
                  key={category}
                  type="button"
                  aria-label={`Filter by ${category}`}
                  aria-pressed={isSelected}
                  title={category}
                  onClick={() => toggleCategory(category)}
                  className={`inline-flex h-12 shrink-0 items-center gap-2 rounded-full px-4 text-sm transition-colors ${
                    isSelected
                      ? "bg-black text-white"
                      : "text-[#777] hover:bg-[#ededed] hover:text-black"
                  }`}
                >
                  <span>{categoryLabels[category] ?? category}</span>
                </button>
              )
            })}
          </div>

          <PriceFilter
            className="hidden md:block"
            minimumPrice={minimumPrice}
            maximumPrice={maximumPrice}
            maximumCatalogPrice={maximumCatalogPrice}
            onMinimumChange={(value) => setMinimumPrice(Math.min(value, maximumPrice))}
            onMaximumChange={(value) => setMaximumPrice(Math.max(value, minimumPrice))}
            onReset={resetFilters}
          />
        </div>

        <div className="mt-3 flex min-h-8 items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {activeFilters.map((filter) => (
              <span
                key={filter}
                className="inline-flex items-center gap-1 rounded-full bg-[#eeeeee] px-2.5 py-1 text-[11px] text-[#555]"
              >
                {filter}
                <button
                  type="button"
                  onClick={() => {
                    if (filter.startsWith("Price range:")) {
                      setMinimumPrice(0)
                      setMaximumPrice(maximumCatalogPrice)
                    } else {
                      toggleCategory(filter)
                    }
                  }}
                  aria-label={`Remove ${filter} filter`}
                  className="grid size-4 place-items-center rounded-full hover:bg-[#ddd]"
                >
                  <X size={11} aria-hidden="true" />
                </button>
              </span>
            ))}
            {activeFilters.length > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[11px] text-[#666] underline underline-offset-2 hover:text-black"
              >
                Clear all
              </button>
            )}
          </div>
        </div>

        {productsLoading ? (
          <CardGridSkeleton
            label="store products"
            className="mt-2 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4"
          />
        ) : productsError ? (
          <p role="alert" className="py-12 text-center text-sm text-red-600">
            {productsError}
          </p>
        ) : filteredItems.length > 0 ? (
          <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4">
            {filteredItems.map((item) => (
              <li key={item.id} className="min-w-0">
                <article className="group min-w-0">
                  <div className="group/image relative aspect-square overflow-hidden rounded-[10px] bg-white">
                    <Link
                      to={`/store/${item.id}`}
                      aria-label={`View ${item.title}, ${formatPrice(item)}`}
                      className="block h-full w-full"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </Link>
                    <button
                      type="button"
                      aria-label={`${likedProducts.has(item.id) ? "Unlike" : "Like"} ${item.title}`}
                      aria-pressed={likedProducts.has(item.id)}
                      onClick={() => toggleProductLike(item.id)}
                      className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-md bg-white text-[#000] shadow-sm opacity-100 transition hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f02525] sm:opacity-0 sm:group-hover/image:opacity-100 sm:group-focus-within/image:opacity-100"
                    >
                      <Heart
                        size={20}
                        strokeWidth={1.5}
                        fill={likedProducts.has(item.id) ? "currentColor" : "none"}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                  <Link to={`/store/${item.id}`} className="block pt-2">
                    <h2 className="truncate text-[15px] font-medium leading-5 text-[#171717]">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-[15px] font-semibold leading-5 text-[#171717]">
                      {formatPrice(item)}
                    </p>
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        ) : (
          <div role="status" className="mx-auto flex w-full max-w-xl flex-col items-center pt-10 sm:pt-14">
            <div aria-hidden="true" className="relative mb-8 flex h-28 w-56 items-center justify-center">
              <span className="absolute left-5 top-6 grid size-16 -rotate-12 place-items-center rounded-2xl border border-zinc-200 bg-white text-zinc-400 shadow-sm">
                <ShoppingBag size={25} strokeWidth={1.5} />
              </span>
              <span className="absolute right-5 top-6 grid size-16 rotate-12 place-items-center rounded-2xl border border-zinc-200 bg-white text-zinc-400 shadow-sm">
                <ShoppingBag size={25} strokeWidth={1.5} />
              </span>
              <span className="relative z-10 grid size-24 place-items-center rounded-2xl border-4 border-white bg-[#f5f5f5] text-zinc-700 shadow-md">
                <ShoppingBag size={38} strokeWidth={1.4} />
              </span>
            </div>
            <p className="w-full bg-[#f5f5f5] px-4 py-10 text-center text-sm text-[#666]">
              No products match these filters.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

const PriceFilter = ({
  className,
  minimumPrice,
  maximumPrice,
  maximumCatalogPrice,
  onMinimumChange,
  onMaximumChange,
  onReset,
}) => (
  <details className={`group relative shrink-0 ${className}`}>
    <summary
      aria-label="Price filters"
      className="grid size-10 cursor-pointer list-none place-items-center rounded-full text-[#555] transition hover:bg-[#ededed] hover:text-black [&::-webkit-details-marker]:hidden"
    >
      <SlidersHorizontal size={19} aria-hidden="true" />
    </summary>
    <div className="absolute right-0 top-12 z-30 w-64 rounded-xl border border-[#e5e5e5] bg-white p-4 shadow-lg">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Price range</h2>
        <button
          type="button"
          onClick={onReset}
          className="text-xs text-[#666] underline underline-offset-2 hover:text-black"
        >
          Reset
        </button>
      </div>
      <label className="block text-xs text-[#666]">
        Minimum: <span className="font-medium text-black">{minimumPrice}</span>
        <input
          type="range"
          min="0"
          max={maximumCatalogPrice}
          step="5"
          value={minimumPrice}
          onChange={(event) => onMinimumChange(Number(event.target.value))}
          aria-label="Minimum product price"
          className="mt-2 block w-full accent-black"
        />
      </label>
      <label className="mt-4 block text-xs text-[#666]">
        Maximum: <span className="font-medium text-black">{maximumPrice}</span>
        <input
          type="range"
          min="0"
          max={maximumCatalogPrice}
          step="5"
          value={maximumPrice}
          onChange={(event) => onMaximumChange(Number(event.target.value))}
          aria-label="Maximum product price"
          className="mt-2 block w-full accent-black"
        />
      </label>
    </div>
  </details>
)

export default MyStore
