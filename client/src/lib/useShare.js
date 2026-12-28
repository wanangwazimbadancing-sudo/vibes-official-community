import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { useAuth } from './AuthContext'

export function useShare(postId, enabled) {
  const { user } = useAuth()
  const [count, setCount] = useState(0)

  const load = async () => {
    const { count } = await supabase.from('shares')
      .select('*', { count: 'exact', head: true }).eq('post_id', postId)
    setCount(count ?? 0)
  }

  useEffect(() => {
    if (enabled) load()
  }, [postId, enabled])

  const record = async () => {
    const { error } = await supabase.from('shares')
      .insert({ post_id: postId, user_id: user.id })
    // 23505 means this person already shared it
    if (error && error.code !== '23505') console.error(error)
    await load()
  }

  return { count, record }
}