import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import Logo from "../NavBars/Logo"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../lib/AuthContext"

const MIN_AGE = 13
const PEOPLE_PER_PAGE = 3

const Onboarding = ({ isModal = false }) => {
  const { user } = useAuth()
  const [step, setStep] = useState(1)
  const [birthDate, setBirthDate] = useState("")
  const [people, setPeople] = useState([])
  const [following, setFollowing] = useState(new Set())
  const [peoplePage, setPeoplePage] = useState(0)
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const visiblePeople = people.slice(
    peoplePage * PEOPLE_PER_PAGE,
    (peoplePage + 1) * PEOPLE_PER_PAGE,
  )
  const hasPreviousPage = peoplePage > 0
  const hasNextPage = (peoplePage + 1) * PEOPLE_PER_PAGE < people.length

  useEffect(() => {
    if (step !== 2 || !user?.id) return
    supabase
  .from("follows")
  .select("following_id")
  .eq("follower_id", user.id)
  .then(({ data, error }) => {
    if (error) setError(error.message)
    else setFollowing(new Set(data.map((row) => row.following_id)))
  })
    supabase
      .from("public_profiles")
      .select("id, username, display_name, followers_count, avatar_url")
      .neq("id", user.id)
      .order("followers_count", { ascending: false })
      .limit(20)
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setPeople(data)
      })
  }, [step, user?.id])

useEffect(() => {
  if (!user?.id) return
  supabase.from("users").select("display_name, username").eq("id", user.id).single()
    .then(({ data, error }) => {
      if (error) setError(error.message)
      else {
        setName(data?.display_name || "")
        setUsername(data?.username || "")
      }
    })
}, [user?.id])

  useEffect(() => {
    if (!isModal) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isModal])

  const handleAge = async (event) => {
    event.preventDefault()
    setError("")

    const dob = new Date(birthDate)
    const today = new Date()
    let age = today.getFullYear() - dob.getFullYear()
    const monthGap = today.getMonth() - dob.getMonth()
    if (monthGap < 0 || (monthGap === 0 && today.getDate() < dob.getDate())) age--

    if (age < MIN_AGE) {
      setError(`You must be at least ${MIN_AGE} to use Vibes.`)
      return
    }

    setSaving(true)
    const { error } = await supabase
      .from("users")
      .update({
  display_name: name.trim(),
  username: username.trim().toLowerCase(),
  birth_date: birthDate,
})
      .eq("id", user.id)
    setSaving(false)

    if (error) {
      setError(error.code === "23505" ? "That username is taken." : error.message)
      return
    }
    setStep(2)
  }

  const toggleFollow = async (id) => {
    setError("")
    const isFollowing = following.has(id)

    const { error } = isFollowing
      ? await supabase.from("follows").delete()
          .eq("follower_id", user.id).eq("following_id", id)
      : await supabase.from("follows")
          .insert({ follower_id: user.id, following_id: id })

    if (error) {
      setError(error.message)
      return
    }

    setFollowing((current) => {
      const next = new Set(current)
      if (isFollowing) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const finish = async () => {
    setSaving(true)
    const { error } = await supabase
      .from("users")
      .update({ onboarded: true })
      .eq("id", user.id)
    setSaving(false)

    if (error) {
      setError(error.message)
      return
    }
    window.location.assign("/")
  }

  const inputClass = "mt-1 w-full rounded-xl border border-zinc-200 px-4 py-2.5 text-sm"

  const content = step === 1 ? (
    <div className={`grid place-items-center bg-white ${isModal ? "p-2" : "min-h-screen p-6"}`}>
      <Logo />
      <form onSubmit={handleAge} className="w-full max-w-sm space-y-4">
        <h2 id="onboarding-welcome-title" className="text-center text-2xl font-bold">Welcome to Vibes</h2>
        <label className="block text-sm text-zinc-700">
          Name
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-sm text-zinc-700">
          Username
          <input
            required
            minLength={3}
            maxLength={30}
            pattern="[A-Za-z0-9_]+"
            title="Letters, numbers and underscores only"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-sm text-zinc-700">
          Date of birth
          <input
            type="date"
            required
            max={new Date().toISOString().split("T")[0]}
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className={inputClass}
          />
        </label>
        {error && <p className="text-sm text-red-500" role="alert">{error}</p>}
        <button type="submit" disabled={saving} className="h-12 w-full rounded-xl bg-black font-semibold text-white">
          {saving ? "Saving..." : "Continue"}
        </button>
      </form>
    </div>
  ) : (
    <main className={`bg-white px-4 pb-10 pt-7 sm:px-8 ${isModal ? "" : "min-h-screen"}`}>
      <header className="relative flex min-h-14 items-center justify-center">
        <h1 id="onboarding-follow-title" className="absolute left-1/2 w-[calc(100%-7rem)] -translate-x-1/2 text-center text-sm font-medium text-black sm:static sm:w-auto sm:translate-x-0 sm:px-28 sm:text-2xl">
          At least follow three people
        </h1>
        <button
          type="button"
          onClick={finish}
          disabled={saving || following.size < 3}
          className="absolute right-0 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-zinc-300 sm:px-7 sm:text-base"
        >
          {saving ? "Saving..." : "Continue"}
        </button>
      </header>

      <section className="relative mx-auto mt-16 flex max-w-6xl items-center justify-center sm:mt-24">
        {hasPreviousPage && (
          <button
            type="button"
            aria-label="Show previous people"
            onClick={() => setPeoplePage((page) => page - 1)}
            className="absolute left-0 z-10 grid size-11 place-items-center rounded-full border border-zinc-200 text-zinc-800 transition-colors hover:bg-zinc-50"
          >
            <ChevronLeft size={23} aria-hidden="true" />
          </button>
        )}

        {people.length === 0 ? (
          <p className="py-20 text-center text-sm text-zinc-500">No one to follow yet.</p>
        ) : (
          <ul className="grid w-full grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-5 sm:px-14">
            {visiblePeople.map((person) => {
              const name = person.display_name || person.username
              const isFollowing = following.has(person.id)

              return (
                <li key={person.id} className="flex min-w-0 flex-col items-center text-center">
                  <img
                    src={person.avatar_url || "/logo.svg"}
                    alt={person.avatar_url ? `${name} profile photo` : "Vibes profile"}
                    className="size-32 rounded-full object-cover sm:size-36"
                  />
                  <h2 className="mt-7 max-w-full truncate text-3xl font-semibold text-black sm:text-4xl">
                    {name}
                  </h2>
                  <p className="mt-5 text-lg text-zinc-500">
                    {(person.followers_count ?? 0).toLocaleString()} followers
                  </p>
                  <button
                    type="button"
                    onClick={() => toggleFollow(person.id)}
                    aria-pressed={isFollowing}
                    className={`mt-10 min-w-40 rounded-xl px-8 py-3 text-lg font-semibold transition-colors ${
                      isFollowing
                        ? "bg-zinc-200 text-zinc-600 hover:bg-zinc-300"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    {isFollowing ? "Following" : "Follow"}
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {hasNextPage && (
          <button
            type="button"
            aria-label="Show more people"
            onClick={() => setPeoplePage((page) => page + 1)}
            className="absolute right-0 z-10 grid size-11 place-items-center rounded-full border border-zinc-200 text-zinc-800 transition-colors hover:bg-zinc-50"
          >
            <ChevronRight size={23} aria-hidden="true" />
          </button>
        )}
      </section>

      {error && <p className="mt-8 text-center text-sm text-red-500" role="alert">{error}</p>}
      {following.size < 3 && (
        <p className="mt-8 text-center text-sm text-zinc-500">
          Follow {3 - following.size} more {3 - following.size === 1 ? "person" : "people"} to continue.
        </p>
      )}
    </main>
  )

  if (!isModal) return content

  return (
    <div className="fixed inset-0 z-[13000] flex items-center justify-center bg-black/30 p-3 sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={step === 1 ? "onboarding-welcome-title" : "onboarding-follow-title"}
        className={`max-h-[calc(100dvh-1.5rem)] w-full overflow-y-auto rounded-2xl bg-white shadow-xl sm:max-h-[calc(100dvh-3rem)] ${
          step === 1 ? "max-w-md p-5 sm:p-8" : "max-w-6xl"
        }`}
      >
        {content}
      </section>
    </div>
  )
}


export default Onboarding