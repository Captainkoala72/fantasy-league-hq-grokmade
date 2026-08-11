import { useData } from '../lib/data'
import { Avatar } from '../components/Avatar'
import { DollarSign } from 'lucide-react'

export function Standings() {
  const { data } = useData()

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

  const paidCount = data.users.filter(u => u.paid).length
  const pot = data.users.length * data.settings.buyIn

  return (
    <div className="p-4 space-y-5">
      <div>
        <h2 className="text-lg font-bold">Standings</h2>
        <p className="text-xs text-slate-500 mt-0.5">{data.settings.scoringNote}</p>
      </div>

      {/* Prize banner */}
      <div className="bg-gradient-to-r from-amber-900/30 to-emerald-900/20 border border-amber-800/30 rounded-xl p-4 flex items-center gap-3">
        <DollarSign className="text-amber-400 shrink-0" size={24} />
        <div>
          <p className="text-sm font-medium text-amber-200">Prize Pool · ${pot}</p>
          <p className="text-xs text-slate-400">
            1st: ${data.settings.firstPrize} · 2nd: ${data.settings.secondPrize} · {paidCount}/{data.users.length} paid
          </p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-[2rem_1fr_4rem_3rem] gap-2 px-3 py-2 text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-800">
          <span>#</span>
          <span>Manager</span>
          <span className="text-right">Pts</span>
          <span className="text-center">Paid</span>
        </div>
        {ranked.map((u, i) => (
          <div
            key={u.id}
            className={`grid grid-cols-[2rem_1fr_4rem_3rem] gap-2 items-center px-3 py-3 border-b border-slate-800/50 last:border-0 ${
              i === 0 ? 'bg-amber-950/20' : i === 1 ? 'bg-slate-800/30' : ''
            }`}
          >
            <span className={`text-sm font-bold ${i === 0 ? 'text-amber-400' : i === 1 ? 'text-slate-300' : 'text-slate-500'}`}>
              {i + 1}
            </span>
            <div className="flex items-center gap-2 min-w-0">
              <Avatar name={u.displayName} color={u.color} size="sm" />
              <span className="text-sm truncate">{u.displayName}</span>
            </div>
            <span className="text-sm font-mono text-right text-slate-200">{u.total.toFixed(1)}</span>
            <span className="text-center text-sm">{u.paid ? '✅' : '❌'}</span>
          </div>
        ))}
      </div>

      {data.scores.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-slate-300 mb-2">Weekly Scores</h3>
          <div className="space-y-2">
            {[...data.scores].reverse().map(week => (
              <details key={week.week} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                <summary className="px-4 py-3 cursor-pointer text-sm font-medium hover:bg-slate-800/50">
                  Week {week.week}
                </summary>
                <div className="px-4 pb-3 space-y-1">
                  {Object.entries(week.scores)
                    .sort(([, a], [, b]) => b - a)
                    .map(([uid, pts]) => {
                      const u = data.users.find(x => x.id === uid)
                      return (
                        <div key={uid} className="flex justify-between text-sm">
                          <span className="text-slate-300">{u?.displayName || uid}</span>
                          <span className="font-mono text-slate-400">{pts.toFixed(1)}</span>
                        </div>
                      )
                    })}
                </div>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
