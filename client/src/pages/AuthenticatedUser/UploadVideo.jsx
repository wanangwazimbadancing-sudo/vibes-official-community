import { useEffect, useState } from "react"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../lib/AuthContext"

const CATEGORIES = ["Fashion", "Electronics", "Beauty", "Food", "Gaming", "Home", "Other"]
const MAX_PHOTOS = 5
const MB = 1024 * 1024
const field = "w-full rounded-xl border border-zinc-200 px-4 py-2.5 text-sm text-black"

const uploadWithProgress = (path, file, token, onProgress) =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/videos/${path}`)
    xhr.setRequestHeader("Authorization", `Bearer ${token}`)
    xhr.setRequestHeader("apikey", import.meta.env.VITE_SUPABASE_KEY)
    xhr.setRequestHeader("Content-Type", file.type)
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(e.loaded / e.total)
    }
    xhr.onload = () =>
      xhr.status < 300 ? resolve() : reject(new Error(`Upload failed: ${xhr.responseText}`))
    xhr.onerror = () => reject(new Error("Network error during upload."))
    xhr.send(file)
  })

const UploadVideo = () => {
  const { user } = useAuth()
  const [files, setFiles] = useState([])
  const [previews, setPreviews] = useState([])
  const [caption, setCaption] = useState("")
  const [category, setCategory] = useState("")
  const [aiGenerated, setAiGenerated] = useState(false)
  const [mention, setMention] = useState("")
  const [mentions, setMentions] = useState([])
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [status, setStatus] = useState("")

  const isImage = files[0]?.type.startsWith("image/")

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f))
    setPreviews(urls)
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [files])

  const pickFiles = (event) => {
    const picked = Array.from(event.target.files)
    event.target.value = ""
    if (!picked.length) return
    setStatus("")

    const photos = picked.filter((f) => f.type.startsWith("image/"))

    if (photos.length === 0) {
      if (picked.length > 1) return setStatus("Choose only one video.")
      if (picked[0].size > 50 * MB) return setStatus("Choose a video under 50 MB.")
      return setFiles(picked)
    }

    if (photos.length !== picked.length) return setStatus("Choose photos or a video, not both.")
    if (photos.some((f) => f.size > 5 * MB)) return setStatus("Each photo must be under 5 MB.")

    // add to the photos already chosen
    const next = [...(isImage ? files : []), ...photos]
    if (next.length > MAX_PHOTOS) return setStatus(`You can add up to ${MAX_PHOTOS} photos.`)
    setFiles(next)
  }

  const addMention = async () => {
    const username = mention.trim().replace(/^@/, "").toLowerCase()
    if (!username) return
    setStatus("")
    const { data, error } = await supabase
      .from("public_profiles").select("id, username").eq("username", username).maybeSingle()
    if (error) return setStatus(error.message)
    if (!data) return setStatus("No user with that username.")
    setMentions((list) => (list.some((m) => m.id === data.id) ? list : [...list, data]))
    setMention("")
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!files.length) return setStatus("Choose a video or photos first.")

    setUploading(true)
    setProgress(0)
    setStatus("")
    const paths = []
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const urls = []

      for (const [i, file] of files.entries()) {
        const path = `${user.id}/${crypto.randomUUID()}`
        await uploadWithProgress(path, file, session.access_token, (part) =>
          setProgress(Math.round(((i + part) / files.length) * 100)))
        paths.push(path)
        urls.push(supabase.storage.from("videos").getPublicUrl(path).data.publicUrl)
      }

      const { error } = await supabase.from("videos").insert({
        owner_id: user.id,
        caption: caption.trim() || null,
        category,
        ai_generated: aiGenerated,
        mentions: mentions.map((m) => m.id),
        media_type: isImage ? "image" : "video",
        video_url: urls[0],
        storage_path: paths[0],
        image_urls: isImage ? urls : [],
      })
      if (error) throw error

      setFiles([])
      setCaption("")
      setCategory("")
      setAiGenerated(false)
      setMentions([])
      setStatus("Posted.")
    } catch (err) {
      if (paths.length) await supabase.storage.from("videos").remove(paths)
      setStatus(err.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <main className="mx-auto w-full max-w-md p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h1 className="text-2xl font-bold">Create a post</h1>

        <input type="file" multiple onChange={pickFiles} disabled={uploading}
          accept="video/mp4,video/quicktime,video/webm,image/jpeg,image/png,image/webp"
          className="w-full text-sm" />
        <p className="text-xs text-zinc-500">One video, or up to {MAX_PHOTOS} photos.</p>

        {previews.length > 0 && (
          <div className={isImage ? "grid grid-cols-3 gap-2" : ""}>
            {previews.map((url, i) => (
              <div key={url} className="relative">
                {isImage
                  ? <img src={url} alt={`Preview ${i + 1}`} className="aspect-square w-full rounded-xl object-cover" />
                  : <video src={url} controls playsInline className="max-h-96 w-full rounded-xl bg-black" />}
                <button type="button" aria-label="Remove" disabled={uploading}
                  onClick={() => setFiles((list) => list.filter((_, x) => x !== i))}
                  className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-black/70 text-white">
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        <input value={caption} maxLength={150} placeholder="Write a caption"
          onChange={(e) => setCaption(e.target.value)} className={field} />

        <select required value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
          <option value="">Choose a category</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>

        <label className="flex items-center justify-between text-sm text-zinc-700">
          AI-generated content
          <input type="checkbox" role="switch" checked={aiGenerated}
            onChange={(e) => setAiGenerated(e.target.checked)} className="size-5 accent-black" />
        </label>

        <div className="space-y-2">
          <div className="flex gap-2">
            <input value={mention} placeholder="Mention a username" className={field}
              onChange={(e) => setMention(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") { e.preventDefault(); addMention() }
              }} />
            <button type="button" onClick={addMention} className="rounded-xl bg-zinc-100 px-4 text-sm font-semibold text-black">Add</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {mentions.map((m) => (
              <button type="button" key={m.id} className="rounded-full bg-zinc-100 px-3 py-1 text-sm text-black"
                onClick={() => setMentions((list) => list.filter((x) => x.id !== m.id))}>
                @{m.username} ×
              </button>
            ))}
          </div>
        </div>

        {uploading && (
          <div>
            <progress value={progress} max={100} className="h-2 w-full accent-black" />
            <p className="text-sm text-zinc-500">{progress < 100 ? `Uploading ${progress}%` : "Finishing..."}</p>
          </div>
        )}
        {status && <p className="text-sm text-zinc-600" role="status">{status}</p>}

        <button type="submit" disabled={uploading} className="h-12 w-full rounded-xl bg-black font-semibold text-white">
          {uploading ? "Uploading..." : "Post"}
        </button>
      </form>
    </main>
  )
}

export default UploadVideo