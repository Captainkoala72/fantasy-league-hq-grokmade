import { useState, useRef, useEffect } from 'react'
import { useData } from '../lib/data'
import { useAuth } from '../lib/auth'
import { Avatar } from '../components/Avatar'
import { Send, Pin } from 'lucide-react'

export function Chat() {
  const { data, addChatMessage, pinChatMessage } = useData()
  const { user, isAdminSession } = useAuth()
  const [text, setText] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [data.chat.length])

  if (!user) return null

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    addChatMessage({ userId: user.id, text: text.trim() })
    setText('')
  }

  const getUser = (id: string) => data.users.find(u => u.id === id)

  const pinned = data.chat.filter(m => m.pinned)
  const regular = data.chat.filter(m => !m.pinned)

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {pinned.length > 0 && (
          <div className="space-y-2 mb-4">
            <p className="text-[10px] uppercase tracking-wider text-amber-500/80 font-semibold">Pinned</p>
            {pinned.map(msg => {
              const u = getUser(msg.userId)
              return (
                <div key={msg.id} className="bg-amber-950/30 border border-amber-800/40 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1">
                    {u && <Avatar name={u.displayName} color={u.color} size="sm" />}
                    <span className="text-xs font-medium text-amber-300">{u?.displayName || 'Unknown'}</span>
                    {isAdminSession && (
                      <button onClick={() => pinChatMessage(msg.id)} className="ml-auto text-amber-500">
                        <Pin size={14} />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-slate-200 whitespace-pre-wrap">{msg.text}</p>
                </div>
              )
            })}
          </div>
        )}

        {regular.map(msg => {
          const u = getUser(msg.userId)
          const isMe = msg.userId === user.id
          return (
            <div key={msg.id} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : ''}`}>
              {u && <Avatar name={u.displayName} color={u.color} size="sm" />}
              <div className={`max-w-[75%] ${isMe ? 'items-end' : ''}`}>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[11px] text-slate-400">{u?.displayName}</span>
                  <span className="text-[10px] text-slate-600">
                    {new Date(msg.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {isAdminSession && (
                    <button onClick={() => pinChatMessage(msg.id)} className="text-slate-600 hover:text-amber-400">
                      <Pin size={12} />
                    </button>
                  )}
                </div>
                <div className={`rounded-2xl px-3 py-2 text-sm ${isMe ? 'bg-emerald-700 text-white' : 'bg-slate-800 text-slate-100'}`}>
                  {msg.text}
                </div>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="border-t border-slate-800 p-3 flex gap-2 bg-slate-950">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Talk some trash..."
          className="flex-1 bg-slate-900 border border-slate-700 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="bg-emerald-600 disabled:opacity-40 hover:bg-emerald-500 text-white rounded-full p-2.5 transition"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  )
}
