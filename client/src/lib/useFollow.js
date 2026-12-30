import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { useAuth } from './AuthContext'

export function useFollow(ownerId, enabled) {
  const { user } = useAuth()
  const [following, setFollowing] = useState(false)
  const isOwn = user?.id === ownerId

  useEffect(() => {
    if (!enabled || !user?.id || isOwn) return
    supabase.from('follows').select('following_id')
      .eq('follower_id', user.id).eq('following_id', ownerId).maybeSingle()
      .then(({ data }) => setFollowing(Boolean(data)))
  }, [ownerId, enabled, user?.id, isOwn])

  const toggle = async () => {
    if (!user?.id) return
    const next = !following
    setFollowing(next)

    const { error } = next
      ? await supabase.from('follows').insert({ follower_id: user.id, following_id: ownerId })
      : await supabase.from('follows').delete()
          .eq('follower_id', user.id).eq('following_id', ownerId)

    if (error) {
      console.error(error)
      setFollowing(!next)
    }
  }

  return { following, toggle, isOwn }
}