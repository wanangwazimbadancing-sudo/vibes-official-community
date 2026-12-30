import { useId, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { supabase } from '../../../lib/supabase'

const pathOf = (url) => url?.split('/videos/')[1]

const DeletePostButton = ({
  postId,
  className = "absolute right-3 top-4 z-30 grid size-9 place-items-center rounded-full bg-black/50 text-white disabled:opacity-50",
  iconSize = 16,
}) => {
  const [deleting, setDeleting] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const headingId = useId()

  const deletePost = async () => {
    setDeleting(true)

    try {
      const { data: post, error } = await supabase.from('videos')
        .select('video_url, image_urls, products(image_url)').eq('id', postId).single()
      if (error) throw error

      const { error: deleteError } = await supabase.from('videos').delete().eq('id', postId)
      if (deleteError) throw deleteError

      // keep any photo that a product still shows
      const kept = [].concat(post.products ?? []).map((p) => pathOf(p.image_url))
      const paths = [...new Set([post.video_url, ...(post.image_urls ?? [])].map(pathOf))]
        .filter((path) => path && !kept.includes(path))
      if (paths.length) await supabase.storage.from('videos').remove(paths)

      window.location.assign('/')
    } catch (err) {
      alert(err.message)
      setDeleting(false)
    }
  }

  return (
    <>
      <button type="button" onClick={() => setConfirmOpen(true)} disabled={deleting} aria-label="Delete post"
        className={className}>
        <Trash2 size={iconSize} />
      </button>
      {confirmOpen && (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-transparent p-4">
          <section role="dialog" aria-modal="true" aria-labelledby={headingId}
            className="w-full max-w-sm rounded-2xl bg-white p-5 text-zinc-900 shadow-2xl">
            <h2 id={headingId} className="text-lg font-semibold">
              Are you sure you want to delete this post?
            </h2>
            <p className="mt-2 text-sm text-zinc-500">This cannot be undone.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmOpen(false)} disabled={deleting}
                className="rounded-lg px-4 py-2 text-sm text-zinc-600 hover:bg-zinc-100 disabled:opacity-50">
                Cancel
              </button>
              <button type="button" onClick={deletePost} disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
                {deleting ? 'Deleting...' : 'Delete post'}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}

export default DeletePostButton
