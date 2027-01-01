import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import { useAuth } from './AuthContext'

const PROFILE = 'id, username, display_name, avatar_url'

const formatTime = (value) => {
  const date = new Date(value)
  const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  return date.toDateString() === new Date().toDateString()
    ? time
    : `${date.toLocaleDateString([], { day: 'numeric', month: 'short' })}, ${time}`
}

export function useChat(query, selectedId) {
  const { user } = useAuth()
  const me = user?.id
  const [rows, setRows] = useState([])
  const [people, setPeople] = useState({})
  const [foundResults, setFoundResults] = useState({ userId: null, term: '', ids: [] })
  const term = query.replace(/[^\p{L}\p{N}_ ]/gu, '').trim()
  const found = useMemo(
    () => foundResults.userId === me && foundResults.term === term
      ? foundResults.ids
      : [],
    [foundResults, me, term],
  )

  const addPeople = useCallback(
    (list) => setPeople((current) => ({
      ...current,
      ...Object.fromEntries(list.map((person) => [person.id, person])),
    })),
    [],
  )

  const load = useCallback(async () => {
    if (!me) return
    const { data, error } = await supabase.from('messages').select('*')
      .order('created_at', { ascending: false }).limit(500)
    if (error) return console.error(error)
    setRows(data.reverse())

    const ids = [...new Set(data.map((m) => (m.sender_id === me ? m.recipient_id : m.sender_id)))]
    if (!ids.length) return
    const { data: profiles } = await supabase.from('public_profiles').select(PROFILE).in('id', ids)
    addPeople(profiles ?? [])
  }, [addPeople, me])

  // load once, then again whenever a new message arrives
  useEffect(() => {
    Promise.resolve().then(load)
    const channel = supabase.channel(`messages-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, load)
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'messages' }, load)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [load])

  // search for people to start a new chat with
  useEffect(() => {
    if (!term || !me) return undefined
    let stale = false
    supabase.from('public_profiles').select(PROFILE).neq('id', me)
      .or(`username.ilike.%${term}%,display_name.ilike.%${term}%`).limit(10)
      .then(({ data }) => {
        if (stale) return
        addPeople(data ?? [])
        setFoundResults({ userId: me, term, ids: (data ?? []).map((p) => p.id) })
      })
    return () => { stale = true }
  }, [term, me, addPeople])

  useEffect(() => {
    if (!me || !selectedId) return undefined

    let stale = false
    supabase.from('public_profiles').select(PROFILE).eq('id', selectedId).maybeSingle()
      .then(({ data, error }) => {
        if (stale) return
        if (error) {
          console.error('Failed to load chat recipient profile', error)
          return
        }
        addPeople(data ? [data] : [])
      })
      .catch((error) => {
        if (!stale) console.error('Failed to load chat recipient profile', error)
      })

    return () => { stale = true }
  }, [selectedId, me, addPeople])

  const conversations = useMemo(() => {
    const threads = new Map()
    rows.forEach((m) => {
      const other = m.sender_id === me ? m.recipient_id : m.sender_id
      if (!threads.has(other)) threads.set(other, [])
      threads.get(other).push(m)
    })

    // newest chats first, then search results
    const ids = [...threads.keys()].sort((a, b) =>
      threads.get(b).at(-1).created_at.localeCompare(threads.get(a).at(-1).created_at))
    ;[...found, selectedId].forEach((id) => { if (id && !ids.includes(id)) ids.push(id) })

    return ids.filter((id) => people[id]).map((id) => {
      const person = people[id]
      const thread = threads.get(id) ?? []
      const name = person.display_name || person.username
      return {
        id,
        name,
        initials: name.slice(0, 2).toUpperCase(),
        avatarColor: '#e5ded2',
        avatarUrl: person.avatar_url,
        preview: `@${person.username}`,
        time: thread.length ? formatTime(thread.at(-1).created_at) : '',
        unread: thread.filter((m) => m.recipient_id === me && !m.read_at).length,
        isContact: thread.some((m) => m.sender_id === me),
        messages: thread.map((m) => ({
          id: m.id,
          sender: m.sender_id === me ? 'me' : 'them',
          text: m.body,
          imagePath: m.image_path,
          time: formatTime(m.created_at),
        })),
      }
    })
  }, [rows, people, found, selectedId, me])

  const send = async (to, body) => {
    const { error } = await supabase.from('messages')
      .insert({ sender_id: me, recipient_id: to, body })
    if (error) {
      alert(error.message)
      return false
    }
    await load()
    return true
  }

  const sendImage = async (to, imagePath) => {
    if (!me) throw new Error('You must be signed in to send a photo.')
    const { error } = await supabase.from('messages')
      .insert({ sender_id: me, recipient_id: to, body: '', image_path: imagePath })
    if (error) throw error
    load().catch((loadError) => console.error('Failed to refresh chat after sending a photo', loadError))
  }

  const clearConversation = async (otherUserId) => {
    if (!me || !otherUserId || otherUserId === me) {
      throw new Error('Select a valid conversation to clear.')
    }

    const isInConversation = (message) =>
      (message.sender_id === me && message.recipient_id === otherUserId)
      || (message.sender_id === otherUserId && message.recipient_id === me)
    const expectedCount = rows.filter(isInConversation).length
    const { error, count } = await supabase.from('messages')
      .delete({ count: 'exact' })
      .or(`and(sender_id.eq.${me},recipient_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},recipient_id.eq.${me})`)
    if (error) throw error
    if (count !== null && count < expectedCount) {
      throw new Error('Some messages could not be cleared. Check the chat delete policy.')
    }

    setRows((current) => current.filter((message) => !isInConversation(message)))
  }

  const markRead = useCallback(async (from) => {
    const { error } = await supabase.from('messages')
      .update({ read_at: new Date().toISOString() })
      .eq('sender_id', from).eq('recipient_id', me).is('read_at', null)
    if (error) return console.error(error)
    await load()
  }, [me, load])

  return { conversations, send, sendImage, markRead, clearConversation }
}