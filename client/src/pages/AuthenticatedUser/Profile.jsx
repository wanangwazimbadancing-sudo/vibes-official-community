import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Eye, Heart, MoreVertical, Play, Store, Video } from "lucide-react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../lib/AuthContext"
import { liveTrades } from "../../assets/LiveTradeData"
import { formatProductPrice, productItems } from "../../assets/ProductDummyData"
import ViewProfile from "./ViewProfile"
import PageLoader from "../../Components/Loaders/PageLoader"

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
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [loadedUserId, setLoadedUserId] = useState(null)
  const [photoModalOpen, setPhotoModalOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [activeProfileTab, setActiveProfileTab] = useState("videos")
  const [favoriteVideoIds, setFavoriteVideoIds] = useState(() => new Set())
  const [favoriteProductIds, setFavoriteProductIds] = useState(() => new Set())
  const mobileProfileMenuRef = useRef(null)
  const desktopProfileMenuRef = useRef(null)
  const isProfileHome = pathname === "/profile" || pathname === "/profile/"
  const profileLoading = Boolean(user?.id && loadedUserId !== user.id)
  const favoriteVideos = liveTrades.filter((item) => favoriteVideoIds.has(item.id))
  const favoriteProducts = productItems.filter((item) => favoriteProductIds.has(item.id))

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
                <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3">
                  {liveTrades.map((item) => (
                    <ProfileVideoCard
                      key={item.id}
                      item={item}
                      isFavorite={favoriteVideoIds.has(item.id)}
                      onToggleFavorite={() => toggleSetValue(setFavoriteVideoIds, item.id)}
                    />
                  ))}
                </div>
              )}
              {activeProfileTab === "store" && (
                <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3">
                  {productItems.map((item) => (
                    <ProfileProductCard
                      key={item.id}
                      item={item}
                      isFavorite={favoriteProductIds.has(item.id)}
                      onToggleFavorite={() => toggleSetValue(setFavoriteProductIds, item.id)}
                    />
                  ))}
                </div>
              )}
              {activeProfileTab === "favorites" && (
                favoriteVideos.length || favoriteProducts.length ? (
                  <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3">
                    {favoriteVideos.map((item) => (
                      <ProfileVideoCard
                        key={`video-${item.id}`}
                        item={item}
                        isFavorite
                        onToggleFavorite={() => toggleSetValue(setFavoriteVideoIds, item.id)}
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

const ProfileVideoCard = ({ item, isFavorite, onToggleFavorite }) => (
  <article className="min-w-0">
    <div className="relative aspect-square overflow-hidden rounded-xl bg-zinc-100">
      <Link
        to={`/live/${item.id}`}
        aria-label={`Watch ${item.host}'s video`}
        className="absolute inset-0"
      >
        <video
          src={item.video}
          poster={item.activeProduct?.image}
          muted
          loop
          playsInline
          preload="metadata"
          className="size-full object-cover"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
        <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded bg-black/60 px-2 py-1 text-[10px] text-white">
          <Eye size={12} aria-hidden="true" />
          {item.viewers.toLocaleString()} views
        </span>
        <span className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white">
          <Play size={18} fill="currentColor" aria-hidden="true" />
        </span>
      </Link>
      <button
        type="button"
        aria-label={`${isFavorite ? "Remove" : "Add"} ${item.host}'s video ${isFavorite ? "from" : "to"} favorites`}
        aria-pressed={isFavorite}
        onClick={onToggleFavorite}
        className={`absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white shadow-sm ${
          isFavorite ? "text-rose-500" : "text-zinc-900"
        }`}
      >
        <Heart size={17} fill={isFavorite ? "currentColor" : "none"} aria-hidden="true" />
      </button>
    </div>
    <Link to={`/live/${item.id}`} className="mt-2 block min-w-0">
      <h3 className="truncate text-xs font-medium text-zinc-900">{`Video from ${item.host}`}</h3>
      <p className="mt-0.5 truncate text-[11px] text-zinc-500">{`${item.host} - ${item.language}`}</p>
    </Link>
  </article>
)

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
        {formatProductPrice(item)}
      </p>
    </Link>
  </article>
)

export default Profile
