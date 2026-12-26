import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { Gem } from "lucide-react"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../lib/AuthContext"
import ViewProfile from "./ViewProfile"
import MyStore from "./MyStore"
import PageLoader from "../../Components/Loaders/PageLoader"

const Profile = () => {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [loadedUserId, setLoadedUserId] = useState(null)
  const isProfileHome = pathname === "/profile" || pathname === "/profile/"
  const profileLoading = Boolean(user?.id && loadedUserId !== user.id)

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

  return (
    <main
      className={`mx-auto min-h-[calc(100vh-82px)] w-full bg-white pb-8 md:min-h-screen md:pb-10 ${
        isProfileHome ? "max-w-5xl px-0 md:px-6" : "max-w-none px-0"
      }`}
    >
      {isProfileHome ? (
        <>
          <header className="flex h-[72px] items-center justify-between px-4 md:h-20">
            <button
              type="button"
              onClick={() => navigate("/profile/edit")}
              className="text-[16px] font-semibold text-black active:opacity-60 md:hidden"
            >
              Edit
            </button>
          </header>

          <section
            aria-label="Profile summary"
            aria-busy={profileLoading}
            className="grid grid-cols-[76px_minmax(0,1fr)] items-start gap-x-4 px-4 pb-7 pt-1 sm:grid-cols-[100px_minmax(0,1fr)] sm:gap-x-6 md:grid-cols-[200px_minmax(0,1fr)] md:gap-x-10 md:px-8"
          >
            <div className="flex justify-center">
              <div
                className="relative grid size-[68px] place-items-center rounded-full border-[4px] border-white text-[28px] font-semibold text-[#8a94a1] shadow-[0_0_0_1px_#edf0f3] sm:size-[84px] md:size-[192px] md:border-[6px]"
                style={{
                  background:
                    "linear-gradient(90deg, rgb(0, 255, 195) 0%, rgb(0, 255, 106) 50%, #efffff 100%)",
                }}
              >
                {profileLoading ? (
                  <span
                    aria-hidden="true"
                    className="size-full animate-pulse rounded-full bg-gradient-to-r from-zinc-200 via-zinc-100 to-zinc-200"
                  />
                ) : (
                  <>
                    <img src="/logo.svg" alt="Profile" />
                    <span className="absolute bottom-0 right-0 grid size-7 place-items-center rounded-full bg-[#efffff] text-black shadow-sm sm:size-11 md:size-14">
                      <Gem size={24} strokeWidth={3} aria-hidden="true" />
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="min-w-0 pt-1 md:pt-0">
              <h2 className="truncate text-[18px] font-semibold text-black md:text-[28px]">
                {profileLoading ? (
                  <span
                    aria-hidden="true"
                    className="block h-6 w-40 animate-pulse rounded bg-gradient-to-r from-zinc-200 via-zinc-100 to-zinc-200 md:h-9 md:w-56"
                  />
                ) : (
                  profile?.display_name || ""
                )}
              </h2>
              {profileLoading ? (
                <div
                  aria-hidden="true"
                  className="mt-2 h-5 w-36 animate-pulse rounded-full bg-gradient-to-r from-zinc-200 via-zinc-100 to-zinc-200"
                />
              ) : profile?.bio ? (
                <p className="mt-2 w-fit rounded-lg bg-pink-200 px-2 text-sm text-pink-900">
                  {profile.bio}
                </p>
              ) : null}
            </div>

            <div className="col-span-2 mt-5 grid grid-cols-3 gap-2 sm:gap-3 md:col-span-1 md:col-start-2 md:mt-6 md:gap-4">
              <ProfileStat loading={profileLoading} value={profile?.followers_count ?? 0} label="Followers" />
              <ProfileStat loading={profileLoading} value={`$${Number(profile?.balance ?? 0).toFixed(2)}`} label="Balance" />
              <ProfileStat loading={profileLoading} value={profile?.subscribers_count ?? 0} label="Subscribers" />
            </div>

            <div className="col-span-2 mt-4 hidden grid-cols-1 gap-3 md:grid">
              <button
                type="button"
                onClick={() => navigate("/profile/edit")}
                className="h-[54px] rounded-xl bg-black text-[16px] font-semibold text-white transition-colors"
              >
                View profile
              </button>
            </div>
          </section>
          <MyStore showNavigation={false} profileView />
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
  <div className="relative flex min-h-[66px] flex-col items-center justify-center overflow-hidden rounded-xl border border-zinc-100 bg-[#f7f7f6] px-1 text-center sm:min-h-[72px] md:min-h-[78px]">
    {loading ? (
      <span
        aria-hidden="true"
        className="absolute inset-0 animate-pulse rounded-xl bg-gradient-to-r from-zinc-200 via-zinc-100 to-zinc-200"
      />
    ) : (
      <>
        <p className="text-[17px] font-semibold leading-tight text-black sm:text-[19px] md:text-[21px]">{value}</p>
        <p className="mt-1 text-[11px] leading-tight text-zinc-500 sm:text-[13px] md:text-[14px]">{label}</p>
      </>
    )}
  </div>
)

export default Profile
