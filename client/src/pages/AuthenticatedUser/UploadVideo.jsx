import { useState } from "react"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../lib/AuthContext"

const UploadVideo = () => {
  const { user } = useAuth()
  const [file, setFile] = useState(null)
  const [caption, setCaption] = useState("")
  const [status, setStatus] = useState("")
  const [uploading, setUploading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const form = event.target
    if (file.size > 50 * 1024 * 1024) return setStatus("Choose a video under 50 MB.")

    setUploading(true)
    setStatus("")
    const path = `${user.id}/${crypto.randomUUID()}`
    try {
      const { error: uploadError } = await supabase.storage
        .from("videos")
        .upload(path, file, { contentType: file.type })
      if (uploadError) throw uploadError

      const { data: link } = supabase.storage.from("videos").getPublicUrl(path)
      const { error } = await supabase.from("videos").insert({
        owner_id: user.id,
        caption: caption.trim() || null,
        video_url: link.publicUrl,
        storage_path: path,
      })
      if (error) {
        await supabase.storage.from("videos").remove([path])
        throw error
      }

      form.reset()
      setFile(null)
      setCaption("")
      setStatus("Video posted.")
    } catch (err) {
      setStatus(err.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <main className="mx-auto w-full max-w-md p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h1 className="text-2xl font-bold">Upload a video</h1>
        <input type="file" required accept="video/mp4,video/quicktime,video/webm"
          onChange={(e) => setFile(e.target.files[0] || null)} className="w-full text-sm" />
        <input value={caption} maxLength={150} placeholder="Write a caption"
          onChange={(e) => setCaption(e.target.value)}
          className="w-full rounded-xl border border-zinc-200 px-4 py-2.5 text-sm text-black" />
        {status && <p className="text-sm text-zinc-600" role="status">{status}</p>}
        <button type="submit" disabled={uploading} className="h-12 w-full rounded-xl bg-black font-semibold text-white">
          {uploading ? "Uploading..." : "Post"}
        </button>
      </form>
    </main>
  )
}

export default UploadVideo