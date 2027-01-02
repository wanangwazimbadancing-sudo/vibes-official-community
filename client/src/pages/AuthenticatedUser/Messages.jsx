import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'react-router-dom'
import { useChat } from '../../lib/useChat'
import { useAuth } from '../../lib/AuthContext'
import { supabase } from '../../lib/supabase'
import { ArrowLeft, Flag, ImagePlus, MessagesCircleIcon, MoreVertical, Pencil, Search, SendHorizonal, Smile, Trash2, UserPlus, X } from 'lucide-react'

const filters = ['All', 'Unread', 'New']
const getConversationPreview = (conversation) => {
  const latestMessage = conversation.messages[conversation.messages.length - 1]
  return latestMessage?.text || (latestMessage?.imagePath ? 'Photo' : conversation.preview)
}
const emojiReactions = [
  ['❤️', 'heart'],
  ['😂', 'laugh'],
  ['😮', 'surprise'],
  ['😢', 'sad'],
  ['🙏', 'pray'],
  ['👍', 'thumbs up'],
]
const reportReasons = [
  { id: 'spam', label: 'Spam or scam' },
  { id: 'harassment', label: 'Harassment or bullying' },
  { id: 'inappropriate', label: 'Inappropriate content' },
  { id: 'impersonation', label: 'Impersonation' },
  { id: 'other', label: 'Other' },
]

function Avatar({ conversation, size = 'size-11' }) {
  return (
    <span
      className={`relative grid ${size} shrink-0 place-items-center rounded-full text-xs font-bold text-zinc-900`}
      style={{ backgroundColor: conversation.avatarColor }}
      aria-hidden="true"
    >
      {conversation.avatarUrl
        ? <img src={conversation.avatarUrl} alt="" className="size-full rounded-full object-cover" />
        : conversation.initials}
      {conversation.isOnline && (
        <span className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-white bg-green-500" />
      )}
    </span>
  )
}

function ChatImage({ imagePath, onOpen }) {
  const [imageResult, setImageResult] = useState(null)

  useEffect(() => {
    let stale = false

    supabase.storage.from('chat-images').createSignedUrl(imagePath, 60 * 60)
      .then(({ data, error }) => {
        if (stale) return
        if (error || !data?.signedUrl) {
          console.error('Failed to load chat photo', error)
          setImageResult({ imagePath, error: 'Photo unavailable' })
          return
        }
        setImageResult({ imagePath, url: data.signedUrl })
      })
      .catch((error) => {
        if (stale) return
        console.error('Failed to load chat photo', error)
        setImageResult({ imagePath, error: 'Photo unavailable' })
      })

    return () => { stale = true }
  }, [imagePath])

  const imageUrl = imageResult?.imagePath === imagePath ? imageResult.url : ''
  const imageError = imageResult?.imagePath === imagePath ? imageResult.error : ''

  if (imageError) {
    return <p role="alert" className="p-3 text-sm text-zinc-500">{imageError}</p>
  }
  if (!imageUrl) {
    return <div role="status" className="p-3 text-sm text-zinc-500">Loading photo…</div>
  }
  return (
    <button
      type="button"
      aria-label="View shared photo"
      onClick={() => onOpen(imageUrl)}
      className="block max-w-full cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
    >
      <img src={imageUrl} alt="Shared photo" className="block max-h-80 max-w-full object-contain" />
    </button>
  )
}

export default function Messages() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const selectedConversationId = params.get('to')
  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [draft, setDraft] = useState('')
  const [editingMessage, setEditingMessage] = useState(null)
  const [isEmojiPickerVisible, setIsEmojiPickerVisible] = useState(false)
  const [shareFeedback, setShareFeedback] = useState('')
  const [isConversationMenuOpen, setIsConversationMenuOpen] = useState(false)
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false)
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false)
  const [messageToDelete, setMessageToDelete] = useState(null)
  const [isDeletingMessage, setIsDeletingMessage] = useState(false)
  const [deleteMessageError, setDeleteMessageError] = useState('')
  const [isChatActionBusy, setIsChatActionBusy] = useState(false)
  const [chatActionError, setChatActionError] = useState('')
  const [chatActionFeedback, setChatActionFeedback] = useState('')
  const [reportReason, setReportReason] = useState('')
  const [reportDetails, setReportDetails] = useState('')
  const messagesScrollRef = useRef(null)
  const photoInputRef = useRef(null)
  const searchInputRef = useRef(null)
  const conversationMenuRef = useRef(null)
  const [isPhotoSending, setIsPhotoSending] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const [imagePreviewUrl, setImagePreviewUrl] = useState('')
  const { conversations, send, sendImage, markRead, clearConversation } = useChat(query, selectedConversationId)

  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedConversationId,
  )
  const filteredConversations = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()

    return conversations.filter((conversation) => {
      const matchesSearch = !searchTerm
        || conversation.name.toLowerCase().includes(searchTerm)
        || getConversationPreview(conversation).toLowerCase().includes(searchTerm)
      const matchesFilter = activeFilter === 'All'
        || (activeFilter === 'Unread' && conversation.unread > 0)
        || (activeFilter === 'New' && !conversation.isContact)

      return matchesSearch && matchesFilter
    })
  }, [activeFilter, conversations, query])

  useEffect(() => {
    const messages = messagesScrollRef.current
    if (messages) messages.scrollTo({ top: messages.scrollHeight, behavior: 'smooth' })
  }, [selectedConversation?.id, selectedConversation?.messages.length])

  const unread = selectedConversation?.unread ?? 0

  useEffect(() => {
    if (!isConversationMenuOpen) return undefined

    const handlePointerDown = (event) => {
      if (!conversationMenuRef.current?.contains(event.target)) {
        setIsConversationMenuOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsConversationMenuOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isConversationMenuOpen])

  useEffect(() => {
    if (!imagePreviewUrl) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setImagePreviewUrl('')
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [imagePreviewUrl])

  useEffect(() => {
    if (selectedConversationId && unread > 0) markRead(selectedConversationId)
  }, [selectedConversationId, unread, markRead])

  const openConversation = (conversationId) => {
    setParams({ to: conversationId })
    setDraft('')
    setEditingMessage(null)
    setPhotoError('')
    setIsConversationMenuOpen(false)
    setIsClearDialogOpen(false)
    setIsReportDialogOpen(false)
    setMessageToDelete(null)
    setChatActionError('')
    setChatActionFeedback('')
  }

  const clearSelectedConversation = async () => {
    if (!selectedConversation) return
    setIsChatActionBusy(true)
    setChatActionError('')
    try {
      await clearConversation(selectedConversation.id)
      setIsClearDialogOpen(false)
      setChatActionFeedback('Chat cleared for both participants.')
    } catch (error) {
      console.error('Failed to clear chat', error)
      setChatActionError(error.message || 'Unable to clear this chat.')
    } finally {
      setIsChatActionBusy(false)
    }
  }

  const reportSelectedUser = async (event) => {
    event.preventDefault()
    if (!selectedConversation || !user?.id || !reportReason) return
    setIsChatActionBusy(true)
    setChatActionError('')
    try {
      const { error } = await supabase.from('user_reports').insert({
        reporter_id: user.id,
        reported_user_id: selectedConversation.id,
        reason: reportReason,
        details: reportDetails.trim() || null,
      })
      if (error?.code === '23505') {
        setChatActionError('You have already reported this user.')
        return
      }
      if (error) throw error

      setIsReportDialogOpen(false)
      setReportReason('')
      setReportDetails('')
      setChatActionFeedback('Report submitted. Thank you for helping keep Vibes safe.')
    } catch (error) {
      console.error('Failed to report chat user', error)
      setChatActionError(
        error.code === '42P01' || error.code === 'PGRST205'
          ? 'User reports are not configured yet. Apply the Supabase chat menu migration.'
          : error.message || 'Unable to submit this report.',
      )
    } finally {
      setIsChatActionBusy(false)
    }
  }

  const sendMessage = async (event) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text || !selectedConversation) return

    if (editingMessage) {
      setIsEmojiPickerVisible(false)
      if (text !== editingMessage.text) {
        const { error } = await supabase.rpc('edit_message', {
          message_id: editingMessage.id,
          new_body: text,
        })
        if (error) return alert(error.message)
        setChatActionFeedback('Message updated.')
      }
      setDraft('')
      setEditingMessage(null)
      return
    }

    setDraft('')
    setIsEmojiPickerVisible(false)
    if (!(await send(selectedConversation.id, text))) setDraft(text)
  }

  const deleteMessage = async (message) => {
    setMessageToDelete(message)
    setDeleteMessageError('')
  }

  const editMessage = (message) => {
    setEditingMessage(message)
    setDraft(message.text)
    setIsEmojiPickerVisible(false)
  }

  const confirmDeleteMessage = async () => {
    if (!messageToDelete) return
    setIsDeletingMessage(true)
    setDeleteMessageError('')
    try {
      const { error } = await supabase.from('messages')
        .delete().eq('id', messageToDelete.id)
      if (error) throw error
      if (messageToDelete.imagePath) {
        const { error: storageError } = await supabase.storage
          .from('chat-images').remove([messageToDelete.imagePath])
        if (storageError) throw storageError
      }
      setMessageToDelete(null)
      setChatActionFeedback('Message deleted.')
    } catch (error) {
      console.error('Failed to delete chat message', error)
      setDeleteMessageError(error.message || 'Unable to delete this message.')
    } finally {
      setIsDeletingMessage(false)
    }
  }

  const sendPhoto = async (event) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (!file || !selectedConversation) return

    if (!user?.id) {
      setPhotoError('You must be signed in to send a photo.')
      return
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPhotoError('Choose a JPG, PNG, or WebP image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('Photos must be 5 MB or smaller.')
      return
    }

    setPhotoError('')
    setIsPhotoSending(true)
    setIsEmojiPickerVisible(false)
    const imagePath = `${user.id}/${crypto.randomUUID()}`
    let uploaded = false

    try {
      const { error: uploadError } = await supabase.storage
        .from('chat-images')
        .upload(imagePath, file, { contentType: file.type, upsert: false })
      if (uploadError) throw uploadError
      uploaded = true
      await sendImage(selectedConversation.id, imagePath)
    } catch (error) {
      console.error('Failed to send chat photo', error)
      let cleanupFailed = false
      if (uploaded) {
        try {
          const { error: cleanupError } = await supabase.storage
            .from('chat-images').remove([imagePath])
          if (cleanupError) throw cleanupError
        } catch (cleanupError) {
          console.error('Failed to remove unsent chat photo', cleanupError)
          cleanupFailed = true
        }
      }
      setPhotoError(cleanupFailed
        ? 'The photo could not be sent, and its uploaded file could not be removed.'
        : error.message || 'Unable to send this photo.')
    } finally {
      setIsPhotoSending(false)
    }
  }

  const inviteSomeone = async () => {
    setShareFeedback('')
    try {
      if (navigator.share) {
        await navigator.share({ text: 'Join me on Vibes so we can connect and chat.' })
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText('Join me on Vibes so we can connect and chat.')
        setShareFeedback('Invite copied to clipboard.')
      } else {
        setShareFeedback('Sharing is not available in this browser.')
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Failed to share invite', error)
        setShareFeedback('Could not share the invite.')
      }
    }
  }

  return (
    <>
    <main className="h-dvh bg-white text-zinc-900 md:p-4">
      <div className="flex h-full min-w-0 overflow-hidden border-zinc-200 bg-white md:rounded-lg md:border md:shadow-sm">
        <section
          aria-label="Conversations"
          className={`${
            selectedConversation ? 'hidden md:flex' : 'flex'
          } w-full min-w-0 flex-col md:w-[340px] md:shrink-0 lg:w-[390px]`}
        >
          <header className="flex min-h-[66px] shrink-0 items-center justify-between border-b border-zinc-200 px-4">
            <h1 className="text-[22px] font-semibold">Messages</h1>

          </header>

          <label className="mx-4 mb-2 mt-3 flex h-11 shrink-0 items-center gap-2.5 rounded-full bg-zinc-100 px-3.5 text-zinc-500">
            <Search size={18} aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              aria-label="Search messages"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search"
              className="min-w-0 flex-1 bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-500"
            />
          </label>

          <div className="flex shrink-0 gap-2 overflow-x-auto px-4 py-2.5" role="tablist" aria-label="Filter conversations">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={activeFilter === filter}
                onClick={() => setActiveFilter(filter)}
                className={`min-w-[62px] rounded-full px-4 py-2 text-xs font-medium ${
                  activeFilter === filter
                    ? 'bg-black text-white'
                    : 'bg-[#f3f4f6] text-[#6b7280] '
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto px-3">
            {conversations.length === 0 && !query.trim() ? (
              <div className="grid h-full place-content-center justify-items-center px-6 text-center">
                <h2 className="text-lg font-semibold">No chats yet</h2>
                <p className="mt-2 max-w-xs text-sm text-zinc-500">
                  Invite someone to start a conversation.
                </p>
                <button
                  type="button"
                  onClick={inviteSomeone}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#000] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#10b981]/90"
                >
                  <UserPlus size={17} aria-hidden="true" />
                  Invite someone
                </button>
                {shareFeedback && (
                  <p role={shareFeedback.startsWith('Could not') ? 'alert' : 'status'} className="mt-3 text-xs text-zinc-500">
                    {shareFeedback}
                  </p>
                )}
              </div>
            ) : filteredConversations.length === 0 ? (
              <p className="py-6 text-center text-sm text-zinc-500" role="status">
                No conversations match your search or filter.
              </p>
            ) : (
              filteredConversations.map((conversation) => (
                <button
                  key={conversation.id}
                  type="button"
                  aria-label={`Open conversation with ${conversation.name}`}
                  aria-current={selectedConversationId === conversation.id ? 'true' : undefined}
                  onClick={() => openConversation(conversation.id)}
                  className={`flex min-h-[70px] w-full items-center gap-3 border-b border-zinc-200 px-2 text-left ${
                    selectedConversationId === conversation.id ? 'bg-zinc-100' : 'hover:bg-zinc-50'
                  }`}
                >
                  <Avatar conversation={conversation} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-3">
                      <span className="truncate text-sm font-semibold">{conversation.name}</span>
                      <time className="shrink-0 text-[10px] text-zinc-500">{conversation.time}</time>
                    </span>
                    <span className="mt-1 flex items-center justify-between gap-3">
                      <span className="truncate text-xs text-zinc-500">{getConversationPreview(conversation)}</span>
                      {conversation.unread > 0 && (
                        <span className="grid size-4 shrink-0 place-items-center rounded-full bg-zinc-200 text-[9px] font-bold text-zinc-800">
                          {conversation.unread}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>
        </section>

        <section
          aria-label={selectedConversation ? `Conversation with ${selectedConversation.name}` : 'Chat view'}
          className={`${
            selectedConversation ? 'flex' : 'hidden md:flex'
          } min-w-0 flex-1 flex-col border-l border-zinc-200`}
        >
          {selectedConversation ? (
            <>
              <header className="flex min-h-[66px] shrink-0 items-center gap-3 border-b border-zinc-200 bg-white px-4">
                <button
                  type="button"
                  aria-label="Back to messages"
                  onClick={() => {
                    setParams({})
                    setDraft('')
                    setEditingMessage(null)
                    setIsEmojiPickerVisible(false)
                    setIsConversationMenuOpen(false)
                    setIsClearDialogOpen(false)
                    setIsReportDialogOpen(false)
                    setMessageToDelete(null)
                    setChatActionError('')
                    setChatActionFeedback('')
                  }}
                  className="grid size-9 place-items-center rounded-full text-zinc-600 hover:bg-zinc-100 md:hidden"
                >
                  <ArrowLeft size={20} aria-hidden="true" />
                </button>
                <Avatar conversation={selectedConversation} size="size-9" />
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold">{selectedConversation.name}</h2>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {selectedConversation.isOnline ? 'Online' : 'Messages'}
                  </p>
                </div>
                <div ref={conversationMenuRef} className="relative ml-auto">
                  <button
                    type="button"
                    aria-label="Conversation options"
                    aria-haspopup="menu"
                    aria-expanded={isConversationMenuOpen}
                    onClick={() => setIsConversationMenuOpen((open) => !open)}
                    className="grid size-9 place-items-center rounded-full text-zinc-600 transition hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500"
                  >
                    <MoreVertical size={20} aria-hidden="true" />
                  </button>
                  {isConversationMenuOpen && (
                    <div
                      role="menu"
                      aria-label={`Options for ${selectedConversation.name}`}
                      className="absolute right-0 top-full z-30 mt-1 min-w-48 overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 text-sm shadow-lg"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsConversationMenuOpen(false)
                          setChatActionError('')
                          setChatActionFeedback('')
                          setIsClearDialogOpen(true)
                        }}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left text-zinc-800 transition hover:bg-zinc-50"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                        Clear chat
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsConversationMenuOpen(false)
                          setChatActionError('')
                          setChatActionFeedback('')
                          setReportReason('')
                          setReportDetails('')
                          setIsReportDialogOpen(true)
                        }}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left text-zinc-800 transition hover:bg-zinc-50"
                      >
                        <Flag size={16} aria-hidden="true" />
                        Report user
                      </button>
                    </div>
                  )}
                </div>
              </header>

              {chatActionFeedback && (
                <div
                  role="status"
                  className="flex shrink-0 items-center justify-between gap-3 border-b border-zinc-200 bg-green-50 px-4 py-2 text-xs text-green-800"
                >
                  <span>{chatActionFeedback}</span>
                  <button
                    type="button"
                    aria-label="Dismiss notification"
                    onClick={() => setChatActionFeedback('')}
                    className="grid size-6 shrink-0 place-items-center rounded-full hover:bg-green-100"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                </div>
              )}

              <div
                ref={messagesScrollRef}
                aria-live="polite"
                className="flex-1 space-y-4 overflow-y-auto bg-[#f1f1f1] px-4 py-5 sm:px-6"
              >
                {selectedConversation.messages.map((message) => {
                  const isOutgoing = message.sender === 'me'
                  return (
                    <article
                      key={message.id}
                      className={`flex flex-col ${isOutgoing ? 'items-end' : 'items-start'}`}
                    >
                      {message.imagePath ? (
                        <div className={`max-w-[84%] overflow-hidden rounded-2xl shadow-sm ${
                          isOutgoing
                            ? 'rounded-br-md bg-gray-100'
                            : 'rounded-bl-md bg-white'
                        }`}>
                          <ChatImage imagePath={message.imagePath} onOpen={setImagePreviewUrl} />
                          {message.text && (
                            <p className={`whitespace-pre-wrap break-words px-3.5 py-2.5 text-sm leading-5 ${
                              isOutgoing ? 'text-white' : 'text-zinc-900'
                            }`}>{message.text}</p>
                          )}
                        </div>
                      ) : (
                        <p className={`max-w-[84%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm leading-5 shadow-sm ${
                          isOutgoing
                            ? 'rounded-br-md bg-black text-white'
                            : 'rounded-bl-md bg-white text-zinc-900'
                        }`}>
                          {message.text}
                        </p>
                      )}
                      <div className="mt-1 flex items-center gap-2 text-[10px] text-zinc-500">
                        <time>{message.time}{message.edited && ' · edited'}</time>
                        {isOutgoing && message.text && (
                          <button
                            type="button"
                            onClick={() => editMessage(message)}
                            aria-label="Edit message"
                          >
                            <Pencil size={12} />
                          </button>
                        )}
                        {isOutgoing && (
                          <button
                            type="button"
                            onClick={() => deleteMessage(message)}
                            aria-label="Delete message"
                            className="grid w-5 h-5 shrink-0 place-items-center rounded-full text-zinc-500 bg-white "
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>

              <footer className="shrink-0 border-t border-zinc-200 bg-zinc-50 px-3 pb-3 pt-2 sm:px-5">
                {editingMessage && (
                  <div className="mb-2 flex items-center justify-between px-3 text-xs text-zinc-600">
                    <span>Editing message</span>
                    <button
                      type="button"
                      onClick={() => {
                        setDraft('')
                        setEditingMessage(null)
                      }}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-zinc-200"
                    >
                      <X size={13} aria-hidden="true" />
                      Cancel edit
                    </button>
                  </div>
                )}
                {isEmojiPickerVisible && (
                  <div id="message-emoji-picker" className="mb-2 flex gap-2 overflow-x-auto rounded-xl bg-white p-2 shadow-sm">
                    {emojiReactions.map(([emoji, label]) => (
                      <button
                        key={label}
                        type="button"
                        aria-label={`Insert ${label} emoji`}
                        onClick={() => setDraft((current) => `${current}${emoji}`)}
                        className="grid size-10 shrink-0 place-items-center rounded-full bg-zinc-100 text-xl hover:bg-zinc-200"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
                {photoError && (
                  <p role="alert" className="mb-2 px-2 text-sm text-red-600">{photoError}</p>
                )}
                {isPhotoSending && (
                  <p role="status" className="mb-2 px-2 text-sm text-zinc-500">Sending photo…</p>
                )}
                <form onSubmit={sendMessage} className="flex items-center gap-2 rounded-full bg-white px-2 py-1.5 shadow-sm focus-within:ring-1 focus-within:ring-zinc-300">
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="Choose a photo"
                    onChange={sendPhoto}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    aria-label="Add emoji"
                    aria-expanded={isEmojiPickerVisible}
                    aria-controls="message-emoji-picker"
                    onClick={() => setIsEmojiPickerVisible((visible) => !visible)}
                    className="grid size-9 shrink-0 place-items-center rounded-full text-zinc-500 hover:bg-zinc-100"
                  >
                    <Smile size={20} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Add photo"
                    title="Add photo"
                    disabled={isPhotoSending}
                    onClick={() => {
                      setPhotoError('')
                      photoInputRef.current?.click()
                    }}
                    className="grid size-9 shrink-0 place-items-center rounded-full text-zinc-500 hover:bg-zinc-100 disabled:cursor-wait disabled:opacity-50"
                  >
                    <ImagePlus size={20} aria-hidden="true" />
                  </button>
                  <input
                    type="text"
                    aria-label={editingMessage ? 'Edit message' : 'Write a message'}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onFocus={() => setIsEmojiPickerVisible(false)}
                    placeholder={editingMessage ? 'Edit message' : 'Enter text'}
                    className="min-w-0 flex-1 bg-transparent py-2 text-sm text-zinc-900 outline-none placeholder:text-zinc-500"
                  />
                  <button
                    type="submit"
                    aria-label={editingMessage ? 'Save edited message' : 'Send message'}
                    disabled={!draft.trim()}
                    className="grid size-9 shrink-0 place-items-center rounded-full text-zinc-600 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                  <SendHorizonal size={18} aria-hidden="true" />
                  </button>
                </form>
              </footer>
            </>
          ) : (
            <div className="hidden flex-1 flex-col items-center justify-center bg-zinc-50 px-8 text-center md:flex">
              <div className="grid size-20 place-items-center rounded-full bg-white shadow-sm">
                <MessagesCircleIcon size={34} strokeWidth={1.4} className="text-zinc-400" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-xl font-light text-zinc-700">Keep your conversations close</h2>
              <p className="mt-2 max-w-sm text-sm text-zinc-500">
                Select a chat from the list to continue messaging.
              </p>
            </div>
          )}
        </section>
      </div>
      {isClearDialogOpen && selectedConversation && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget && !isChatActionBusy) {
              setIsClearDialogOpen(false)
              setChatActionError('')
            }
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="clear-chat-title"
            aria-describedby="clear-chat-description"
            className="w-full max-w-sm rounded-2xl bg-white p-5 text-zinc-900 shadow-xl"
          >
            <h2 id="clear-chat-title" className="text-lg font-semibold">Clear chat?</h2>
            <p id="clear-chat-description" className="mt-2 text-sm leading-5 text-zinc-600">
              This permanently deletes all messages between you and {selectedConversation.name} for both participants.
            </p>
            {chatActionError && (
              <p role="alert" className="mt-3 text-sm text-red-600">{chatActionError}</p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={isChatActionBusy}
                onClick={() => {
                  setIsClearDialogOpen(false)
                  setChatActionError('')
                }}
                className="rounded-full px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isChatActionBusy}
                onClick={clearSelectedConversation}
                className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isChatActionBusy ? 'Clearing…' : 'Clear chat'}
              </button>
            </div>
          </section>
        </div>
      )}
      {messageToDelete && (
        <div
          className="fixed inset-0 z-[12000] flex items-center justify-center bg-black/50 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget && !isDeletingMessage) {
              setMessageToDelete(null)
              setDeleteMessageError('')
            }
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-message-title"
            aria-describedby="delete-message-description"
            className="flex min-h-[150px] w-full max-w-[400px] flex-col rounded-2xl bg-white px-8 py-7 text-zinc-900 shadow-xl"
          >
            <h2 id="delete-message-title" className="text-2xl font-medium">
              Delete message?
            </h2>
            <p id="delete-message-description" className="sr-only">
              This permanently deletes the selected message.
            </p>
            {deleteMessageError && (
              <p role="alert" className="mt-4 text-sm text-red-600">
                {deleteMessageError}
              </p>
            )}
            <div className="mt-auto flex justify-end gap-5 pt-10">
              <button
                type="button"
                disabled={isDeletingMessage}
                onClick={() => {
                  setMessageToDelete(null)
                  setDeleteMessageError('')
                }}
                className="rounded-full bg-gray-100 px-8 py-3 text-base font-semibold text-gray-700 transition  disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingMessage}
                onClick={confirmDeleteMessage}
                className="rounded-full bg-black px-9 py-3 text-base font-semibold text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeletingMessage ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </section>
        </div>
      )}
      {isReportDialogOpen && selectedConversation && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget && !isChatActionBusy) {
              setIsReportDialogOpen(false)
              setChatActionError('')
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-user-title"
            className="w-full max-w-md rounded-2xl bg-white p-5 text-zinc-900 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="report-user-title" className="text-lg font-semibold">
                  Report {selectedConversation.name}
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Choose the reason that best describes the issue.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close report dialog"
                disabled={isChatActionBusy}
                onClick={() => {
                  setIsReportDialogOpen(false)
                  setChatActionError('')
                }}
                className="grid size-8 shrink-0 place-items-center rounded-full text-zinc-500 hover:bg-zinc-100 disabled:opacity-50"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={reportSelectedUser}>
              <fieldset className="mt-4 space-y-1">
                <legend className="sr-only">Report reason</legend>
                {reportReasons.map((reason) => (
                  <label
                    key={reason.id}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-zinc-50"
                  >
                    <input
                      type="radio"
                      name="user-report-reason"
                      value={reason.id}
                      checked={reportReason === reason.id}
                      onChange={() => {
                        setReportReason(reason.id)
                        setChatActionError('')
                      }}
                      className="accent-zinc-900"
                    />
                    {reason.label}
                  </label>
                ))}
              </fieldset>
              <label className="mt-3 block text-sm font-medium text-zinc-700" htmlFor="user-report-details">
                Additional details (optional)
              </label>
              <textarea
                id="user-report-details"
                value={reportDetails}
                onChange={(event) => setReportDetails(event.target.value)}
                maxLength={1000}
                rows={3}
                placeholder="Add context to help us review this report."
                className="mt-1.5 w-full resize-y rounded-xl border border-zinc-200 p-3 text-sm outline-none focus:border-zinc-400"
              />
              {chatActionError && (
                <p role="alert" className="mt-3 text-sm text-red-600">{chatActionError}</p>
              )}
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={isChatActionBusy}
                  onClick={() => {
                    setIsReportDialogOpen(false)
                    setChatActionError('')
                  }}
                  className="rounded-full px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!reportReason || isChatActionBusy}
                  className="rounded-full bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isChatActionBusy ? 'Submitting…' : 'Submit report'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
    {imagePreviewUrl && createPortal(
      <div
        className="fixed inset-0 z-[13000] grid place-items-center bg-black/85 p-4"
        onClick={(event) => {
          if (event.target === event.currentTarget) setImagePreviewUrl('')
        }}
      >
        <section
          role="dialog"
          aria-modal="true"
          aria-label="Shared photo preview"
          className="relative flex max-h-[calc(100dvh-2rem)] max-w-[min(96vw,1200px)] items-center justify-center"
        >
          <button
            type="button"
            aria-label="Close photo preview"
            autoFocus
            onClick={() => setImagePreviewUrl('')}
            className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-zinc-800 text-zinc-100 shadow-lg transition hover:bg-zinc-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X size={20} aria-hidden="true" />
          </button>
          <img
            src={imagePreviewUrl}
            alt="Expanded shared photo"
            className="max-h-[calc(100dvh-2rem)] max-w-full rounded-lg object-contain"
          />
        </section>
      </div>,
      document.body,
    )}
    </>
  )
}