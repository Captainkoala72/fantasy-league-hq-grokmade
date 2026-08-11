import { useState, useEffect, useRef } from 'react'
import { useData } from '../lib/data'
import { useAuth } from '../lib/auth'
import { Avatar } from '../components/Avatar'
import { Send, ArrowLeft } from 'lucide-react'

export function Messages() {
  const { data, addDM, markDMsRead, getConversation } = useData()
  const { user } = useAuth()
  const [activeId, setActiveId] = useState<string | null>(null)
  const [text, setText] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  if (!user) return null

  const others = data.users.filter(u => u.id !== user.id)

  // Build conversation list sorted by last message
  const convos = others.map(o => {
    const msgs = getConversation(user.id, o.id)
    const last = msgs[msgs.length - 1]
    const unread = msgs.filter(m => m.toId === user.id && !m.read).length
    return { user: o, last, unread, msgs }
  }).sort((a, b) => (b.last?.timestamp || 0) - (a.last?.timestamp || 0))

  useEffect(() => {
    if (activeId) {
      markDMsRead(activeId, user.id)
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [activeId, data.dms.length])

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim() || !activeId) return
    addDM({ fromId: user.id, toId: activeId, text: text.trim() })
    setText('')
  }

  // Conversation view
  if (activeId) {
    const other = data.users.find(u => u.id === activeId)
    const msgs = getConversation(user.id, activeId)
    if (!other) return null

    return (
      <div className="flex flex-col h-[calc(100vh-8rem)]">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800">
          <button onClick={() => setActiveId(null)} className="text-slate-400 hover:text-white">
            <ArrowLeft size={20} />
          </button>
          <Avatar name={other.displayName} color={other.color} size="sm" />
          <span className="font-medium text-sm">{other.displayName}</span>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
          {msgs.length === 0 && (
            <p className="text-center text-sm text-slate-500 mt-8">No messages yet. Start the conversation.</p>
          )}
          {msgs.map(m => {
            const isMe = m.fromId === user.id
            return (
              <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${isMe ? 'bg-emerald-700 text-white' : 'bg-slate-800 text-slate-100'}`}>
                  {m.text}
                  <div className={`text-[10px] mt-1 ${isMe ? 'text-emerald-200/70' : 'text-slate-500'}`}>
                    {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            )
          })}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSend} className="border-t border-slate-800 p-3 flex gap-2">
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Message..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
          <button type="submit" disabled={!text.trim()} className="bg-emerald-600 disabled:opacity-40 rounded-full p-2.5 text-white">
            <Send size={18} />
          </button>
        </form>
      </div>
    )
  }

  // List view
  return (
    <div className="p-4">
      <h2 className="text-lg font-bold mb-4">Direct Messages</h2>
      <div className="space-y-1">
        {convos.map(({ user: o, last, unread }) => (
          <button
            key={o.id}
            onClick={() => setActiveId(o.id)}
            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-900 transition text-left"
          >
            <Avatar name={o.displayName} color={o.color} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm truncate">{o.displayName}</span>
                {last && (
                  <span className="text-[10px] text-slate-500">
                    {new Date(last.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 truncate">
                {last ? last.text : 'No messages yet'}
              </p>
            </div>
            {unread > 0 && (
              <span className="bg-emerald-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {unread}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
