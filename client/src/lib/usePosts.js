import { useEffect, useState } from "react"
import { supabase } from "./supabase"

export function usePosts({ recentWithinMs = null, limit = 30 } = {}) {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const load = async () => {
      let query = supabase
        .from("videos")
        .select("*, products(id, title, price, image_url)")
        .order("created_at", { ascending: false })
      if (recentWithinMs !== null) {
        const now = Date.now()
        query = query
          .gte("created_at", new Date(now - recentWithinMs).toISOString())
          .lte("created_at", new Date(now).toISOString())
      }
      if (limit !== null) query = query.limit(limit)

      const { data, error } = await query
      if (error) throw error
      if (!data.length) {
        setPosts([])
        return
      }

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
  }, [recentWithinMs, limit])

  return { posts, loading, error }
}