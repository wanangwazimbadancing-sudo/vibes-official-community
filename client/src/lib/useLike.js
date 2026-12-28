import { useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'
import { useAuth } from './AuthContext'

export function useLike(postId, enabled) {
  const { user } = useAuth()
  const [liked, setLiked] = useState(false)
  const [count, setCount] = useState(0)
  const busy = useRef(false)

  useEffect(() => {
    if (!enabled || !user?.id) return

    supabase.from('likes').select('*', { count: 'exact', head: true })
      .eq('post_id', postId)
      .then(({ count }) => setCount(count ?? 0))

    supabase.from('likes').select('post_id')
      .eq('post_id', postId).eq('user_id', user.id).maybeSingle()
      .then(({ data }) => setLiked(Boolean(data)))
  }, [postId, enabled, user?.id])

  const toggle = async () => {
    if (!user || busy.current) return
    busy.current = true
    const next = !liked
    setLiked(next)
    setCount((c) => c + (next ? 1 : -1))

    const { error } = next
      ? await supabase.from('likes').insert({ post_id: postId, user_id: user.id })
      : await supabase.from('likes').delete().eq('post_id', postId).eq('user_id', user.id)

    if (error) {
      console.error(error)
      setLiked(!next)
      setCount((c) => c + (next ? -1 : 1))
    }
    busy.current = false
  }

  return { liked, count, toggle }
}