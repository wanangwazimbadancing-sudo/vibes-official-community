import { useEffect, useState } from "react"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../lib/AuthContext"
import PageLoader from "../../Components/Loaders/PageLoader"

const StoreGate = ({ children }) => {
  const { user } = useAuth()
  const [store, setStore] = useState(undefined)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user?.id) return
    supabase.from("stores").select("*").eq("owner_id", user.id).maybeSingle()
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setStore(data)
      })
  }, [user?.id])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError("")
    setSaving(true)
    const { data, error } = await supabase
      .from("stores")
      .insert({ owner_id: user.id, name: name.trim(), description: description.trim() || null })
      .select()
      .single()
    setSaving(false)
    if (error) setError(error.message)
    else setStore(data)
  }

  if (store === undefined) return <p className="p-6">{error || (<PageLoader />)}</p>
  if (store) return children

  const field = "mt-1 w-full rounded-xl border border-zinc-200 px-4 py-2.5 text-sm text-black"

  return (
    <main className="mx-auto w-full max-w-md p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h1 className="text-2xl font-bold">Open your store</h1>
        <label className="block text-sm text-zinc-700">
          Store name
          <input required minLength={3} maxLength={40} value={name}
            onChange={(e) => setName(e.target.value)} className={field} />
        </label>
        <label className="block text-sm text-zinc-700">
          Description
          <textarea rows={3} maxLength={300} value={description}
            onChange={(e) => setDescription(e.target.value)} className={field} />
        </label>
        {error && <p className="text-sm text-red-500" role="alert">{error}</p>}
        <button type="submit" disabled={saving} className="h-12 w-full rounded-xl bg-black font-semibold text-white">
          {saving ? "Creating..." : "Create store"}
        </button>
      </form>
    </main>
  )
}

export default StoreGate