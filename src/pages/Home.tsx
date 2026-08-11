import { Link } from 'react-router-dom'
import { useData } from '../lib/data'
import { useAuth } from '../lib/auth'
import { Avatar } from '../components/Avatar'
import { Newspaper, MessageSquare, Trophy, DollarSign } from 'lucide-react'

export function Home() {
  const { data } = useData()
  const { user } = useAuth()
  if (!user) return null

  const latestPost = data.posts.find(p => p.published)
  const paidCount = data.users.filter(u => u.paid).length
  const totalPot = data.users.length * data.settings.buyIn

  // Simple cumulative standings from scores
  const totals: Record<string, number> = {}
  data.users.forEach(u => { totals[u.id] = 0 })
  data.scores.forEach(week => {
    Object.entries(week.scores).forEach(([uid, pts]) => {
      totals[uid] = (totals[uid] || 0) + pts
    })
  })
  const ranked = data.users
    .map(u => ({ ...u, total: totals[u.id] || 0 }))
    .sort((a, b) => b.total - a.total)

  return (
    <div className="p-4 space-y-5">
      {/* Welcome */}
      <div className="bg-gradient-to-br from-emerald-900/40 to-slate-900 border border-emerald-800/40 rounded-2xl p-4">
        <p className="text-slate-300 text-sm">Welcome back,</p>
        <h2 className="text-xl font-bold text-white">{user.displayName}</h2>
        <p className="text-xs text-slate-400 mt-1">Week {data.currentWeek} · {data.settings.scoringNote.slice(0, 60)}…</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <DollarSign size={14} /> Prize Pool
          </div>
          <p className="text-lg font-bold text-emerald-400">${totalPot}</p>
          <p className="text-[10px] text-slate-500">{paidCount}/{data.users.length} paid</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <Trophy size={14} /> Leader
          </div>
          <p className="text-lg font-bold text-white truncate">{ranked[0]?.displayName || '—'}</p>
          <p className="text-[10px] text-slate-500">{ranked[0]?.total.toFixed(1) || 0} pts</p>
        </div>
      </div>

      {/* Latest AI Recap */}
      <section>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-1.5">
            <Newspaper size={16} /> Latest Recap
          </h3>
          <Link to="/news" className="text-xs text-emerald-400">See all</Link>
        </div>
        {latestPost ? (
          <Link to="/news" className="block bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition">
            <p className="text-xs text-emerald-400 mb-1">Week {latestPost.week}</p>
            <p className="text-sm text-slate-200 line-clamp-3 whitespace-pre-wrap">{latestPost.content.slice(0, 180)}…</p>
          </Link>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-sm text-slate-500">
            No AI recaps yet. Commissioner will post after Week 1.
          </div>
        )}
      </section>

      {/* Mini standings */}
      <section>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-1.5">
            <Trophy size={16} /> Standings
          </h3>
          <Link to="/standings" className="text-xs text-emerald-400">Full table</Link>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          {ranked.slice(0, 5).map((u, i) => (
            <div key={u.id} className="flex items-center gap-3 px-3 py-2.5 border-b border-slate-800/60 last:border-0">
              <span className={`w-5 text-center text-xs font-bold ${i === 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                {i + 1}
              </span>
              <Avatar name={u.displayName} color={u.color} size="sm" />
              <span className="flex-1 text-sm truncate">{u.displayName}</span>
              <span className="text-sm font-mono text-slate-300">{u.total.toFixed(1)}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Quick chat teaser */}
      <Link
        to="/chat"
        className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition"
      >
        <MessageSquare className="text-emerald-400" size={20} />
        <div>
          <p className="text-sm font-medium">League Chat</p>
          <p className="text-xs text-slate-500">{data.chat.length} messages · jump in</p>
        </div>
      </Link>
    </div>
  )
}
