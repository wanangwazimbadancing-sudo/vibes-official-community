import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../lib/AuthContext"
import { supabase } from "../../lib/supabase"

const Following = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [followedProfiles, setFollowedProfiles] = useState({ userId: null, profiles: [] })
  const [loadError, setLoadError] = useState(null)
  const followedPeople = followedProfiles.userId === user?.id ? followedProfiles.profiles : []
  const error = user?.id && loadError?.userId === user.id
    ? loadError?.message || "Unable to load followed profiles."
    : ""
  const isLoading = Boolean(user?.id && followedProfiles.userId !== user.id && !error)

  useEffect(() => {
    if (!user?.id) return undefined

    let cancelled = false
    const loadFollowedPeople = async () => {
      const { data: follows, error: followsError } = await supabase
        .from("follows")
        .select("following_id")
        .eq("follower_id", user.id)

      if (followsError) throw followsError

      const followingIds = follows.map(({ following_id }) => following_id)
      if (followingIds.length === 0) {
        if (!cancelled) setFollowedProfiles({ userId: user.id, profiles: [] })
        return
      }

      const { data: profiles, error: profilesError } = await supabase
        .from("public_profiles")
        .select("id, username, display_name, avatar_url")
        .in("id", followingIds)

      if (profilesError) throw profilesError

      const profilesById = new Map(profiles.map((profile) => [profile.id, profile]))
      const orderedProfiles = followingIds
        .map((id) => profilesById.get(id))
        .filter(Boolean)

      if (!cancelled) setFollowedProfiles({ userId: user.id, profiles: orderedProfiles })
    }

    loadFollowedPeople().catch((loadError) => {
      console.error("Failed to load followed profiles", loadError)
      if (!cancelled) {
        setLoadError({
          userId: user.id,
          message: loadError?.message || "Unable to load followed profiles.",
        })
      }
    })

    return () => {
      cancelled = true
    }
  }, [user?.id])

  if (error) {
    return (
      <p className="w-full text-center text-[10px] text-red-600" role="alert" title={error}>
        Unable to load
      </p>
    )
  }

  return (
    <div
      className="flex flex-col flex-nowrap items-start gap-2 overflow-x-hidden overflow-y-auto px-2 pb-1 sm:gap-3"
      aria-label={isLoading ? "Loading followed profiles" : "Followed profiles"}
      aria-busy={isLoading}
    >
      {isLoading ? (
        <>
          <span className="sr-only" role="status">Loading followed profiles</span>
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} aria-hidden="true" className="flex w-6 shrink-0 flex-col items-center sm:w-8">
              <span className="block h-5 w-5 animate-pulse rounded-full border-2 border-white bg-zinc-200 sm:h-9 sm:w-9" />
            </div>
          ))}
        </>
      ) : (
        followedPeople.map((person) => {
          const name = person.display_name || person.username

          return (
            <div key={person.id} className="flex w-6 shrink-0 flex-col items-center gap-[1px] sm:w-8">
              <button
                type="button"
                aria-label={`View ${name}`}
                onClick={() => navigate(`/profile/user/${person.id}`)}
                className="relative block h-5 w-5 sm:h-9 sm:w-9"
              >
                <span className="block h-full w-full rounded-full">
                  <span className="block h-full w-full rounded-full border-2 border-white p-[2px]">
                    <img
                      src={person.avatar_url || "/logo.svg"}
                      alt=""
                      className="h-full w-full rounded-full object-cover"
                    />
                  </span>
                </span>
              </button>
            </div>
          )
        })
      )}
    </div>
  )
}

export default Following
