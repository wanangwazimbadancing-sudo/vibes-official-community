import { supabase } from './supabase'

const getReadTimestampKey = (userId) => `vibes-inbox-read-at:${userId}`

export function markInboxActivityRead(userId) {
  window.localStorage.setItem(getReadTimestampKey(userId), new Date().toISOString())
}

export async function getInboxActivityCount(userId) {
  const lastReadAt = window.localStorage.getItem(getReadTimestampKey(userId))
  const { data: posts, error: postsError } = await supabase
    .from('videos')
    .select('id')
    .eq('owner_id', userId)
    .limit(1000)

  if (postsError) return { count: null, error: postsError }

  const postIds = (posts ?? []).map((post) => post.id)
  let likesRequest = postIds.length
    ? supabase.from('likes')
      .select('post_id', { count: 'exact', head: true })
      .in('post_id', postIds)
      .neq('user_id', userId)
    : Promise.resolve({ count: 0, error: null })
  if (postIds.length && lastReadAt) likesRequest = likesRequest.gt('created_at', lastReadAt)

  let followsRequest = supabase.from('follows')
    .select('follower_id', { count: 'exact', head: true })
    .eq('following_id', userId)
    .neq('follower_id', userId)
  if (lastReadAt) followsRequest = followsRequest.gt('created_at', lastReadAt)

  const [likesResult, followsResult] = await Promise.all([
    likesRequest,
    followsRequest,
  ])

  const error = likesResult.error || followsResult.error
  if (error) return { count: null, error }

  return {
    count: (likesResult.count ?? 0) + (followsResult.count ?? 0),
    error: null,
  }
}
