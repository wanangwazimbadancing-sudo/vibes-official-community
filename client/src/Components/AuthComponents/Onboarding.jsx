import { useEffect, useState } from "react"
import Logo from "../NavBars/Logo"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../lib/AuthContext"

const MIN_AGE = 13

const Onboarding = () => {
  const { user } = useAuth()
  const [step, setStep] = useState(1)
  const [birthDate, setBirthDate] = useState("")
  const [people, setPeople] = useState([])
  const [following, setFollowing] = useState(new Set())
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (step !== 2 || !user?.id) return
    supabase
      .from("public_profiles")
      .select("id, username, display_name, followers_count")
      .neq("id", user.id)
      .order("followers_count", { ascending: false })
      .limit(20)
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setPeople(data)
      })
  }, [step, user?.id])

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
      .update({ birth_date: birthDate })
      .eq("id", user.id)
    setSaving(false)

    if (error) {
      setError(error.message)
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

  return (
    <div className="grid min-h-screen place-items-center bg-white p-6">
      <Logo />

      {step === 1 ? (
        <form onSubmit={handleAge} className="w-full max-w-sm space-y-4">
          <h2 className="text-center text-2xl font-bold">Welcome to Vibes</h2>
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
      ) : (
        <div className="w-full max-w-sm space-y-4">
          <h2 className="text-center text-2xl font-bold">Follow some people</h2>

          {people.length === 0 ? (
            <p className="text-center text-sm text-zinc-500">No one to follow yet.</p>
          ) : (
            <ul className="max-h-80 space-y-2 overflow-y-auto">
              {people.map((person) => (
                <li key={person.id} className="flex items-center justify-between rounded-xl border border-zinc-100 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{person.display_name || person.username}</p>
                    <p className="truncate text-xs text-zinc-500">@{person.username} · {person.followers_count} followers</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFollow(person.id)}
                    className={`ml-3 rounded-full px-4 py-1.5 text-sm font-semibold ${
                      following.has(person.id) ? "bg-zinc-100 text-black" : "bg-black text-white"
                    }`}
                  >
                    {following.has(person.id) ? "Following" : "Follow"}
                  </button>
                </li>
              ))}
            </ul>
          )}

          {error && <p className="text-sm text-red-500" role="alert">{error}</p>}
          <button type="button" onClick={finish} disabled={saving} className="h-12 w-full rounded-xl bg-black font-semibold text-white">
            {saving ? "Saving..." : "Done"}
          </button>
        </div>
      )}
    </div>
  )
}


export default Onboarding