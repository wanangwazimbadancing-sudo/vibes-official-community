import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import { useAuth } from './AuthContext'

export function useComments(postId, enabled) {
  const { user } = useAuth()
  const [comments, setComments] = useState([])

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('comments')
      .select('*').eq('post_id', postId).order('created_at')
    if (error) return console.error(error)

    const ids = [...new Set(data.map((c) => c.user_id))]
    const { data: people } = await supabase.from('public_profiles')
      .select('id, username, display_name, avatar_url').in('id', ids)

    setComments(data.map((c) => {
      const person = people?.find((p) => p.id === c.user_id)
      return {
        id: c.id,
        userId: c.user_id,
        parentId: c.parent_id ?? null,
        username: person?.username || '',
        avatarUrl: person?.avatar_url || '',
        author: person?.display_name || person?.username || 'Vibes member',
        text: c.body,
        time: new Date(c.created_at).toLocaleDateString(),
      }
    }))
  }, [postId])

  useEffect(() => {
    if (enabled) load()
  }, [enabled, load])

  const send = async (body, parentId = null) => {
    const { error } = await supabase.from('comments')
      .insert({ post_id: postId, user_id: user.id, body, parent_id: parentId })
    if (error) {
      alert(error.message)
      return false
    }
    await load()
    return true
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this comment?')) return
    const { error } = await supabase.from('comments').delete().eq('id', id)
    if (error) return alert(error.message)
    await load()
  }

  return { comments, send, remove }
}