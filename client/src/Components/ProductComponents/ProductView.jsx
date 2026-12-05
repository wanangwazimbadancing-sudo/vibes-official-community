import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, ChevronRight,  Download, HandshakeIcon, Menu, Send, Share2, UserMinus, UserPlus, X } from "lucide-react"
import { productItems } from "../../assets/ProductDummyData"
import { reviewItems,productTabs,Comments} from "../../assets/ProductDummy"


const ProductDetails = ({ product }) => {
  const [comments, setComments] = useState(Comments);
  const [commentText, setCommentText] = useState("")
  const [activeTab, setActiveTab] = useState("reviews")
  const [menuOpen, setMenuOpen] = useState(false)
  const [joined, setJoined] = useState(false)
  const [actionStatus, setActionStatus] = useState("")
  const relatedProducts = productItems.filter((item) => item.id !== product.id).slice(0, 4)

  const submitComment = (event) => {
    event.preventDefault()
    const text = commentText.trim()

    if (!text) return

    setComments((currentComments) => [
      ...currentComments,
      {
        id: Date.now(),
        author: "You",
        initials: "YO",
        avatarClass: "bg-zinc-100 text-zinc-900",
        text,
        time: "Just now",
        isMine: true,
      },
    ])
    setCommentText("")
  }

  const toggleCampaignMembership = () => {
    const willJoin = !joined
    setJoined(willJoin)
    setActionStatus(
      willJoin
        ? `You joined the ${product.title} campaign.`
        : `You left the ${product.title} campaign.`,
    )
    if (willJoin) {
      setActiveTab("discussion")
    } else if (activeTab === "discussion") {
      setActiveTab("reviews")
    }
    setMenuOpen(false)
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
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        setActionStatus("Could not share this product.")
      }
    }
    setMenuOpen(false)
  }

  return (
    <section className="min-h-screen px-4 py-6 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link to="/auth/store" className="inline-flex items-center gap-2 rounded-lg py-2 text-sm text-zinc-300 transition hover:text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500"><ArrowLeft size={18} aria-hidden="true" /> Back to store</Link>

        </div>



        <div className="grid gap-8 md:grid-cols-2 md:items-start md:gap-8">
          <div className="product-media-frame relative mx-auto w-full max-w-[420px] max-h-[220px] overflow-hidden rounded-2xl bg-black md:sticky md:top-6 md:mx-0 md:h-[calc(100vh-3rem)] md:max-w-none">
            <img
              src={product.image}
              alt={product.title}
              className="size-full object-cover"
            />

            <div className="absolute right-3 top-5 z-10 ">
                       <div
                  role="menu"
                  aria-label="Product actions"
                  className="absolute right-4 top-full z-20 mt-2 flex gap-2 "
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={shareProduct}
                    className="grid  place-items-center p-2.5 text-sm rounded-md bg-[#fff] dark:bg-[#000] text-[#000] dark:text-[#fff] shadow-xl backdrop-blur-sm "
                  >
                    <Share2 size={16} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      toggleCampaignMembership()
                    }}
                    className="grid  place-items-center p-2.5 text-sm rounded-md bg-[#fff] dark:bg-[#000] text-[#000] dark:text-[#fff]  shadow-xl backdrop-blur-sm"
                  >
                    {joined ? (<UserMinus size={16} aria-hidden="true" />) : (<UserPlus size={16} aria-hidden="true" />)}
                  </button>
                  <a
                    role="menuitem"
                    href={product.image}
                    download={`${product.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                    onClick={() => {
                      setActionStatus(`${product.title} download started.`)
                      setMenuOpen(false)
                    }}
                    className="grid  place-items-center p-2.5 text-sm rounded-md bg-[#fff] dark:bg-[#000] text-[#000] dark:text-[#fff]   shadow-xl backdrop-blur-sm "
                  >
                    <Download size={16} aria-hidden="true" />
                  </a>
                </div>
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

              {joined && (
                <p className="mt-4 grid place-items-center w-[60px] h-[25px]  text-sm bg-[#844d00]  text-[#fff]">
                  joined
                </p>
              )}
            </section>

            <div role="tablist" aria-label="Product information" className="mt-8 flex gap-7 border-b border-[#d2d1d1]">
              {productTabs.map((tab) => (
                <button
                  key={tab.id}
                  id={`${tab.id}-tab`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  aria-disabled={tab.id === "discussion" && !joined}
                  aria-label={tab.id === "discussion" && !joined ? "Discussion (join the campaign to unlock)" : undefined}
                  aria-controls={`${tab.id}-panel`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`-mb-px border-b-2 px-0.5 pb-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 ${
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
                  <h2 className="text-lg font-semibold text-zinc-100 mb-5">Review List</h2>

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

                          <p className="mt-2 text-sm leading-6 text-zinc-300">{review.text}</p>
                          <div className="mt-3 flex items-center gap-4 text-xs text-zinc-500">
                            <button type="button" onClick={() => setActiveTab("discussion")}> Reply </button>

                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {activeTab === "discussion" && !joined && (
              <section id="discussion-panel" role="tabpanel" aria-labelledby="discussion-tab" tabIndex={0} className="mt-6  p-4">
                <h2 className="font-semibold text-zinc-100">Join the campaign to join the discussion</h2>
                <p className="mt-1 text-sm leading-6 text-zinc-400">
                  Campaign members can take part in the product discussion.
                </p>
                <button
                  type="button"
                  onClick={toggleCampaignMembership}
                  className="mt-4 inline-flex h-10 items-center justify-center gap-2 bg-[#000] dark:bg-[#fff] text-[#fff] dark:text-[#000] px-4 text-sm font-medium"
                >
                  <HandshakeIcon size={16} aria-hidden="true" />
                  Join campaign
                </button>
              </section>
            )}

            {activeTab === "discussion" && joined && (
              <section id="discussion-panel" role="tabpanel" aria-labelledby="discussion-tab" tabIndex={0} className="pt-6">
                <div className="overflow-hidden ">
                  <header className="flex items-center justify-between  px-4 py-4">
                    <div>
                      <h2 className="text-sm font-semibold text-zinc-100">Campaign chat</h2>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
                        <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                        {comments.length + 8} members active
                      </p>
                    </div>
                  </header>

                  <div aria-live="polite" className="max-h-[360px] space-y-5 overflow-y-auto px-4 py-5">
                    {comments.map((comment) => (
                      <article key={comment.id} className={`flex gap-3 ${comment.isMine ? "flex-row-reverse" : ""}`}>
                        <div
                          aria-hidden="true"
                          className={`grid size-8 shrink-0 place-items-center rounded-full text-[10px] font-semibold ${comment.avatarClass}`}
                        >
                          {comment.initials}
                        </div>
                        <div className={`max-w-[78%] ${comment.isMine ? "items-end text-right" : ""}`}>
                          <div className={`mb-1.5 flex items-baseline gap-2 ${comment.isMine ? "justify-end" : ""}`}>
                            <p className="text-xs font-semibold text-zinc-200">{comment.author}</p>
                            <time className="text-[10px] text-zinc-500">{comment.time}</time>
                          </div>
                          <p className={`whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-left text-sm leading-6 ${
                            comment.isMine
                              ? "rounded-br-md bg-zinc-100 text-zinc-900"
                              : "rounded-bl-md border border-zinc-800 bg-zinc-900 text-zinc-200"
                          }`}>
                            {comment.text}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>

                  <form onSubmit={submitComment} className="border-t border-zinc-800 p-3">
                    <div className="flex items-end gap-2 rounded-xl  bg-zinc-900 px-3 py-2 focus-within:border-zinc-500">
                      <textarea
                        id="product-comment"
                        value={commentText}
                        onChange={(event) => setCommentText(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" && !event.shiftKey) {
                            event.preventDefault()
                            if (commentText.trim()) {
                              event.currentTarget.form?.requestSubmit()
                            }
                          }
                        }}
                        placeholder="Write a message..."
                        aria-label="Chat message"
                        rows="1"
                        className="max-h-28 min-h-10 flex-1 resize-none bg-transparent px-1 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
                      />
                      <button
                        type="submit"
                        disabled={!commentText.trim()}
                        aria-label="Send message"
                        className="mb-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-900 transition  disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Send size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </form>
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
