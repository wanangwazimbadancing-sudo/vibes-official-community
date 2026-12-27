import { useEffect, useRef, useState } from "react"
import { ChevronsUpDown, MapPin, UserRound } from "lucide-react"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../lib/AuthContext"
import ButtonSpinnerLoader from "../Loaders/ButtonSpinnerLoader"
import SuccessAlert from "../AlertComponents/SuccessAlert"
import FailureAlert from "../AlertComponents/FailureAlert"

const EditProfile = ({ profile, onSaved, onCancel }) => {
  const { user } = useAuth()
  const [name, setName] = useState(profile.display_name || "")
  const [username, setUsername] = useState(profile.username || "")
  const [location, setLocation] = useState(profile.location || "")
  const [bio, setBio] = useState(profile.bio || "")
  const [gender, setGender] = useState(profile.gender || "")
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [status, setStatus] = useState("")
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)
  const supportsLocation = Object.hasOwn(profile, "location")
  const initial = (name.trim()[0] || username.trim()[0] || "V").toUpperCase()
  const inputClass =
    "mt-2 h-[52px] w-full rounded-xl border border-zinc-200 bg-white px-4 text-base text-zinc-900 outline-none transition focus:border-zinc-500 focus:ring-2 focus:ring-zinc-100"

  useEffect(() => {
    if (!avatarPreview) return undefined
    return () => URL.revokeObjectURL(avatarPreview)
  }, [avatarPreview])

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file || !user) return

    if (!file.type.startsWith("image/")) {
      setStatus("Choose an image file.")
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Choose an image under 2 MB.")
      return
    }

    setStatus("")
    setAvatarPreview(URL.createObjectURL(file))
    setUploading(true)
    try {
      const path = `${user.id}/avatar`
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, contentType: file.type })
      if (uploadError) throw uploadError

      const { data: link } = supabase.storage.from("avatars").getPublicUrl(path)
      const { data, error } = await supabase
        .from("users")
        .update({ avatar_url: `${link.publicUrl}?t=${Date.now()}` })
        .eq("id", user.id)
        .select()
        .single()
      if (error) throw error

      onSaved(data)
      setAvatarPreview(null)
      setStatus("Photo updated.")
    } catch (err) {
      setAvatarPreview(null)
      alert(err.message)
    } finally {
      setUploading(false)
    }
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

    const genders = ["prefer not to say", "female", "male"];
       const [isgenderOpen, setIsgenderOpen] = useState(false);
    const [selectedgender, setSelectedGender] = useState(genders[0]);

    const handleSelectgender = (mygender) => {
        setSelectedGender(mygender);
        setIsgenderOpen(false);
        setGender(mygender);
    };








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
              disabled={uploading}
              className="sr-only"
              aria-label="Choose a profile photo"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="h-12 rounded-full border border-zinc-300 px-5 text-sm font-semibold transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploading ? "Uploading..." : "Upload new photo"}
            </button>
            <button
              type="button"
              onClick={() => {
                setAvatarPreview(null)
                setStatus("")
              }}
              disabled={uploading}
              className="h-12 cursor-pointer rounded-full bg-[#ff004c] px-5 text-sm font-semibold text-white transition hover:bg-[#ff004c]/80 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Remove
            </button>
          </div>
        </div>
        <p className="mt-3 text-xs text-zinc-500" role="status">
          {uploading ? "Uploading photo..." : status.startsWith("Photo") ? status : ""}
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
        <span className="float-right text-xs font-normal text-zinc-500">{bio.length}/30</span>
        <textarea
          rows={6}
          maxLength={30}
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          className="mt-2 w-full resize-y rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-500 focus:ring-2 focus:ring-zinc-100"
        />
      </label>


        <div className="flex flex-col w-64 text-sm relative">
            <p className="font-medium text-gray-800 pb-2">Gender</p>

            <button type="button" onClick={() => setIsgenderOpen(!isgenderOpen)} className="group flex items-center justify-between w-full text-left px-2 py-2 border rounded bg-white text-gray-700 border-gray-300  hover:bg-gray-50 focus:outline-none">
                <div className="flex items-center gap-2">
                    <span>{selectedgender}</span>
                </div>
                <ChevronsUpDown className={`w-4 h-4 transition-transform ${isgenderOpen ? "rotate-180" : ""}`} />
            </button>

            {isgenderOpen && (
                <ul className="w-64 bg-white border border-gray-300 rounded shadow-md mt-1 py-2 right-0">
                    {genders.map((gender) => (
                        <li key={gender} className={`px-2 py-2 flex items-center gap-2 cursor-pointer ${gender === selectedgender ? "bg-zinc-200 text-black" : "hover:bg-zinc-50 hover:text-zinc-900"}`} onClick={() => handleSelectgender(gender)} >
                            <span>{gender}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>







      {(status === "Profile saved." || status === "Photo updated.") && (
        <SuccessAlert message={status} />
      )}
      {status && status !== "Profile saved." && status !== "Photo updated." && (
        <FailureAlert message={status} />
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
          disabled={saving || uploading}
          className="h-12 rounded-xl bg-black px-7 text-sm font-semibold text-white transition  disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (<ButtonSpinnerLoader />) : "Save changes"}
        </button>
      </div>

    </form>
  )
}

export default EditProfile
