import { useEffect, useRef, useState } from "react"
import { Upload, X } from "lucide-react"
import { useLocation } from "react-router-dom"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../lib/AuthContext"
import FileUploading from "../../Components/Loaders/FileUploading"
import SuccessAlert from "../../Components/AlertComponents/SuccessAlert"
import FailureAlert from "../../Components/AlertComponents/FailureAlert"

const CATEGORIES = ["Fashion", "Electronics", "Beauty", "Food", "Gaming", "Home", "Other"]
const MAX_PHOTOS = 5
const MB = 1024 * 1024
const field = "w-full min-w-0 rounded-xl border border-zinc-200 px-4 py-2.5 text-sm text-black"

const getCover = (file) =>
  new Promise((resolve, reject) => {
    const video = document.createElement("video")
    const url = URL.createObjectURL(file)
    let settled = false

    const cleanup = () => {
      video.onloadeddata = null
      video.onseeked = null
      video.onerror = null
      video.removeAttribute("src")
      URL.revokeObjectURL(url)
    }
    const fail = () => {
      if (settled) return
      settled = true
      cleanup()
      reject(new Error("Couldn't get a cover from this video. Try an MP4."))
    }
    const capture = () => {
      try {
        const canvas = document.createElement("canvas")
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        const context = canvas.getContext("2d")
        if (!context) return fail()
        context.drawImage(video, 0, 0)
        canvas.toBlob((blob) => {
          if (!blob) return fail()
          if (settled) return
          settled = true
          cleanup()
          resolve(blob)
        }, "image/jpeg", 0.8)
      } catch {
        fail()
      }
    }

    video.muted = true
    video.preload = "auto"
    video.onloadeddata = () => {
      try {
        const seekTime = Number.isFinite(video.duration) && video.duration > 0
          ? Math.min(0.5, video.duration / 2)
          : 0
        if (seekTime === 0) capture()
        else video.currentTime = seekTime
      } catch {
        fail()
      }
    }
    video.onseeked = capture
    video.onerror = fail
    try {
      video.src = url
      video.load()
    } catch {
      fail()
    }
  })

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

const UploadVideo = ({ isModal = false, onClose }) => {
  const { user } = useAuth()
  const location = useLocation()
  const [files, setFiles] = useState([])
  const [previews, setPreviews] = useState([])
  const activePreviewUrls = useRef(new Set())
  const [postType, setPostType] = useState(
    () => location.state?.postType === "product" ? "product" : "post",
  )
  const [product, setProduct] = useState({ title: "", price: "", stock: "" })
  const [caption, setCaption] = useState("")
  const [category, setCategory] = useState("")
  const [aiGenerated, setAiGenerated] = useState(false)
  const [mention, setMention] = useState("")
  const [mentions, setMentions] = useState([])
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [toast, setToast] = useState(null)
  const toastId = useRef(0)

  const isProduct = postType === "product"
  const isImage = files[0]?.type.startsWith("image/")
  const setStatus = (message, type = "error") => {
    if (!message) {
      setToast(null)
      return
    }
    toastId.current += 1
    setToast({ id: toastId.current, message, type })
  }
  const setField = (key) => (event) =>
    setProduct((currentProduct) => ({ ...currentProduct, [key]: event.target.value }))

  useEffect(() => () => {
    activePreviewUrls.current.forEach((url) => URL.revokeObjectURL(url))
    activePreviewUrls.current.clear()
  }, [])

  useEffect(() => {
    if (!isModal) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isModal])

  useEffect(() => {
    if (!isModal) return undefined
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !uploading) onClose?.()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isModal, onClose, uploading])

  const replaceFiles = (nextFiles) => {
    const nextPreviews = nextFiles.map((file) => {
      const url = URL.createObjectURL(file)
      activePreviewUrls.current.add(url)
      return url
    })
    previews.forEach((url) => {
      URL.revokeObjectURL(url)
      activePreviewUrls.current.delete(url)
    })
    setFiles(nextFiles)
    setPreviews(nextPreviews)
  }

  const pickFiles = (event) => {
    const picked = Array.from(event.target.files)
    event.target.value = ""
    if (!picked.length) return
    setStatus("")

    const photos = picked.filter((f) => f.type.startsWith("image/"))

    if (photos.length === 0) {
      if (picked.length > 1) return setStatus("Choose only one video.")
      if (picked[0].size > 50 * MB) return setStatus("Choose a video under 50 MB.")
      return replaceFiles(picked)
    }

    if (photos.length !== picked.length) return setStatus("Choose photos or a video, not both.")
    if (photos.some((f) => f.size > 5 * MB)) return setStatus("Each photo must be under 5 MB.")

    // add to the photos already chosen
    const next = [...(isImage ? files : []), ...photos]
    if (next.length > MAX_PHOTOS) return setStatus(`You can add up to ${MAX_PHOTOS} photos.`)
    replaceFiles(next)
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
    if (isProduct && product.title.trim().length < 2) {
      return setStatus("Enter a product title with at least 2 characters.")
    }

    setUploading(true)
    setProgress(0)
    setStatus("")
    const paths = []
    let postId = null
    try {
      const { data, error: sessionError } = await supabase.auth.getSession()
      if (sessionError) throw sessionError
      const session = data.session
      if (!session?.access_token || !user?.id) throw new Error("Please log in to upload.")
      const urls = []
      let storeId

      if (isProduct) {
        const { data: store, error: storeError } = await supabase.from("stores")
          .select("id")
          .eq("owner_id", user.id)
          .maybeSingle()
        if (storeError) throw storeError
        if (!store) throw new Error("Open your store first, on the Store page.")
        storeId = store.id
      }

      for (const [i, file] of files.entries()) {
        const path = `${user.id}/${crypto.randomUUID()}`
        paths.push(path)
        await uploadWithProgress(path, file, session.access_token, (part) =>
          setProgress(Math.round(((i + part) / files.length) * 100)))
        urls.push(supabase.storage.from("videos").getPublicUrl(path).data.publicUrl)
      }

      const { data: post, error } = await supabase.from("videos").insert({
        owner_id: user.id,
        caption: caption.trim() || null,
        category,
        ai_generated: aiGenerated,
        mentions: mentions.map((m) => m.id),
        media_type: isImage ? "image" : "video",
        video_url: urls[0],
        storage_path: paths[0],
        image_urls: isImage ? urls : [],
      }).select("id").single()
      if (error) throw error
      postId = post.id

      if (isProduct) {
        let cover = urls[0]
        if (!isImage) {
          const coverPath = `${user.id}/${crypto.randomUUID()}`
          paths.push(coverPath)
          const { error: coverError } = await supabase.storage.from("videos")
            .upload(coverPath, await getCover(files[0]), { contentType: "image/jpeg" })
          if (coverError) throw coverError
          cover = supabase.storage.from("videos").getPublicUrl(coverPath).data.publicUrl
        }

        const { error: productError } = await supabase.from("products").insert({
          store_id: storeId,
          post_id: post.id,
          title: product.title.trim(),
          price: Number(product.price),
          stock: Number(product.stock),
          category,
          description: caption.trim() || null,
          image_url: cover,
        })
        if (productError) throw productError
      }

      replaceFiles([])
      setPostType("post")
      setProduct({ title: "", price: "", stock: "" })
      setCaption("")
      setCategory("")
      setAiGenerated(false)
      setMentions([])
      setStatus(isProduct ? "Product posted to your store." : "Posted.", "success")
    } catch (error) {
      const cleanupErrors = []
      if (postId) {
        try {
          const { error: deleteError } = await supabase.from("videos").delete().eq("id", postId)
          if (deleteError) cleanupErrors.push(deleteError.message)
        } catch (deleteError) {
          cleanupErrors.push(deleteError.message)
        }
      }
      if (paths.length) {
        try {
          const { error: removeError } = await supabase.storage.from("videos").remove(paths)
          if (removeError) cleanupErrors.push(removeError.message)
        } catch (removeError) {
          cleanupErrors.push(removeError.message)
        }
      }
      const cleanupMessage = cleanupErrors.length
        ? ` Cleanup also failed: ${cleanupErrors.join("; ")}`
        : ""
      setStatus(`${error.message || "Upload failed."}${cleanupMessage}`)
    } finally {
      setUploading(false)
    }
  }

  const content = (
    <>
      {toast?.type === "success" ? (
        <SuccessAlert key={toast.id} message={toast.message} />
      ) : toast ? (
        <FailureAlert key={toast.id} message={toast.message} />
      ) : null}
      <form
        onSubmit={handleSubmit}
        className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-12"
      >
        <div className="min-w-0 space-y-4">
          {!isModal && <h1 className="text-2xl font-bold">Create a post</h1>}
        <div className="w-full min-w-0 rounded-[28px] bg-zinc-50 p-3">
          <input
            id="post-media-upload"
            type="file"
            multiple
            onChange={pickFiles}
            disabled={uploading}
            accept="video/mp4,video/quicktime,video/webm,image/jpeg,image/png,image/webp"
            aria-describedby="post-media-upload-help"
            className="peer sr-only"
          />
          <label
            htmlFor="post-media-upload"
            className="flex min-h-[320px] w-full cursor-pointer flex-col items-center rounded-[22px] border-2 border-dashed border-zinc-500 bg-zinc-100 px-5 py-8 text-center transition-colors hover:bg-gray-50 peer-focus-visible:outline peer-focus-visible:outline-4 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue-300 peer-disabled:cursor-not-allowed peer-disabled:opacity-60"
          >
            <Upload size={34} strokeWidth={2.2} aria-hidden="true" />
            <span className="mt-5 text-lg font-semibold text-zinc-900">Upload photos or video</span>
            <span id="post-media-upload-help" className="mt-4 max-w-xs text-sm leading-6 text-zinc-500">
              Videos up to <strong className="font-semibold text-zinc-800">50 MB</strong>
              <br />
              Photos up to <strong className="font-semibold text-zinc-800">5 MB</strong> each
            </span>
            <span className="mt-auto inline-flex min-h-14 min-w-56 items-center justify-center rounded-full bg-black px-8 text-base font-semibold text-white transition-colors hover:bg-black/90">
              Upload
            </span>
          </label>
        </div>
        <p className="text-center text-xs text-zinc-500">One video, or up to {MAX_PHOTOS} photos.</p>
        </div>

        <div className="min-w-0 space-y-4">
        {previews.length > 0 && (
          <div className={`relative ${isImage ? "grid grid-cols-3 gap-2" : ""}`}>
            {previews.map((url, i) => (
              <div key={url} className="relative">
                {isImage
                  ? <img src={url} alt={`Preview ${i + 1}`} className="aspect-square w-full rounded-xl object-cover" />
                  : <video src={url} controls playsInline className="max-h-96 w-full max-w-full rounded-xl bg-black" />}
                <button type="button" aria-label="Remove" disabled={uploading}
                  onClick={() => replaceFiles(files.filter((_, x) => x !== i))}
                  className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-black/70 text-white">
                  <X size={16} strokeWidth={2.5} aria-hidden="true" />
                </button>
              </div>
            ))}
            {uploading && (
              <div
                className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-black/40"
                role="status"
                aria-live="polite"
              >
                <div className="w-24">
                  <FileUploading progress={progress} />
                </div>
              </div>
            )}
          </div>
        )}

        {!isProduct && (
          <input
            value={caption}
            maxLength={150}
            placeholder="Write a caption"
            onChange={(event) => setCaption(event.target.value)}
            className={field}
          />
        )}

        <select required value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
          <option value="">Choose a category</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>

        <div className="flex items-center justify-between gap-3">
          <label className="relative inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-900">
            <input
              type="checkbox"
              role="switch"
              checked={aiGenerated}
              disabled={uploading}
              onChange={(event) => setAiGenerated(event.target.checked)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="h-8 w-16 rounded-full bg-black transition-colors duration-200 peer-checked:bg-slate-300 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-60"
            />
            <span
              aria-hidden="true"
              className="absolute left-1 top-1 size-6 rounded-full bg-white transition-transform duration-200 ease-in-out peer-checked:translate-x-8"
            />
            <span>AI generated</span>
          </label>
          <label className="relative inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-900">
            <input
              type="checkbox"
              role="switch"
              checked={isProduct}
              disabled={uploading}
              onChange={(event) => {
                setPostType(event.target.checked ? "product" : "post")
                setStatus("")
              }}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="h-8 w-16 rounded-full bg-black transition-colors duration-200 peer-checked:bg-slate-300 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-60"
            />
            <span
              aria-hidden="true"
              className="absolute left-1 top-1 size-6 rounded-full bg-white transition-transform duration-200 ease-in-out peer-checked:translate-x-8"
            />
            <span>Product</span>
          </label>
        </div>

        {isProduct && (
          <>
            <input
              required
              minLength={2}
              maxLength={80}
              placeholder="Product title"
              value={product.title}
              onChange={setField("title")}
              disabled={uploading}
              className={field}
            />
            <input
              required
              type="number"
              min="0"
              step="0.01"
              placeholder="Price (K)"
              value={product.price}
              onChange={setField("price")}
              disabled={uploading}
              className={field}
            />
            <input
              required
              type="number"
              min="0"
              step="1"
              placeholder="Stock"
              value={product.stock}
              onChange={setField("stock")}
              disabled={uploading}
              className={field}
            />
            <input
              value={caption}
              maxLength={150}
              placeholder="Product description"
              onChange={(event) => setCaption(event.target.value)}
              disabled={uploading}
              className={field}
            />
          </>
        )}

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

        <button type="submit" disabled={uploading} className="h-12 w-full rounded-xl bg-black font-semibold text-white">
          {uploading ? "Uploading..." : "Post"}
        </button>
        </div>
      </form>
    </>
  )

  if (isModal) {
    return (
      <div
        className="fixed inset-0 z-[12000] flex items-center justify-center bg-black/50 p-3 sm:p-6"
        onClick={(event) => {
          if (event.target === event.currentTarget && !uploading) onClose?.()
        }}
      >
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="upload-dialog-title"
          className="w-full max-w-5xl overflow-hidden rounded-2xl bg-white text-zinc-900 shadow-2xl"
        >
          <header className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
            <h1 id="upload-dialog-title" className="text-xl font-semibold">Create a post</h1>
            <button
              type="button"
              aria-label="Close upload dialog"
              disabled={uploading}
              onClick={onClose}
              className="grid size-9 place-items-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </header>
          <div className="max-h-[calc(92dvh-4rem)] overflow-y-auto p-4 sm:p-6 md:p-8">
            {content}
          </div>
        </section>
      </div>
    )
  }

  return (
    <main className="mx-auto box-border w-full min-w-0 max-w-5xl p-4 sm:p-6 md:p-8">
      {content}
    </main>
  )
}

export default UploadVideo