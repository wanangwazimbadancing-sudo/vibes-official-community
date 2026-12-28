import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ChevronsUpDown, MapPin, ZoomIn } from "lucide-react"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../lib/AuthContext"
import ButtonSpinnerLoader from "../Loaders/ButtonSpinnerLoader"
import SuccessAlert from "../AlertComponents/SuccessAlert"
import FailureAlert from "../AlertComponents/FailureAlert"

const CROP_SIZE = 240
const CROP_OUTPUT_SIZE = 512
const MAX_AVATAR_SIZE = 2 * 1024 * 1024

const clampCropOffset = (offset, width, height, zoom) => {
  const scale = Math.max(CROP_SIZE / width, CROP_SIZE / height) * zoom
  const maxX = Math.max(0, (width * scale - CROP_SIZE) / 2)
  const maxY = Math.max(0, (height * scale - CROP_SIZE) / 2)

  return {
    x: Math.max(-maxX, Math.min(maxX, offset.x)),
    y: Math.max(-maxY, Math.min(maxY, offset.y)),
  }
}

const EditProfile = ({ profile, onSaved, onCancel }) => {
  const { user } = useAuth()
  const [name, setName] = useState(profile.display_name || "")
  const [username, setUsername] = useState(profile.username || "")
  const [location, setLocation] = useState(profile.location || "")
  const [bio, setBio] = useState(profile.bio || "")
  const [gender, setGender] = useState(profile.gender || "")
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [cropImage, setCropImage] = useState(null)
  const [cropZoom, setCropZoom] = useState(1)
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 })
  const [cropError, setCropError] = useState("")
  const [cropping, setCropping] = useState(false)
  const [status, setStatus] = useState("")
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)
  const cropImageRef = useRef(null)
  const cropDragStartRef = useRef(null)
  const supportsLocation = Object.hasOwn(profile, "location")
  const initial = (name.trim()[0] || username.trim()[0] || "V").toUpperCase()
  const inputClass =
    "mt-2 h-[52px] w-full rounded-xl border border-zinc-200 bg-white px-4 text-base text-zinc-900 outline-none transition focus:border-zinc-500 focus:ring-2 focus:ring-zinc-100"

  useEffect(() => {
    if (!avatarPreview) return undefined
    return () => URL.revokeObjectURL(avatarPreview)
  }, [avatarPreview])

  useEffect(() => {
    if (!cropImage?.url) return undefined
    return () => URL.revokeObjectURL(cropImage.url)
  }, [cropImage?.url])

  useEffect(() => {
    if (!cropImage) return undefined

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !cropping) {
        setCropImage(null)
        setCropError("")
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [cropImage, cropping])

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file || !user) return

    if (!file.type.startsWith("image/")) {
      setStatus("Choose an image file.")
      return
    }

    if (file.size > MAX_AVATAR_SIZE) {
      setStatus("Choose an image under 2 MB.")
      return
    }

    setStatus("")
    setCropZoom(1)
    setCropOffset({ x: 0, y: 0 })
    setCropError("")
    setCropImage({
      file,
      url: URL.createObjectURL(file),
      width: 0,
      height: 0,
    })
  }

  const uploadAvatar = async (file) => {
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

  const handleCropConfirm = async () => {
    const image = cropImageRef.current
    if (!image || !cropImage?.width || !cropImage.height) return

    setCropError("")
    setCropping(true)
    try {
      const scale = Math.max(CROP_SIZE / cropImage.width, CROP_SIZE / cropImage.height) * cropZoom
      const sourceSize = CROP_SIZE / scale
      const sourceX = (cropImage.width - sourceSize) / 2 - cropOffset.x / scale
      const sourceY = (cropImage.height - sourceSize) / 2 - cropOffset.y / scale
      const canvas = document.createElement("canvas")
      canvas.width = CROP_OUTPUT_SIZE
      canvas.height = CROP_OUTPUT_SIZE

      const context = canvas.getContext("2d")
      if (!context) throw new Error("Unable to crop the selected photo.")
      context.drawImage(
        image,
        sourceX,
        sourceY,
        sourceSize,
        sourceSize,
        0,
        0,
        CROP_OUTPUT_SIZE,
        CROP_OUTPUT_SIZE,
      )

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9))
      if (!blob) throw new Error("Unable to crop the selected photo.")

      const croppedFile = new File([blob], "profile-photo.jpg", { type: "image/jpeg" })
      if (croppedFile.size > MAX_AVATAR_SIZE) {
        throw new Error("The cropped photo is too large. Choose a smaller image.")
      }

      setCropImage(null)
      await uploadAvatar(croppedFile)
    } catch (error) {
      setCropError(error.message || "Unable to crop the selected photo.")
    } finally {
      setCropping(false)
    }
  }

  const handleCropPointerDown = (event) => {
    if (event.button !== 0) return
    cropDragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      offset: cropOffset,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handleCropPointerMove = (event) => {
    const start = cropDragStartRef.current
    if (!start || !cropImage?.width || !cropImage.height) return
    setCropOffset(clampCropOffset({
      x: start.offset.x + event.clientX - start.x,
      y: start.offset.y + event.clientY - start.y,
    }, cropImage.width, cropImage.height, cropZoom))
  }

  const handleCropZoomChange = (event) => {
    const zoom = Number(event.target.value)
    setCropZoom(zoom)
    if (cropImage?.width && cropImage.height) {
      setCropOffset((offset) => clampCropOffset(
        offset,
        cropImage.width,
        cropImage.height,
        zoom,
      ))
    }
  }

  const closeCropPreview = () => {
    if (cropping) return
    setCropImage(null)
    setCropError("")
  }

  const handleCropKeyDown = (event) => {
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return
    event.preventDefault()
    if (!cropImage?.width || !cropImage.height) return

    const step = event.shiftKey ? 20 : 8
    const x = cropOffset.x + (event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0)
    const y = cropOffset.y + (event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0)
    setCropOffset(clampCropOffset({ x, y }, cropImage.width, cropImage.height, cropZoom))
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
    <>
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
    {cropImage && createPortal(
      <div
        className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 p-4"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeCropPreview()
        }}
      >
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="avatar-crop-title"
          className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"
        >
          <h2 id="avatar-crop-title" className="text-lg font-semibold text-zinc-900">
            Adjust profile photo
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Drag the image to reposition it, then zoom to fit.
          </p>
          <div
            role="group"
            aria-label="Profile photo crop area. Use arrow keys to reposition."
            tabIndex={0}
            onKeyDown={handleCropKeyDown}
            onPointerDown={handleCropPointerDown}
            onPointerMove={handleCropPointerMove}
            onPointerUp={() => { cropDragStartRef.current = null }}
            onPointerCancel={() => { cropDragStartRef.current = null }}
            className="relative mx-auto mt-5 size-60 touch-none cursor-move overflow-hidden rounded-full bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-500"
          >
            <img
              ref={cropImageRef}
              src={cropImage.url}
              alt=""
              draggable="false"
              onLoad={(event) => {
                const { naturalWidth, naturalHeight } = event.currentTarget
                setCropImage((current) => current?.url === cropImage.url
                  ? { ...current, width: naturalWidth, height: naturalHeight }
                  : current)
              }}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: cropImage.width
                  ? cropImage.width * Math.max(CROP_SIZE / cropImage.width, CROP_SIZE / cropImage.height) * cropZoom
                  : "100%",
                height: cropImage.height
                  ? cropImage.height * Math.max(CROP_SIZE / cropImage.width, CROP_SIZE / cropImage.height) * cropZoom
                  : "100%",
                maxWidth: "none",
                objectFit: cropImage.width ? undefined : "cover",
                transform: `translate(calc(-50% + ${cropOffset.x}px), calc(-50% + ${cropOffset.y}px))`,
                userSelect: "none",
                pointerEvents: "none",
              }}
            />
          </div>
          <label className="mt-5 flex items-center gap-3 text-sm text-zinc-700">
            <ZoomIn size={18} aria-hidden="true" />
            <span className="sr-only">Zoom profile photo</span>
            <input
              type="range"
              min="1"
              max="3"
              step="0.01"
              value={cropZoom}
              onChange={handleCropZoomChange}
              aria-label="Zoom profile photo"
              className="w-full accent-black"
            />
          </label>
          {cropError && (
            <p role="alert" className="mt-3 text-sm text-red-600">{cropError}</p>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={closeCropPreview}
              disabled={cropping}
              className="h-11 rounded-xl border border-zinc-300 px-5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCropConfirm}
              disabled={cropping || !cropImage.width || !cropImage.height}
              className="h-11 rounded-xl bg-black px-5 text-sm font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {cropping ? "Cropping..." : "Crop & upload"}
            </button>
          </div>
        </section>
      </div>,
      document.body,
    )}
    </>
  )
}

export default EditProfile
