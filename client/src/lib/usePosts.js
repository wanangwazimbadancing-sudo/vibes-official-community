import { useEffect, useState } from "react"
import { supabase } from "./supabase"

export function usePosts() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from("videos")
        .select("*, products(id, title, price, image_url)")
        .order("created_at", { ascending: false })
        .limit(30)
      if (error) throw error

      const ownerIds = [...new Set(data.map((post) => post.owner_id))]
      const { data: owners, error: ownerError } = await supabase
        .from("public_profiles")
        .select("id, username, display_name, avatar_url")
        .in("id", ownerIds)
      if (ownerError) throw ownerError

      setPosts(data.map((post) => ({
        ...post,
        owner: owners.find((o) => o.id === post.owner_id),
      })))
    }

    load()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return { posts, loading, error }
}