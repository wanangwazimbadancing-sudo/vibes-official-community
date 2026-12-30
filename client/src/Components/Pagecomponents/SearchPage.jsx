import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { Link } from "react-router-dom"
import { supabase } from "../../lib/supabase"

const categories = ["All", "Posts"]
const POST_FIELDS = "*, products(id, title, price, image_url)"

const SearchPage = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState("All")
  const [recentSearches, setRecentSearches] = useState([])
  const [searchResult, setSearchResult] = useState({ query: "", items: [], error: "" })
  const inputRef = useRef(null)
  const dialogRef = useRef(null)
  const normalizedQuery = query.trim()
  const searchLoading = Boolean(normalizedQuery && searchResult.query !== normalizedQuery)
  const visibleItems = searchResult.query === normalizedQuery
    ? searchResult.items
      .filter((item) => activeCategory === "All" || item.categoryType === activeCategory)
      .slice(0, 8)
    : []

  useEffect(() => {
    if (!isOpen || !normalizedQuery) return undefined

    let cancelled = false
    const timer = window.setTimeout(async () => {
      try {
        const escapedQuery = normalizedQuery.replace(/[\\%_]/g, "\\$&")
        const pattern = `%${escapedQuery}%`
        const [captionResult, categoryResult, usernameResult, displayNameResult] = await Promise.all([
          supabase.from("videos").select(POST_FIELDS)
            .ilike("caption", pattern).order("created_at", { ascending: false }).limit(20),
          supabase.from("videos").select(POST_FIELDS)
            .ilike("category", pattern).order("created_at", { ascending: false }).limit(20),
          supabase.from("public_profiles").select("id")
            .ilike("username", pattern).limit(20),
          supabase.from("public_profiles").select("id")
            .ilike("display_name", pattern).limit(20),
        ])
        const queryError = [captionResult, categoryResult, usernameResult, displayNameResult]
          .find((result) => result.error)?.error
        if (queryError) throw queryError

        const creatorIds = [...new Set([
          ...usernameResult.data.map(({ id }) => id),
          ...displayNameResult.data.map(({ id }) => id),
        ])]
        const creatorPostsResult = creatorIds.length
          ? await supabase.from("videos").select(POST_FIELDS)
            .in("owner_id", creatorIds).order("created_at", { ascending: false }).limit(20)
          : { data: [], error: null }
        if (creatorPostsResult.error) throw creatorPostsResult.error

        const postsById = new Map([
          ...captionResult.data,
          ...categoryResult.data,
          ...creatorPostsResult.data,
        ].map((post) => [post.id, post]))
        const posts = [...postsById.values()]
        const ownerIds = [...new Set(posts.map((post) => post.owner_id))]
        const ownersResult = ownerIds.length
          ? await supabase.from("public_profiles").select("id, username, display_name, avatar_url")
            .in("id", ownerIds)
          : { data: [], error: null }
        if (ownersResult.error) throw ownersResult.error

        const ownersById = new Map(ownersResult.data.map((owner) => [owner.id, owner]))
        const items = posts
          .map((post) => {
            const owner = ownersById.get(post.owner_id)
            const ownerName = owner?.display_name || owner?.username
            return {
              ...post,
              owner,
              categoryType: "Posts",
              title: post.caption?.trim() || (post.media_type === "image" ? "Photo post" : "Video post"),
              description: [post.category, ownerName].filter(Boolean).join(" · "),
            }
          })
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, 8)

        if (!cancelled) setSearchResult({ query: normalizedQuery, items, error: "" })
      } catch (searchError) {
        console.error("Failed to search posts", searchError)
        if (!cancelled) setSearchResult({
          query: normalizedQuery,
          items: [],
          error: "Unable to search posts right now.",
        })
      }
    }, 250)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [isOpen, normalizedQuery])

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

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-[#fff]/1  sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="platform-search-heading"
        className="h-full w-full max-w-2xl  overflow-y-auto lg:rounded-2xl shadow-lg border border-zinc-200   bg-white/95 backdrop-blur-sm text-neutral-900  dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 sm:max-h-[min(90dvh,42rem)]"
      >


        <form onSubmit={handleSubmit} role="search" className="flex items-center px-5 pt-4">
          <ChevronLeft  onClick={onClose} className="text-gray-700 mr-2" size={19} aria-hidden="true" />
          <label className="flex w-full h-11 items-center gap-3 rounded-sm  px-4 border border-zinc-200">
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search posts by caption, category, or creator"
              aria-label="Search posts by caption, category, or creator"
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
          ) : !normalizedQuery ? (
            <p className="rounded-2xl bg-[#e9e9e9] px-4 py-8 text-center text-sm text-neutral-600 dark:bg-zinc-800 dark:text-zinc-300">
              Search posts by caption, category, or creator.
            </p>
          ) : searchLoading ? (
            <p role="status" className="px-3 py-6 text-center text-sm text-neutral-500">
              Searching posts…
            </p>
          ) : searchResult.error ? (
            <p role="alert" className="px-3 py-6 text-center text-sm text-red-600">
              {searchResult.error}
            </p>
          ) : visibleItems.length > 0 ? (
            <ul className="max-h-[min(48vh,400px)] space-y-1 overflow-y-auto">
              {visibleItems.map((item) => (
                <li key={item.id}>
                  <Link
                    to={`/post/${item.id}`}
                    onClick={() => {
                      rememberSearch(query || item.title)
                      onClose()
                    }}
                    className="flex min-w-0 items-center gap-3 rounded-xl  px-3 py-2.5 transition hover:bg-neutral-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-500 dark:bg-zinc-900 dark:hover:bg-zinc-800"
                  >
                    {item.media_type === "image" ? (
                      <img
                        src={item.image_urls?.[0] || item.video_url}
                        alt=""
                        className="size-10 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <video
                        src={item.video_url}
                        poster={item.cover_url || undefined}
                        muted
                        playsInline
                        preload="metadata"
                        aria-hidden="true"
                        className="size-10 shrink-0 rounded-lg bg-zinc-200 object-cover"
                      />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{item.title}</span>
                      <span className="mt-0.5 block truncate text-xs text-neutral-500 dark:text-zinc-400">
                        {item.description}
                      </span>
                    </span>
                    <ChevronRight size={18} aria-hidden="true" className="text-neutral-400 dark:text-zinc-500" />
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
