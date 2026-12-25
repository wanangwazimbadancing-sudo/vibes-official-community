import { useEffect, useRef, useState } from "react"
import { MapPin, UserRound } from "lucide-react"
import { supabase } from "../../lib/supabase"
import ButtonSpinnerLoader from "../Loaders/ButtonSpinnerLoader"

const EditProfile = ({ profile, onSaved, onCancel }) => {
  const [name, setName] = useState(profile.display_name || "")
  const [username, setUsername] = useState(profile.username || "")
  const [location, setLocation] = useState(profile.location || "")
  const [bio, setBio] = useState(profile.bio || "")
  const [gender, setGender] = useState(profile.gender || "")
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [status, setStatus] = useState("")
  const [saving, setSaving] = useState(false)
  const fileInputRef = useRef(null)
  const supportsLocation = Object.hasOwn(profile, "location")
  const initial = (name.trim()[0] || username.trim()[0] || "V").toUpperCase()
  const inputClass =
    "mt-2 h-[52px] w-full rounded-xl border border-zinc-200 bg-white px-4 text-base text-zinc-900 outline-none transition focus:border-zinc-500 focus:ring-2 focus:ring-zinc-100"

  useEffect(() => {
    if (!avatarPreview) return undefined
    return () => URL.revokeObjectURL(avatarPreview)
  }, [avatarPreview])

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    if (!file.type.startsWith("image/")) {
      setStatus("Choose an image file.")
      return
    }

    setStatus("Photo preview only. Profile photo uploads are not configured yet.")
    setAvatarPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatus("")
    setSaving(true)

    const updates = {
      display_name: name.trim(),
      username: username.trim().toLowerCase(),
      bio: bio.trim() || null,
      gender: gender || null,
    }
    if (supportsLocation) updates.location = location.trim() || null

    const { data, error } = await supabase
      .from("users")
      .update(updates)
      .eq("id", profile.id)
      .select()
      .single()

    setSaving(false)

    if (error) {
      setStatus(error.code === "23505" ? "That username is taken." : error.message)
      return
    }

    onSaved(data)
    setStatus("Profile saved.")
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid size-[88px] shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-900 text-4xl font-medium text-white">
            {avatarPreview ? (
              <img src={avatarPreview} alt="Selected profile preview" className="size-full object-cover" />
            ) : profile.avatar_url ? (
              <img src={profile.avatar_url} alt="Current profile" className="size-full object-cover" />
            ) : (
              initial
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="sr-only"
              aria-label="Choose a profile photo"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-12 rounded-full border border-zinc-300 px-5 text-sm font-semibold transition hover:bg-zinc-50"
            >
              Upload new photo
            </button>
            <button
              type="button"
              onClick={() => {
                setAvatarPreview(null)
                setStatus("Photo preview cleared. Profile photo uploads are not configured yet.")
              }}
              className="h-12 cursor-pointer rounded-full bg-[#ff004c] px-5 text-sm font-semibold text-white transition hover:bg-[#ff004c]/80"
            >
              Remove
            </button>
          </div>
        </div>
        <p className="mt-3 text-xs text-zinc-500" role="status">
          {status.startsWith("Photo") ? status : ""}
        </p>
      </div>

      <label className="block text-base font-medium">
        Name <span className="text-red-500">*</span>
        <input
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={inputClass}
        />
      </label>

      <label className="block text-base font-medium">
        Username <span className="text-red-500">*</span>
        <input
          required
          minLength={3}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          className={inputClass}
        />
      </label>

      {supportsLocation && (
        <label className="block text-base font-medium">
          Location
          <div className="relative">
            <MapPin size={19} className="absolute left-4 top-[27px] text-zinc-500" aria-hidden="true" />
            <input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              className={`${inputClass} pl-11`}
            />
          </div>
        </label>
      )}

      <label className="block text-base font-medium">
        Bio
        <span className="float-right text-xs font-normal text-zinc-500">{bio.length}/1024</span>
        <textarea
          rows={6}
          maxLength={1024}
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          className="mt-2 w-full resize-y rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-500 focus:ring-2 focus:ring-zinc-100"
        />
      </label>

      <label className="block max-w-sm text-base font-medium">
        Gender
        <div className="relative">
          <UserRound size={18} className="absolute left-4 top-[27px] text-zinc-500" aria-hidden="true" />
          <select
            value={gender}
            onChange={(event) => setGender(event.target.value)}
            className={`${inputClass} appearance-none pl-11`}
          >
            <option value="">Prefer not to say</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
          </select>
        </div>
      </label>

      {status && !status.startsWith("Photo") && (
        <p className="text-sm text-zinc-600" role="status">{status}</p>
      )}
      <div className="flex flex-col-reverse gap-3 border-t border-zinc-200 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="h-12 rounded-xl border border-zinc-300 px-6 text-sm font-semibold hover:bg-zinc-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="h-12 rounded-xl bg-black px-7 text-sm font-semibold text-white transition  disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (<ButtonSpinnerLoader />) : "Save changes"}
        </button>
      </div>
    </form>
  )
}

export default EditProfile
