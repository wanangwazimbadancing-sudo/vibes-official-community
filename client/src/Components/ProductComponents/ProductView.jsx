import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import {
  ArrowLeft,
  ChevronRight,
  Download,
  Share2,
} from "lucide-react"
import { productItems } from "../../assets/ProductDummyData"
import { productTabs, reviewItems } from "../../assets/ProductDummy"

const formatPrice = (item) => (
  item.currency === "TL"
    ? `${item.price.toFixed(2)} TL`
    : `$${item.price.toFixed(2)}`
)
const visibleProductTabs = productTabs.filter((tab) => tab.id !== "discussion")

const ProductDetails = ({ product }) => {
  const [activeTab, setActiveTab] = useState("details")
  const [actionStatus, setActionStatus] = useState("")
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] ?? "")
  const [isAddedToCart, setIsAddedToCart] = useState(false)
  const hasSizes = Boolean(product.sizes?.length)
  const relatedProducts = productItems.filter((item) => item.id !== product.id).slice(0, 4)

  const shareProduct = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.title,
          text: `Check out ${product.title}`,
          url: window.location.href,
        })
      } else {
        await navigator.clipboard.writeText(window.location.href)
        setActionStatus("Product link copied.")
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        setActionStatus("Could not share this product.")
      }
    }
  }

  const downloadName = product.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")

  return (
    <section className="min-h-screen bg-white px-4 py-4 text-[#171717] sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4">
          <Link
            to="/store"
            className="inline-flex items-center gap-2 rounded-lg py-2 text-sm text-[#737373] transition hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            Back to store
          </Link>
        </div>

        <div className="grid gap-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-10 lg:gap-14">
          <div className="relative mx-auto w-full max-w-[500px] md:sticky md:top-6 md:self-start">
            <div className="relative aspect-[0.88/1] overflow-hidden rounded-xl bg-[#f7f7f7]">
              <img
                src={product.image}
                alt={product.title}
                className="size-full object-contain"
              />
              <div className="absolute right-3 top-3 flex gap-2">
                <button
                  type="button"
                  onClick={shareProduct}
                  aria-label="Share product"
                  className="grid size-10 place-items-center rounded-full bg-white/90 text-[#171717] shadow-sm transition hover:bg-white"
                >
                  <Share2 size={17} aria-hidden="true" />
                </button>
                {!hasSizes && (
                  <a
                    href={product.image}
                    download={downloadName}
                    onClick={() => setActionStatus(`${product.title} download started.`)}
                    aria-label={`Download ${product.title}`}
                    className="grid size-10 place-items-center rounded-full bg-white/90 text-[#171717] shadow-sm transition hover:bg-white"
                  >
                    <Download size={17} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="min-w-0 py-1 md:py-0">
            <section aria-labelledby="product-heading">
              <h1
                id="product-heading"
                className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-[#111] sm:text-[32px]"
              >
                {product.title}
              </h1>
              <p className="mt-1 text-[15px] text-[#8b8b8b]">{product.category}</p>
              <p className="mt-4 text-[24px] font-semibold leading-tight text-[#111]">
                {formatPrice(product)}
              </p>
              <p className="mt-4 max-w-xl text-[15px] leading-6 text-[#333]">
                {product.description}
              </p>
              {!hasSizes && <p className="mt-2 text-sm text-[#777]">{product.format}</p>}

              {hasSizes && (
                <fieldset className="mt-6">
                  <legend className="sr-only">Choose a size</legend>
                  <div className="flex flex-wrap gap-3">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={selectedSize === size}
                        onClick={() => {
                          setSelectedSize(size)
                          setIsAddedToCart(false)
                        }}
                        className={`grid h-12 min-w-14 place-items-center border px-4 text-sm font-medium transition ${
                          selectedSize === size
                            ? "border-black bg-black text-white"
                            : "border-[#ededed] bg-white text-[#171717] hover:border-[#999]"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              {hasSizes ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsAddedToCart(true)
                    setActionStatus(`${product.title} (${selectedSize}) added to cart.`)
                  }}
                  className="mt-6 flex h-12 w-full items-center justify-center rounded-[4px] bg-black px-5 text-sm font-medium text-white transition hover:bg-[#292929] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                >
                  {isAddedToCart ? "Added to cart" : "Add to cart"}
                </button>
              ) : (
                <a
                  href={product.image}
                  download={downloadName}
                  onClick={() => setActionStatus(`${product.title} download started.`)}
                  className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-[4px] bg-black px-5 text-sm font-medium text-white transition hover:bg-[#292929] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                >
                  <Download size={16} aria-hidden="true" />
                  Download product
                </a>
              )}

              {product.measurements && (
                <section className="mt-8">
                  <h2 className="text-base font-semibold text-[#171717]">Diehards</h2>
                  <p className="mt-2 text-sm leading-5 text-[#333]">
                    Measurements may vary by 1–2 cm.
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-5 text-[#333]">
                    {product.measurements.map(({ size, chest, length }) => (
                      <li key={size}>
                        {size}: {chest} cm x {length} cm
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {actionStatus && (
                <p role="status" aria-live="polite" className="mt-3 text-sm text-[#666]">
                  {actionStatus}
                </p>
              )}
            </section>

            <div
              role="tablist"
              aria-label="Product information"
              className="mt-8 flex gap-6 overflow-x-auto border-b border-[#e5e5e5]"
            >
              {visibleProductTabs.map((tab) => (
                <button
                  key={tab.id}
                  id={`${tab.id}-tab`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  aria-controls={`${tab.id}-panel`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`-mb-px shrink-0 border-b-2 px-0.5 pb-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-black ${
                    activeTab === tab.id
                      ? "border-black text-black"
                      : "border-transparent text-[#8a8a8a] hover:text-black"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === "details" && (
              <section
                id="details-panel"
                role="tabpanel"
                aria-labelledby="details-tab"
                tabIndex={0}
                className="pt-6"
              >
                <h2 className="text-base font-semibold text-[#171717]">Product details</h2>
                <p className="mt-2 text-sm leading-6 text-[#444]">{product.description}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-5 text-[#444]">
                  <li>Creator: {product.seller}</li>
                  <li>Format: {product.format}</li>
                  <li>Category: {product.category}</li>
                </ul>
              </section>
            )}

            {activeTab === "reviews" && (
              <section
                id="reviews-panel"
                role="tabpanel"
                aria-labelledby="reviews-tab"
                tabIndex={0}
                className="pt-6"
              >
                <h2 className="mb-4 text-base font-semibold text-[#171717]">Reviews</h2>
                <div className="divide-y divide-[#ededed]">
                  {reviewItems.map((review) => (
                    <article key={review.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex gap-3">
                        <div
                          aria-hidden="true"
                          className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold ${review.avatarClass}`}
                        >
                          {review.initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-2">
                            <p className="text-sm font-semibold text-[#171717]">{review.name}</p>
                            <span className="text-xs text-[#8a8a8a]">{review.date}</span>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-[#555]">{review.text}</p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>

        <section aria-labelledby="related-products-heading" className="mt-14 border-t border-[#e5e5e5] pt-8">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 id="related-products-heading" className="text-xl font-semibold text-[#171717]">
              Related products
            </h2>
            <Link
              to="/store"
              className="inline-flex items-center gap-1 text-sm text-[#777] transition hover:text-black"
            >
              View store
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {relatedProducts.map((item) => (
              <Link
                key={item.id}
                to={`/store/${item.id}`}
                className="group min-w-0 overflow-hidden rounded-xl bg-[#f7f7f7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="aspect-square w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                />
                <div className="bg-white py-2">
                  <p className="truncate text-sm font-medium text-[#171717]">{item.title}</p>
                  <p className="mt-1 text-sm text-[#555]">{formatPrice(item)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </section>
  )
}

const ProductView = () => {
  const { productId } = useParams()
  const product = productItems.find((item) => String(item.id) === productId)

  if (!product) {
    return (
      <section className="grid min-h-[70vh] place-items-center bg-white px-4 text-center">
        <div>
          <h1 className="text-2xl font-semibold text-[#171717]">Product not found</h1>
          <p className="mt-2 text-sm text-[#737373]">
            This product may have been removed or the link is incorrect.
          </p>
          <Link
            to="/store"
            className="mt-5 inline-flex items-center gap-2 text-sm text-[#171717] underline underline-offset-4"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to store
          </Link>
        </div>
      </section>
    )
  }

  return <ProductDetails key={product.id} product={product} />
}

export default ProductView
