import { useEffect, useId, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { AtSign, Store, Video, X } from "lucide-react"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../lib/AuthContext"
import { useAuthModal } from "../../lib/AuthModalContext"
import { useFollow } from "../../lib/useFollow"
import MessageButton from "../../Components/MessageButton"
import VideoThumbnail from "../../Components/VideoThumbnail"

const PublicProfile = ({ isModal = false, onClose }) => {
  const { profileId } = useParams()
  const dialogTitleId = useId()
  const { user } = useAuth()
  const { openAuthModal } = useAuthModal()
  const follow = useFollow(profileId, Boolean(profileId))
  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [products, setProducts] = useState([])
  const [activeTab, setActiveTab] = useState("posts")
  const [loadedProfileId, setLoadedProfileId] = useState(null)
  const [error, setError] = useState("")
  const [storeError, setStoreError] = useState("")
  const loading = loadedProfileId !== profileId

  useEffect(() => {
    if (!isModal) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.()
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isModal, onClose])

  useEffect(() => {
    let cancelled = false

    const loadProfile = async () => {
      const [profileResult, postsResult, storeResult] = await Promise.all([
        supabase.from("public_profiles").select("*").eq("id", profileId).maybeSingle(),
        supabase.from("videos").select("*").eq("owner_id", profileId).order("created_at", { ascending: false }),
        supabase.from("stores").select("id, products(*)").eq("owner_id", profileId).maybeSingle(),
      ])
      if (profileResult.error) throw profileResult.error
      if (postsResult.error) throw postsResult.error

      if (!cancelled) {
        setProfile(profileResult.data)
        setPosts(postsResult.data ?? [])
        setError("")
        if (storeResult.error) {
          console.error("Failed to load public profile store", storeResult.error)
          setStoreError("Unable to load this user's store.")
        } else {
          setProducts((storeResult.data?.products ?? []).map((product) => ({
            ...product,
            image: product.image_url,
          })))
          setStoreError("")
        }
      }
    }

    loadProfile()
      .catch((loadError) => {
        console.error("Failed to load public profile", loadError)
        if (!cancelled) setError("Unable to load this profile.")
      })
      .finally(() => {
        if (!cancelled) setLoadedProfileId(profileId)
      })

    return () => {
      cancelled = true
    }
  }, [profileId])

  const profileContent = loading ? (
        <div role="status" aria-label="Loading profile" className="animate-pulse">
          <div className="mx-auto size-28 rounded-full bg-zinc-200" />
          <div className="mx-auto mt-4 h-6 w-40 rounded bg-zinc-200" />
          <div className="mx-auto mt-3 h-4 w-28 rounded bg-zinc-100" />
        </div>
      ) : error ? (
        <p role="alert" className="py-12 text-center text-sm text-red-600">{error}</p>
      ) : !profile ? (
        <p role="status" className="py-12 text-center text-sm text-zinc-500">Profile not found.</p>
      ) : (
        <>
          <section
            aria-label="Profile summary"
            className="mx-auto flex max-w-[900px] flex-col items-center text-center lg:flex-row lg:items-start lg:gap-6 lg:text-left"
          >
            <img
              src={profile.avatar_url || "/logo.svg"}
              alt={profile.avatar_url ? `${profile.display_name || profile.username} profile photo` : "Profile"}
              className="mx-auto size-28 rounded-full border border-zinc-200 object-cover lg:ml-64 lg:mr-0 lg:mt-6 lg:shrink-0"
            />
            <div className="mt-4 text-left lg:mt-8 lg:flex-1">
              <h2 className="text-2xl font-semibold">
                {profile.display_name || profile.username || "Profile"}
              </h2>
              
              {profile.username && <p className="mt-1 text-sm text-zinc-500"><AtSign className="inline-block size-4" />{profile.username}</p>}
              
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <MessageButton userId={profileId} />
                {!follow.isOwn && (
                  <button
                    type="button"
                    aria-label={`${follow.following ? "Unfollow" : "Follow"} ${profile.display_name || profile.username || "user"}`}
                    aria-pressed={follow.following}
                    onClick={() =>
                      user ? follow.toggle() : openAuthModal("login")
                    }
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                      follow.following
                        ? "border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                        : "bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
                    }`}
                  >
                    {follow.following ? "Following" : "Follow"}
                  </button>
                )}
              </div>
              {profile.bio && <p className="mt-3 text-sm text-zinc-700">{profile.bio}</p>}
              <div className="mx-auto mt-6 grid max-w-sm grid-cols-2 py-3">
                <ProfileStat value={profile.followers_count ?? 0} label="Followers" />
                <ProfileStat value={profile.subscribers_count ?? 0} label="Subscribers" />
              </div>
            </div>
          </section>

          <div
            role="tablist"
            aria-label="Profile content"
            className="mx-auto mt-2 grid max-w-xl grid-cols-2 border-b border-zinc-200"
          >
            {[
              { id: "posts", label: "Posts", Icon: Video },
              { id: "store", label: "Store", Icon: Store },
            ].map(({ id, label, Icon }) => {
              const isSelected = activeTab === id
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-label={label}
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(id)}
                  className={`relative grid h-14 place-items-center transition ${
                    isSelected ? "text-zinc-900" : "text-zinc-400 hover:text-zinc-700"
                  }`}
                >
                  <Icon size={22} aria-hidden="true" />
                  {isSelected && <span className="absolute bottom-0 h-[3px] w-7 rounded-full bg-black" />}
                </button>
              )
            })}
          </div>

          <section
            role="tabpanel"
            aria-label={activeTab === "posts" ? "Posts" : "Store"}
            className="mx-auto mt-4 max-w-xl"
          >
            {activeTab === "posts" && (posts.length ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
                {posts.map((post) => <PublicPost key={post.id} post={post} />)}
              </div>
            ) : (
              <p className="py-12 text-center text-sm text-zinc-500">No posts yet.</p>
            ))}
            {activeTab === "store" && (storeError ? (
              <p role="alert" className="py-12 text-center text-sm text-red-600">{storeError}</p>
            ) : products.length ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
                {products.map((product) => <PublicProduct key={product.id} product={product} />)}
              </div>
            ) : (
              <p className="py-12 text-center text-sm text-zinc-500">No products yet.</p>
            ))}
          </section>
        </>
      )

  if (isModal) {
    return (
      <div
        className="fixed inset-0 z-[12000] flex items-center justify-center bg-black/50 p-3 sm:p-6"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose?.()
        }}
      >
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby={dialogTitleId}
          className="relative w-full max-w-[900px] overflow-hidden rounded-xl bg-white shadow-2xl"
        >
          <h2 id={dialogTitleId} className="sr-only">Profile view</h2>
          <button
            type="button"
            aria-label="Close profile view"
            onClick={onClose}
            className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-white/90 text-zinc-700 shadow hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-900"
          >
            <X size={20} aria-hidden="true" />
          </button>
          <div className="max-h-[92vh] overflow-y-auto px-4 pb-10 pt-5 text-zinc-900">
            {profileContent}
          </div>
        </section>
      </div>
    )
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-[900px] bg-white px-4 pb-10 pt-5 text-zinc-900">
      {profileContent}
    </main>
  )
}

const ProfileStat = ({ value, label }) => (
  <div className="flex flex-col items-center text-center">
    <p className="text-lg font-semibold">{Number(value ?? 0).toLocaleString()}</p>
    <p className="mt-1 text-xs text-zinc-500">{label}</p>
  </div>
)

const PublicPost = ({ post }) => {
  const isImage = post.media_type === "image"
  const mediaUrl = isImage ? post.image_urls?.[0] || post.video_url : post.video_url
  const title = post.caption || (isImage ? "Photo post" : "Video post")

  return (
    <Link
      to={`/post/${post.id}`}
      state={{ fromProfile: true }}
      aria-label={`View ${title}`}
      className="relative aspect-square overflow-hidden rounded-xl bg-zinc-100"
    >
      {isImage ? (
        <img src={mediaUrl} alt={title} className="size-full object-cover" />
      ) : (
        <VideoThumbnail
          src={mediaUrl}
          poster={post.cover_url || undefined}
          className="size-full object-cover"
        />
      )}
      {!isImage && (
        <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-1 text-xs text-white">
          Video
        </span>
      )}
    </Link>
  )
}

const PublicProduct = ({ product }) => (
  <Link to={`/store/${product.id}`} className="min-w-0">
    <div className="aspect-square overflow-hidden rounded-xl bg-zinc-100">
      <img src={product.image} alt={product.title} className="size-full object-cover" />
    </div>
    <h3 className="mt-2 truncate text-xs font-medium text-zinc-900">{product.title}</h3>
    <p className="mt-0.5 truncate text-[11px] text-zinc-500">
      K {Number(product.price).toLocaleString()}
    </p>
  </Link>
)

export default PublicProfile
