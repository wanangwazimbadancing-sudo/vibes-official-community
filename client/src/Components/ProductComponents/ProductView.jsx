import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import {ArrowLeft,ChevronRight,Download,Heart,Share,ShoppingBag} from "lucide-react"
import { formatProductPrice, productItems } from "../../assets/ProductDummyData"
import { productTabs } from "../../assets/ProductDummy"
import { supabase } from "../../lib/supabase"
import PageLoader from "../Loaders/PageLoader"
import PagenotFound from "../AlertComponents/PagenotFound"
import FailureAlert from "../AlertComponents/FailureAlert"
import MessageButton from "../MessageButton"

const visibleProductTabs = productTabs.filter((tab) => tab.id !== "discussion")

const ProductDetails = ({ product }) => {
  const [activeTab, setActiveTab] = useState("details")
  const [actionStatus, setActionStatus] = useState("")
  const [actionStatusIsError, setActionStatusIsError] = useState(false)
  const [isOwner, setIsOwner] = useState(false)
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] ?? "")
  const [isAddedToCart, setIsAddedToCart] = useState(false)
  const [isAddingToCart, setIsAddingToCart] = useState(false)
  const [isLiked, setIsLiked] = useState(false)
  const hasSizes = Boolean(product.sizes?.length)
  const relatedProducts = productItems.filter((item) => item.id !== product.id).slice(0, 4)
  const productPrice = product.isStoreProduct
    ? `K ${Number(product.price).toLocaleString()}`
    : formatProductPrice(product)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) =>
      setIsOwner(data.session?.user.id === product.stores?.owner_id))
  }, [product])

  const deleteProduct = async () => {
    if (!window.confirm("Delete this product?")) return
    const { error } = await supabase.from("products").delete().eq("id", product.id)
    if (error) return setActionStatus(error.message)

    // remove the photo only if it was uploaded just for this product
    const path = product.image_url?.split("/videos/")[1]
    if (path?.includes("/product-")) await supabase.storage.from("videos").remove([path])
    window.location.assign("/store")
  }

  const addToCart = async () => {
    setActionStatus("")
    setActionStatusIsError(false)
    setIsAddingToCart(true)
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      if (sessionError) throw sessionError
      if (!session?.user?.id) throw new Error("Please log in to add this product to your cart.")

      const { error } = await supabase.from("cart_items")
        .insert({ user_id: session.user.id, product_id: product.id })
      if (error && error.code !== "23505") throw error

      setIsAddedToCart(true)
      setActionStatus(`${product.title} added to cart.`)
    } catch (error) {
      setActionStatus(error.message || "Unable to add this product to your cart.")
      setActionStatusIsError(true)
    } finally {
      setIsAddingToCart(false)
    }
  }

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
        setActionStatusIsError(false)
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        setActionStatus("Could not share this product.")
        setActionStatusIsError(true)
      }
    }
  }

  const downloadName = product.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")

  return (
    <section className="min-h-screen bg-white px-4 py-4 text-[#171717] sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg py-2 text-sm text-[#737373] transition hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            Back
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
                  onClick={() => setIsLiked((liked) => !liked)}
                  aria-label={`${isLiked ? "Unlike" : "Like"} product`}
                  aria-pressed={isLiked}
                  className={`grid size-10 place-items-center rounded-md bg-white/90 shadow-sm transition hover:bg-white ${
                    isLiked ? "text-rose-600" : "text-[#171717]"
                  }`}
                >
                  <Heart
                    size={17}
                    fill={isLiked ? "currentColor" : "none"}
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  onClick={shareProduct}
                  aria-label="Share product"
                  className="grid size-10 place-items-center rounded-md bg-white/90 text-[#171717] shadow-sm transition hover:bg-white"
                >
                  <Share size={17} aria-hidden="true" />
                </button>
                {!hasSizes && (
                  <a
                    href={product.image}
                    download={downloadName}
                    onClick={() => {
                      setActionStatus(`${product.title} download started.`)
                      setActionStatusIsError(false)
                    }}
                    aria-label={`Download ${product.title}`}
                    className="grid size-10 place-items-center rounded-md bg-white/90 text-[#171717] shadow-sm transition hover:bg-white"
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
              <p className="mt-4 text-[24px] font-semibold leading-tight text-[#111]">{productPrice}</p>
              <MessageButton userId={product.stores?.owner_id} className="mt-3" />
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
                    setActionStatusIsError(false)
                  }}
                  className="mt-6 flex h-12 w-full items-center justify-center rounded-[4px] bg-black px-5 text-sm font-medium text-white transition hover:bg-[#292929] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                >
                  {isAddedToCart ? "Added to cart" : "Add to cart"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={addToCart}
                  disabled={isAddingToCart}
                  className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-[4px] bg-black px-5 text-sm font-medium text-white transition hover:bg-[#292929] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ShoppingBag size={16} aria-hidden="true" />
                  {isAddingToCart ? "Adding..." : isAddedToCart ? "Added to cart" : "Add to cart"}
                </button>
              )}

              {actionStatus && (
                <p
                  role={actionStatusIsError ? "alert" : "status"}
                  className={`mt-2 text-sm ${actionStatusIsError ? "text-red-600" : "text-zinc-600"}`}
                >
                  {actionStatus}
                </p>
              )}
              {isAddedToCart && !hasSizes && (
                <Link to="/cart" className="mt-2 inline-block text-sm font-medium underline underline-offset-2">
                  View cart
                </Link>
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


            </section>

            {isOwner && (
              <button type="button" onClick={deleteProduct}
                className="mt-3 h-12 w-full rounded-[4px] border border-red-200 text-sm font-medium text-red-600">
                Delete product
              </button>
            )}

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
                  <p className="mt-1 text-sm text-[#555]">{formatProductPrice(item)}</p>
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
  const [product, setProduct] = useState(null)
  const [loadedProductId, setLoadedProductId] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const loading = loadedProductId !== productId
  const error = loadError?.productId === productId ? loadError.message : ""

  useEffect(() => {
    let cancelled = false
    const loadProduct = async () => {
      try {
        const { data, error } = await supabase.from("products")
          .select("*, stores(name, owner_id)")
          .eq("id", productId)
          .maybeSingle()
        if (error) throw error

        const storeProduct = data
          ? {
              ...data,
              image: data.image_url,
              format: "Physical product",
              seller: "Vibes Creator",
              description: data.description || "",
              isStoreProduct: true,
            }
          : null
        const item = storeProduct
          || productItems.find((candidate) => String(candidate.id) === productId)

        if (!cancelled) setProduct(item || null)
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load product", error)
          setLoadError({ productId, message: "Unable to load this product." })
        }
      } finally {
        if (!cancelled) setLoadedProductId(productId)
      }
    }

    loadProduct()
    return () => {
      cancelled = true
    }
  }, [productId])

  if (loading) {
    return <PageLoader />
  }

  if (error) {
    return (<>
          <FailureAlert message={error} />
          <PagenotFound />
          </>)
  }

  if (!product) {
    return (
      <section className="grid min-h-[70vh] place-items-center bg-white px-4 text-center">
        <div>
          <h1 className="text-2xl font-semibold text-[#171717]">Product not found</h1>
          <p className="mt-2 text-sm text-[#737373]">
            This product may have been removed or the link is incorrect.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-2 text-sm text-[#171717] underline underline-offset-4"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back
          </Link>
        </div>
      </section>
    )
  }

  return <ProductDetails key={product.id} product={product} />
}

export default ProductView
