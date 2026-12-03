import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, Bookmark, Check, ChevronRight, Copy, MoreHorizontal, Send, Star, ThumbsDown, ThumbsUp } from "lucide-react"
import { productItems } from "../../assets/ProductDummyData"

const reviewItems = [
  {
    id: 1,
    name: "Alex Done",
    initials: "AD",
    date: "Yesterday",
    rating: 5,
    text: "Nice product. It looks exactly as described.",
    likes: 44,
    dislikes: 0,
    avatarClass: "bg-violet-100 text-violet-700",
  },
  {
    id: 2,
    name: "Dansky",
    initials: "D",
    date: "2 days ago",
    rating: 5,
    text: "Excellent quality. Really pleased with it.",
    likes: 30,
    dislikes: 0,
    avatarClass: "bg-sky-100 text-sky-700",
  },
  {
    id: 3,
    name: "Mizko UI",
    initials: "M",
    date: "4 days ago",
    rating: 4,
    text: "Good value and a great addition.",
    likes: 25,
    dislikes: 0,
    avatarClass: "bg-emerald-100 text-emerald-700",
  },
]

const productTabs = [
  { id: "details", label: "Details" },
  { id: "reviews", label: "Reviews" },
  { id: "discussion", label: "Discussion" },
]

const ProductDetails = ({ product }) => {
  const [comments, setComments] = useState([])
  const [commentText, setCommentText] = useState("")
  const [activeTab, setActiveTab] = useState("reviews")
  const [menuOpen, setMenuOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const [copyStatus, setCopyStatus] = useState("")
  const relatedProducts = productItems.filter((item) => item.id !== product.id).slice(0, 4)

  const submitComment = (event) => {
    event.preventDefault()
    const text = commentText.trim()

    if (!text) return

    setComments((currentComments) => [
      { id: Date.now(), text },
      ...currentComments,
    ])
    setCommentText("")
  }

  const copyProductLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopyStatus("Product link copied.")
    } catch {
      setCopyStatus("Could not copy the product link.")
    }
    setMenuOpen(false)
  }

  return (
    <section className="min-h-screen px-4 py-6 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            to="/auth/store"
            className="inline-flex items-center gap-2 rounded-lg py-2 text-sm text-zinc-300 transition hover:text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            Back to store
          </Link>

        </div>

        {copyStatus && (
          <p role="status" className="mb-4 text-right text-sm text-zinc-400">
            {copyStatus}
          </p>
        )}

        <div className="grid gap-8 md:grid-cols-2 md:items-start md:gap-8">
          <div className="product-media-frame relative mx-auto w-full max-w-[420px] overflow-hidden rounded-2xl bg-black md:sticky md:top-6 md:mx-0 md:h-[calc(100vh-3rem)] md:max-w-none">
            <img
              src={product.image}
              alt={product.title}
              className="size-full object-contain"
            />
            <div className="absolute right-3 top-3 z-10">
              <button
                type="button"
                aria-label="More product actions"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
                className="grid size-10 place-items-center rounded-full border border-white/20 bg-black/70 text-white shadow-lg backdrop-blur-sm transition hover:bg-black/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <MoreHorizontal size={20} aria-hidden="true" />
              </button>
              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Product actions"
                  className="absolute right-0 top-full z-20 mt-2 w-52 rounded-xl border border-white/15 bg-black/90 p-1 text-white shadow-xl backdrop-blur-sm"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setSaved((isSaved) => !isSaved)
                      setMenuOpen(false)
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-white/10"
                  >
                    <Bookmark size={16} aria-hidden="true" />
                    {saved ? "Remove from saved" : "Save product"}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={copyProductLink}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-white/10"
                  >
                    <Copy size={16} aria-hidden="true" />
                    Copy product link
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="min-w-0 py-1">
            <section aria-labelledby="product-heading">
              <p className="text-sm font-medium uppercase tracking-[0.16em] text-zinc-400">
                {product.category}
              </p>
              <h1 id="product-heading" className="mt-3 text-3xl font-semibold tracking-tight text-zinc-100 sm:text-4xl">
                {product.title}
              </h1>
              <p className="mt-4 text-2xl font-semibold text-zinc-100">
                ${product.price.toFixed(2)}
              </p>

              {saved && (
                <p className="mt-4 inline-flex items-center gap-2 text-sm text-emerald-400">
                  <Check size={16} aria-hidden="true" />
                  Saved to your products
                </p>
              )}
            </section>

            <div role="tablist" aria-label="Product information" className="mt-8 flex gap-7 border-b border-zinc-300">
              {productTabs.map((tab) => (
                <button
                  key={tab.id}
                  id={`${tab.id}-tab`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  aria-controls={`${tab.id}-panel`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`-mb-px border-b-2 px-0.5 pb-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 ${
                    activeTab === tab.id
                      ? "border-zinc-100 text-zinc-100"
                      : "border-transparent text-zinc-400 hover:text-zinc-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === "details" && (
              <section id="details-panel" role="tabpanel" aria-labelledby="details-tab" tabIndex={0} className="pt-6">
                <h2 className="text-lg font-semibold text-zinc-100">Description</h2>
                <p className="mt-2 leading-7 text-zinc-300">{product.description}</p>
                <dl className="mt-6 divide-y divide-zinc-800 border-y border-zinc-800">
                  <div className="flex justify-between gap-4 py-4 text-sm">
                    <dt className="text-zinc-400">Creator</dt>
                    <dd className="font-medium text-zinc-100">{product.seller}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-4 text-sm">
                    <dt className="text-zinc-400">Product type</dt>
                    <dd className="font-medium text-zinc-100">{product.format}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-4 text-sm">
                    <dt className="text-zinc-400">Category</dt>
                    <dd className="font-medium text-zinc-100">{product.category}</dd>
                  </div>
                </dl>
              </section>
            )}

            {activeTab === "reviews" && (
              <section id="reviews-panel" role="tabpanel" aria-labelledby="reviews-tab" tabIndex={0} className="pt-6">
                <div className="mb-5">
                  <h2 className="text-lg font-semibold text-zinc-100">Review List</h2>
                  <p className="mt-1 text-xs text-zinc-500">
                    Showing 1-{reviewItems.length} of {reviewItems.length} results
                  </p>
                </div>

                <div className="divide-y divide-zinc-200">
                  {reviewItems.map((review) => (
                    <article key={review.id} className="py-5 first:pt-0 last:pb-0">
                      <div className="flex gap-3">
                        <div
                          aria-hidden="true"
                          className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold ${review.avatarClass}`}
                        >
                          {review.initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-2">
                            <p className="text-sm font-semibold text-zinc-100">{review.name}</p>
                            <span className="text-xs text-zinc-400">{review.date}</span>
                          </div>
                          <div className="mt-1 flex gap-0.5" role="img" aria-label={`${review.rating} out of 5 stars`}>
                            {Array.from({ length: 5 }, (_, index) => (
                              <Star
                                key={index}
                                size={13}
                                aria-hidden="true"
                                className={index < review.rating ? "fill-amber-400 text-amber-400" : "text-zinc-300"}
                              />
                            ))}
                          </div>
                          <p className="mt-2 text-sm leading-6 text-zinc-300">{review.text}</p>
                          <div className="mt-3 flex items-center gap-4 text-xs text-zinc-500">
                            <button
                              type="button"
                              onClick={() => setActiveTab("discussion")}
                              className="transition hover:text-zinc-100"
                            >
                              Reply
                            </button>
                            <span className="inline-flex items-center gap-1">
                              <ThumbsUp size={13} aria-hidden="true" />
                              {review.likes}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <ThumbsDown size={13} aria-hidden="true" />
                              {review.dislikes}
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {activeTab === "discussion" && (
              <section id="discussion-panel" role="tabpanel" aria-labelledby="discussion-tab" tabIndex={0} className="pt-6">
                <div className="mb-5 flex items-baseline gap-2">
                  <h2 className="text-lg font-semibold text-zinc-100">Discussion</h2>
                  <span className="text-sm text-zinc-500">{comments.length}</span>
                </div>

                <form onSubmit={submitComment} className="flex flex-col gap-3">
                  <label htmlFor="product-comment" className="sr-only">
                    Write a comment
                  </label>
                  <textarea
                    id="product-comment"
                    value={commentText}
                    onChange={(event) => setCommentText(event.target.value)}
                    placeholder="Add a comment..."
                    rows={3}
                    className="min-h-24 w-full resize-y rounded-xl border border-zinc-300 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-zinc-600"
                  />
                  <button
                    type="submit"
                    disabled={!commentText.trim()}
                    className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl bg-zinc-100 px-4 text-sm font-medium text-zinc-950 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send size={16} aria-hidden="true" />
                    Post comment
                  </button>
                </form>

                <div className="mt-6 space-y-4">
                  {comments.length > 0 ? comments.map((comment) => (
                    <article key={comment.id} className="border-b border-zinc-200 py-4">
                      <p className="text-sm font-semibold text-zinc-100">You</p>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-zinc-300">{comment.text}</p>
                    </article>
                  )) : (
                    <p className="py-2 text-sm text-zinc-500">No comments yet. Start the conversation.</p>
                  )}
                </div>
              </section>
            )}
          </div>
        </div>

        <section aria-labelledby="related-products-heading" className="mt-14 border-t border-zinc-800 pt-8">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 id="related-products-heading" className="text-xl font-semibold text-zinc-100">
              Related products
            </h2>
            <Link
              to="/auth/store"
              className="inline-flex items-center gap-1 text-sm text-zinc-400 transition hover:text-zinc-100"
            >
              View store
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {relatedProducts.map((item) => (
              <Link
                key={item.id}
                to={`/auth/store/${item.id}`}
                className="group overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 transition hover:border-zinc-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                />
                <div className="p-3">
                  <p className="truncate text-sm font-medium text-zinc-100">{item.title}</p>
                  <p className="mt-1 text-sm text-zinc-400">${item.price.toFixed(2)}</p>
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
      <section className="grid min-h-[70vh] place-items-center px-4 text-center text-zinc-100">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100">Product not found</h1>
          <p className="mt-2 text-sm text-zinc-400">This product may have been removed or the link is incorrect.</p>
          <Link to="/auth/store" className="mt-5 inline-flex items-center gap-2 text-sm text-zinc-100 underline underline-offset-4">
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
