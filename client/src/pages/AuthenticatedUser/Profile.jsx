import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Heart, MoreVertical, Play, ShoppingBag, Store, Video } from "lucide-react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../lib/AuthContext"
import ViewProfile from "./ViewProfile"
import PageLoader from "../../Components/Loaders/PageLoader"
import CardGridSkeleton from "../../Components/Loaders/CardGridSkeleton"
import DeletePostButton from "../../Components/LiveTradeComponents/LiveTradeViewer/DeletePostButton"
import VideoThumbnail from "../../Components/VideoThumbnail"

const profileTabs = [
  { id: "videos", label: "Videos", Icon: Video },
  { id: "store", label: "Store", Icon: Store },
  { id: "favorites", label: "Favorites", Icon: Heart },
]

const toggleSetValue = (setValues, value) => {
  setValues((current) => {
    const next = new Set(current)
    if (next.has(value)) next.delete(value)
    else next.add(value)
    return next
  })
}

const Profile = () => {
  const { user } = useAuth()
  const location = useLocation()
  const { pathname } = location
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [loadedUserId, setLoadedUserId] = useState(null)
  const [photoModalOpen, setPhotoModalOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [activeProfileTab, setActiveProfileTab] = useState("videos")
  const [favoriteProductIds, setFavoriteProductIds] = useState(() => new Set())
  const [profilePosts, setProfilePosts] = useState([])
  const [loadedPostsUserId, setLoadedPostsUserId] = useState(null)
  const [postsError, setPostsError] = useState("")
  const [likedVideos, setLikedVideos] = useState([])
  const [loadedLikesUserId, setLoadedLikesUserId] = useState(null)
  const [likesError, setLikesError] = useState("")
  const [profileProducts, setProfileProducts] = useState([])
  const [loadedProductsUserId, setLoadedProductsUserId] = useState(null)
  const [productsError, setProductsError] = useState("")
  const mobileProfileMenuRef = useRef(null)
  const desktopProfileMenuRef = useRef(null)
  const isProfileHome = pathname === "/profile" || pathname === "/profile/"
  const profileLoading = Boolean(user?.id && loadedUserId !== user.id)
  const postsLoading = Boolean(user?.id && loadedPostsUserId !== user.id)
  const likesLoading = Boolean(user?.id && loadedLikesUserId !== user.id)
  const productsLoading = Boolean(user?.id && loadedProductsUserId !== user.id)
  const favoriteVideoIds = new Set(likedVideos.map((item) => item.id))
  const favoriteVideos = likedVideos
  const favoriteProducts = profileProducts.filter((item) => favoriteProductIds.has(item.id))

  useEffect(() => {
    if (!user?.id) return
    let cancelled = false
    supabase.from("users").select("*").eq("id", user.id).single()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) console.error(error)
        else setProfile(data)
        setLoadedUserId(user.id)
      })
      .catch((error) => {
        if (cancelled) return
        console.error(error)
        setLoadedUserId(user.id)
      })

    return () => {
      cancelled = true
    }
  }, [user?.id])

  useEffect(() => {
    if (!user?.id) return

    let cancelled = false
    const loadLikedVideos = async () => {
      try {
        const { data: likes, error: likesQueryError } = await supabase.from("likes")
          .select("post_id")
          .eq("user_id", user.id)
        if (likesQueryError) throw likesQueryError

        const postIds = [...new Set((likes ?? []).map((like) => like.post_id))]
        if (!postIds.length) {
          if (!cancelled) {
            setLikedVideos([])
            setLikesError("")
          }
          return
        }

        const { data: posts, error: postsQueryError } = await supabase.from("videos")
          .select("*")
          .in("id", postIds)
          .order("created_at", { ascending: false })
        if (postsQueryError) throw postsQueryError

        if (cancelled) return
        setLikedVideos(posts ?? [])
        setLikesError("")
      } catch (error) {
        if (cancelled) return
        console.error("Failed to load liked videos", error)
        setLikesError("Unable to load your liked videos.")
      } finally {
        if (!cancelled) setLoadedLikesUserId(user.id)
      }
    }

    loadLikedVideos()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  useEffect(() => {
    if (!user?.id) return

    let cancelled = false
    supabase.from("videos").select("*").eq("owner_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) throw error
        setPostsError("")
        setProfilePosts(data)
      })
      .catch((error) => {
        if (cancelled) return
        console.error(error)
        setPostsError("Unable to load your videos.")
      })
      .finally(() => {
        if (!cancelled) setLoadedPostsUserId(user.id)
      })

    return () => {
      cancelled = true
    }
  }, [user?.id])

  useEffect(() => {
    if (!user?.id) return

    let cancelled = false
    supabase.from("stores").select("id, products(*)").eq("owner_id", user.id).maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) throw error
        setProductsError("")
        setProfileProducts((data?.products ?? []).map((product) => ({
          ...product,
          image: product.image_url,
        })))
      })
      .catch((error) => {
        if (cancelled) return
        console.error(error)
        setProductsError("Unable to load store products.")
      })
      .finally(() => {
        if (!cancelled) setLoadedProductsUserId(user.id)
      })

    return () => {
      cancelled = true
    }
  }, [user?.id])

  useEffect(() => {
    if (!photoModalOpen) return
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setPhotoModalOpen(false)
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [photoModalOpen])

  useEffect(() => {
    if (!profileMenuOpen) return
    const handlePointerDown = (event) => {
      if (
        !mobileProfileMenuRef.current?.contains(event.target)
        && !desktopProfileMenuRef.current?.contains(event.target)
      ) {
        setProfileMenuOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setProfileMenuOpen(false)
    }
    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [profileMenuOpen])

  const toggleVideoLike = async (postId) => {
    if (!user?.id) return

    const isLiked = favoriteVideoIds.has(postId)
    try {
      const { error } = isLiked
        ? await supabase.from("likes").delete().eq("post_id", postId).eq("user_id", user.id)
        : await supabase.from("likes").insert({ post_id: postId, user_id: user.id })
      if (error && !(error.code === "23505" && !isLiked)) throw error

      if (isLiked) {
        setLikedVideos((current) => current.filter((item) => item.id !== postId))
      } else {
        const post = profilePosts.find((item) => item.id === postId)
        if (post) {
          setLikedVideos((current) => (
            current.some((item) => item.id === postId)
              ? current
              : [...current, post].sort((a, b) => (
                new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
              ))
          ))
        }
      }
      setLikesError("")
    } catch (error) {
      console.error("Failed to update video like", error)
      setLikesError("Unable to update liked videos.")
    }
  }

  const renderProfileMenu = (className) => profileMenuOpen && (
    <div role="menu" className={className}>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          setProfileMenuOpen(false)
          navigate("/profile/edit")
        }}
        className="w-full rounded-md px-3 py-2 text-left text-sm text-zinc-800 hover:bg-zinc-100"
      >
        Edit profile
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          setProfileMenuOpen(false)
          navigate("/profile/account/password")
        }}
        className="w-full rounded-md px-3 py-2 text-left text-sm text-zinc-800 hover:bg-zinc-100"
      >
        Settings
      </button>
      <Link
        to="/profile/account/security"
        role="menuitem"
        onClick={() => setProfileMenuOpen(false)}
        className="block rounded-md px-3 py-2 text-sm text-zinc-800 hover:bg-zinc-100"
      >
        Security
      </Link>
    </div>
  )

  return (
    <main
      className={`mx-auto min-h-[calc(100vh-82px)] w-full pb-8 md:min-h-screen md:pb-10 ${
        isProfileHome
          ? "max-w-none bg-white px-0 text-zinc-900"
          : "max-w-none bg-white px-0"
      }`}
    >
      {isProfileHome ? (
        <>
          <header
            ref={mobileProfileMenuRef}
            className="sticky top-0 z-40 flex h-12 items-center justify-between border-b border-zinc-100 bg-white px-4 md:hidden"
          >
            <h1 className="text-sm font-semibold text-zinc-900">Profile</h1>
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((open) => !open)}
                aria-label="Open profile options"
                aria-haspopup="menu"
                aria-expanded={profileMenuOpen}
                className="grid size-9 place-items-center rounded-full text-zinc-900 hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
              >
                <MoreVertical size={22} aria-hidden="true" />
              </button>
              {renderProfileMenu("absolute right-0 top-full z-50 mt-2 w-48 rounded-lg border border-zinc-200 bg-white p-1 shadow-xl")}
            </div>
          </header>
          <div className="mx-auto w-full md:grid md:max-w-[900px] md:grid-cols-[112px_minmax(0,600px)] md:gap-x-6">
            <div className="relative mx-auto mt-5 w-fit md:col-start-1 md:row-start-1 md:mx-0">
              {profileLoading ? (
                <div aria-hidden="true" className="size-20 animate-pulse rounded-full bg-zinc-200 md:size-28" />
              ) : (
                <button
                  type="button"
                  onClick={() => setPhotoModalOpen(true)}
                  aria-label="View profile photo"
                  className="size-20 overflow-hidden rounded-full border border-zinc-200 bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900 md:size-28"
                >
                  <img
                    src={profile?.avatar_url || "/logo.svg"}
                    alt={profile?.avatar_url ? "Profile photo" : "Profile"}
                    className="size-full rounded-full object-cover"
                  />
                </button>
              )}
            </div>

            <section
              aria-label="Profile summary"
              aria-busy={profileLoading}
              className="relative px-4 pt-3 md:col-start-2 md:row-start-1 md:px-10 md:pt-5"
            >
              <div
                ref={desktopProfileMenuRef}
                className="absolute right-8 top-5 z-30 hidden md:block"
              >
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((open) => !open)}
                  aria-label="Open profile options"
                  aria-haspopup="menu"
                  aria-expanded={profileMenuOpen}
                  className="grid size-9 place-items-center rounded-full text-zinc-900 hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
                >
                  <MoreVertical size={22} aria-hidden="true" />
                </button>
                {renderProfileMenu("absolute right-0 top-full z-30 mt-2 w-48 rounded-lg border border-zinc-200 bg-white p-1 shadow-xl")}
              </div>
              {profileLoading ? (
                <div className="mt-3 md:mt-0">
                  <div aria-hidden="true" className="mx-auto h-5 w-36 animate-pulse rounded bg-zinc-200 md:mx-0 md:h-9 md:w-56" />
                  <div aria-hidden="true" className="mx-auto mt-2 h-4 w-24 animate-pulse rounded bg-zinc-100 md:mx-0 md:w-32" />
                </div>
              ) : (
                <div className="mt-3 text-center md:mt-0 md:text-left">
                  <h2 className="text-base font-semibold text-zinc-900 md:text-3xl">
                    {profile?.display_name || "Your profile"}
                  </h2>
                  {profile?.username && (
                    <p className="mt-1 text-xs text-zinc-500 md:text-base">@{profile.username}</p>
                  )}
                  {profile?.bio && (
                    <p className="mt-1 text-xs text-zinc-600 md:text-sm">{profile.bio}</p>
                  )}
                </div>
              )}
              <div className="mx-auto mt-5 grid max-w-lg grid-cols-3 border-b border-zinc-200 pb-3 md:mx-0 md:mt-14">
                <ProfileStat
                  loading={profileLoading}
                  value={profile?.followers_count ?? 0}
                  label="Followers"
                />
                <ProfileStat
                  loading={profileLoading}
                  value={`$${Number(profile?.balance ?? 0).toFixed(2)}`}
                  label="Balance"
                />
                <ProfileStat
                  loading={profileLoading}
                  value={profile?.subscribers_count ?? 0}
                  label="Subscribers"
                />
              </div>
              <div
                role="tablist"
                aria-label="Profile content"
                className="mx-auto mt-2 grid max-w-lg grid-cols-3 border-b border-zinc-200"
              >
                {profileTabs.map(({ id, label, Icon }) => {
                  const isSelected = activeProfileTab === id
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      id={`${id}-tab`}
                      aria-label={label}
                      aria-selected={isSelected}
                      onClick={() => setActiveProfileTab(id)}
                      className={`relative grid h-14 place-items-center transition ${
                        isSelected ? "text-zinc-900" : "text-zinc-400 hover:text-zinc-700"
                      }`}
                    >
                      <Icon size={22} aria-hidden="true" />
                      {isSelected && (
                        <span className="absolute bottom-0 h-[3px] w-7 rounded-full bg-rose-500" />
                      )}
                    </button>
                  )
                })}
              </div>
            </section>

            <section
              id={`${activeProfileTab}-panel`}
              role="tabpanel"
              aria-labelledby={`${activeProfileTab}-tab`}
              className="mx-auto w-full px-3 pt-4 md:col-start-2 md:row-start-2 md:mx-0 md:max-w-[600px] md:px-0"
            >
              {activeProfileTab === "videos" && (
                postsLoading ? (
                  <CardGridSkeleton
                    label="profile videos"
                    className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3"
                  />
                ) : postsError ? (
                  <p role="alert" className="py-12 text-center text-sm text-red-600">
                    {postsError}
                  </p>
                ) : profilePosts.length ? (
                  <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3">
                    {profilePosts.map((item) => (
                      <ProfileVideoCard
                        key={item.id}
                        item={item}
                        isFavorite={favoriteVideoIds.has(item.id)}
                        onToggleFavorite={() => toggleVideoLike(item.id)}
                        showDelete
                      />
                    ))}
                  </div>
                ) : (
                  <div role="status" className="mx-auto flex w-full max-w-xl flex-col items-center pt-10 sm:pt-14">
                    <div aria-hidden="true" className="mb-8 grid size-28 place-items-center rounded-3xl bg-zinc-100 text-zinc-500">
                      <Video size={48} strokeWidth={1.4} />
                    </div>
                    <p className="w-full bg-[#f5f5f5] px-4 py-10 text-center text-sm text-[#666]">
                      No videos uploaded yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate("/upload", { state: { backgroundLocation: location } })}
                      className="mt-8 rounded-xl bg-black px-5 py-3 text-base font-medium text-white transition hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                    >
                      Upload a Video
                    </button>
                  </div>
                )
              )}
              {activeProfileTab === "store" && (
                productsLoading ? (
                  <CardGridSkeleton
                    label="profile products"
                    className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3"
                  />
                ) : productsError ? (
                  <p role="alert" className="py-12 text-center text-sm text-red-600">
                    {productsError}
                  </p>
                ) : profileProducts.length ? (
                  <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3">
                    {profileProducts.map((item) => (
                      <ProfileProductCard
                        key={item.id}
                        item={item}
                        isFavorite={favoriteProductIds.has(item.id)}
                        onToggleFavorite={() => toggleSetValue(setFavoriteProductIds, item.id)}
                      />
                    ))}
                  </div>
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
                    <button
                      type="button"
                      onClick={() => navigate("/upload", {
                        state: { postType: "product", backgroundLocation: location },
                      })}
                      className="mt-8 rounded-xl bg-black px-5 py-3 text-base font-medium text-white transition hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                    >
                      Add a Product
                    </button>
                  </div>
                )
              )}
              {activeProfileTab === "favorites" && (
                likesLoading ? (
                  <CardGridSkeleton
                    label="favorite videos"
                    className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3"
                  />
                ) : likesError ? (
                  <p role="alert" className="py-12 text-center text-sm text-red-600">
                    {likesError}
                  </p>
                ) : favoriteVideos.length || favoriteProducts.length ? (
                  <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3">
                    {favoriteVideos.map((item) => (
                      <ProfileVideoCard
                        key={`video-${item.id}`}
                        item={item}
                        isFavorite
                        onToggleFavorite={() => toggleVideoLike(item.id)}
                      />
                    ))}
                    {favoriteProducts.map((item) => (
                      <ProfileProductCard
                        key={`product-${item.id}`}
                        item={item}
                        isFavorite
                        onToggleFavorite={() => toggleSetValue(setFavoriteProductIds, item.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="mx-auto max-w-md py-12 text-center text-sm text-zinc-500">
                    No favorites yet. Like a video or product to save it here.
                  </p>
                )
              )}
            </section>
          </div>

          {photoModalOpen && createPortal(
            <div
              className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4"
              onClick={(event) => {
                if (event.target === event.currentTarget) setPhotoModalOpen(false)
              }}
            >
              <section
                role="dialog"
                aria-modal="true"
                aria-label={`${profile?.display_name || "Profile"} details`}
                className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white p-4 shadow-2xl"
              >
                <button
                  type="button"
                  onClick={() => setPhotoModalOpen(false)}
                  aria-label="Close profile photo"
                  className="absolute right-6 top-6 z-10 grid size-9 place-items-center rounded-full bg-black/60 text-xl leading-none text-white hover:bg-black/75"
                >
                  &times;
                </button>
                <img
                  src={profile?.avatar_url || "/logo.svg"}
                  alt={profile?.avatar_url ? "Profile photo" : "Profile"}
                  className="max-h-[75vh] w-full rounded-xl object-contain"
                />
                {(profile?.display_name || profile?.username || profile?.bio) && (
                  <div className="px-1 pt-3">
                    {profile?.display_name && (
                      <h2 className="text-lg font-semibold text-zinc-900">{profile.display_name}</h2>
                    )}
                    {profile?.username && (
                      <p className="mt-1 text-sm text-zinc-500">@{profile.username}</p>
                    )}
<p className={`mt-2 text-sm ${profile?.bio?.trim() ? "text-zinc-700" : "text-zinc-500"}`}>
  {profile?.bio?.trim() || "Your bio goes here"}
</p>
                  </div>
                )}
              </section>
            </div>,
            document.body,
          )}
        </>
      ) : profileLoading ? (
        <PageLoader />
      ) : profile ? (
        <ViewProfile
          profile={profile}
          onSaved={setProfile}
          onCancel={() => navigate("/profile")}
        />
      ) : (
        <p role="alert" className="px-6 py-8 text-sm text-zinc-500">
          Unable to load your profile.
        </p>
      )}
    </main>
  )
}

const ProfileStat = ({ value, label, loading }) => (
  <div className="relative flex min-h-[58px] flex-col items-center justify-center overflow-hidden px-1 text-center">
    {loading ? (
      <span
        aria-hidden="true"
        className="absolute inset-x-2 inset-y-3 animate-pulse rounded bg-zinc-200"
      />
    ) : (
      <>
        <p className="text-[17px] font-semibold leading-tight text-zinc-900">{value}</p>
        <p className="mt-1 text-[11px] leading-tight text-zinc-500">{label}</p>
      </>
    )}
  </div>
)

const ProfileVideoCard = ({ item, isFavorite, onToggleFavorite, showDelete = false }) => {
  const isImage = item.media_type === "image"
  const mediaUrl = isImage ? item.image_urls?.[0] || item.video_url : item.video_url
  const title = item.caption || (isImage ? "Photo post" : "Video post")

  return (
    <article className="min-w-0">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-zinc-100">
        <Link
          to={`/post/${item.id}`}
          state={{ fromProfile: true }}
          aria-label={`View ${title}`}
          className="absolute inset-0"
        >
          {isImage ? (
            <img src={mediaUrl} alt={title} className="size-full object-cover" />
          ) : (
            <VideoThumbnail
              src={mediaUrl}
              poster={item.cover_url || undefined}
              className="size-full object-cover"
            />
          )}
          {!isImage && (
            <span className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white">
              <Play size={18} fill="currentColor" aria-hidden="true" />
            </span>
          )}
          {isImage && item.image_urls?.length > 1 && (
            <span className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-1 text-[10px] text-white">
              {item.image_urls.length} photos
            </span>
          )}
        </Link>
      {showDelete ? (
        <DeletePostButton
          postId={item.id}
          iconSize={17}
          className="absolute bottom-2 right-2 grid size-8 place-items-center rounded-full bg-white text-zinc-900 shadow-sm disabled:opacity-50"
        />
      ) : (
        <button
          type="button"
          aria-label={`${isFavorite ? "Remove" : "Add"} ${title} ${isFavorite ? "from" : "to"} favorites`}
          aria-pressed={isFavorite}
          onClick={onToggleFavorite}
          className={`absolute bottom-2 right-2 grid size-8 place-items-center rounded-full bg-white shadow-sm ${
            isFavorite ? "text-rose-500" : "text-zinc-900"
          }`}
        >
          <Heart size={17} fill={isFavorite ? "currentColor" : "none"} aria-hidden="true" />
        </button>
      )}
    </div>
    <Link to={`/post/${item.id}`} state={{ fromProfile: true }} className="mt-2 block min-w-0">
      <h3 className="truncate text-xs font-medium text-zinc-900">{title}</h3>
      <p className="mt-0.5 truncate text-[11px] text-zinc-500">
        {isImage ? "Photo" : "Video"} · {new Date(item.created_at).toLocaleDateString()}
      </p>
    </Link>
  </article>
  )
}

const ProfileProductCard = ({ item, isFavorite, onToggleFavorite }) => (
  <article className="min-w-0">
    <div className="relative aspect-square overflow-hidden rounded-xl bg-zinc-100">
      <Link to={`/store/${item.id}`} aria-label={`View ${item.title}`} className="absolute inset-0">
        <img src={item.image} alt={item.title} className="size-full object-cover" />
      </Link>
      <button
        type="button"
        aria-label={`${isFavorite ? "Remove" : "Add"} ${item.title} ${isFavorite ? "from" : "to"} favorites`}
        aria-pressed={isFavorite}
        onClick={onToggleFavorite}
        className={`absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white shadow-sm ${
          isFavorite ? "text-rose-500" : "text-zinc-900"
        }`}
      >
        <Heart size={17} fill={isFavorite ? "currentColor" : "none"} aria-hidden="true" />
      </button>
    </div>
    <Link to={`/store/${item.id}`} className="mt-2 block min-w-0">
      <h3 className="truncate text-xs font-medium text-zinc-900">{item.title}</h3>
      <p className="mt-0.5 truncate text-[11px] text-zinc-500">
        K {Number(item.price).toLocaleString()}
      </p>
    </Link>
  </article>
)

export default Profile
