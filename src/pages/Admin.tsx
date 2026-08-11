import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useData } from '../lib/data'
import { generateWeeklyRecap } from '../lib/deepseek'
import { Avatar } from '../components/Avatar'
import {
  Users, Newspaper, Settings, Trophy, LogOut, Upload, Sparkles, Save, Loader2
} from 'lucide-react'

type Tab = 'users' | 'recap' | 'scores' | 'settings'

export function Admin() {
  const { isAdminSession, exitAdmin, user } = useAuth()
  const {
    data, updateUsers, addPost, updateSettings, setScores, setCurrentWeek
  } = useData()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('users')

  // Users state
  const [editUsers, setEditUsers] = useState(data.users)

  // Recap state
  const [week, setWeek] = useState(data.currentWeek)
  const [scoreText, setScoreText] = useState('')
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [generated, setGenerated] = useState('')
  const [generating, setGenerating] = useState(false)
  const [recapError, setRecapError] = useState('')
  const [title, setTitle] = useState('')

  // Scores state
  const [scoreWeek, setScoreWeek] = useState(data.currentWeek)
  const [scoreInputs, setScoreInputs] = useState<Record<string, string>>({})

  if (!isAdminSession) {
    navigate('/admin-login')
    return null
  }

  const saveUsers = () => {
    updateUsers(editUsers)
    alert('Users saved')
  }

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setImagePreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  const runGenerate = async () => {
    setRecapError('')
    setGenerating(true)
    setGenerated('')
    try {
      const content = await generateWeeklyRecap({
        apiKey: data.settings.deepseekApiKey,
        week,
        scoreText,
        tone: data.settings.aiTone,
        leagueName: data.settings.name,
        scoringNote: data.settings.scoringNote,
        managers: data.users.map(u => ({ displayName: u.displayName }))
      })
      setGenerated(content)
      setTitle(`Week ${week} Recap`)
    } catch (err: any) {
      setRecapError(err.message || 'Generation failed')
    } finally {
      setGenerating(false)
    }
  }

  const publishRecap = () => {
    if (!generated.trim()) return
    addPost({
      week,
      title: title || `Week ${week} Recap`,
      content: generated,
      imagePreview: imagePreview || undefined,
      author: 'AI · DeepSeek',
      published: true
    })
    setCurrentWeek(Math.max(data.currentWeek, week + 1))
    setGenerated('')
    setScoreText('')
    setImagePreview(null)
    alert('Recap published to News feed')
    setTab('recap')
  }

  const saveScores = () => {
    const scores: Record<string, number> = {}
    data.users.forEach(u => {
      const val = parseFloat(scoreInputs[u.id] || '0')
      if (!isNaN(val)) scores[u.id] = val
    })
    setScores(scoreWeek, scores)
    alert(`Week ${scoreWeek} scores saved`)
  }

  const tabs: { id: Tab; icon: any; label: string }[] = [
    { id: 'users', icon: Users, label: 'Managers' },
    { id: 'recap', icon: Newspaper, label: 'AI Recap' },
    { id: 'scores', icon: Trophy, label: 'Scores' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ]

  return (
    <div className="min-h-full bg-slate-950 pb-8">
      <div className="sticky top-0 z-20 bg-slate-950 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="font-bold text-amber-400">Admin Panel</h1>
          <p className="text-xs text-slate-500">Commissioner tools</p>
        </div>
        <button
          onClick={() => { exitAdmin(); navigate('/') }}
          className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white"
        >
          <LogOut size={16} /> Exit
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-3 py-2 overflow-x-auto border-b border-slate-800">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              tab === t.id ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      <div className="p-4">
        {/* USERS TAB */}
        {tab === 'users' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-500">Edit display names, passwords, and payment status. Username is the login ID.</p>
            {editUsers.map((u, idx) => (
              <div key={u.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <Avatar name={u.displayName} color={u.color} size="sm" />
                  <span className="text-xs text-slate-500 font-mono">{u.username}</span>
                  {u.isAdmin && <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 rounded">Admin</span>}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-500">Display Name</label>
                    <input
                      value={u.displayName}
                      onChange={e => {
                        const next = [...editUsers]
                        next[idx] = { ...u, displayName: e.target.value }
                        setEditUsers(next)
                      }}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500">Password</label>
                    <input
                      value={u.password}
                      onChange={e => {
                        const next = [...editUsers]
                        next[idx] = { ...u, password: e.target.value }
                        setEditUsers(next)
                      }}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-sm"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={u.paid}
                    onChange={e => {
                      const next = [...editUsers]
                      next[idx] = { ...u, paid: e.target.checked }
                      setEditUsers(next)
                    }}
                    className="rounded"
                  />
                  Paid ${data.settings.buyIn}
                </label>
              </div>
            ))}
            <button onClick={saveUsers} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 rounded-xl flex items-center justify-center gap-2">
              <Save size={16} /> Save Managers
            </button>
          </div>
        )}

        {/* AI RECAP TAB */}
        {tab === 'recap' && (
          <div className="space-y-4">
            <div className="bg-amber-950/30 border border-amber-800/40 rounded-xl p-3 text-xs text-amber-200/90">
              <strong>Note:</strong> DeepSeek-v4-flash is text-only. Upload the scores image for the post, then paste or type the actual scores / key results in the text box so the AI can write an accurate recap.
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400">Week Number</label>
                <input
                  type="number"
                  min={1}
                  max={18}
                  value={week}
                  onChange={e => setWeek(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm mt-1"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">AI Tone</label>
                <select
                  value={data.settings.aiTone}
                  onChange={e => updateSettings({ aiTone: e.target.value as any })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm mt-1"
                >
                  <option value="savage">Savage</option>
                  <option value="humorous">Humorous</option>
                  <option value="professional">Professional</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 flex items-center gap-1.5">
                <Upload size={12} /> Scores Image (optional, shown on post)
              </label>
              <input type="file" accept="image/*" onChange={handleImage} className="mt-1 text-sm text-slate-400" />
              {imagePreview && (
                <img src={imagePreview} alt="Scores" className="mt-2 max-h-40 rounded-lg border border-slate-700" />
              )}
            </div>

            <div>
              <label className="text-xs text-slate-400">Score notes / extracted results (required)</label>
              <textarea
                value={scoreText}
                onChange={e => setScoreText(e.target.value)}
                rows={6}
                placeholder={`Example:\nThe Commissioner – 142.3\nGridiron Guru – 118.7\nTouchdown Tony – 95.1\n...\nKey notes: CMC went off, someone left their QB on bench, etc.`}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
            </div>

            <button
              onClick={runGenerate}
              disabled={generating || !scoreText.trim()}
              className="w-full bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-medium py-2.5 rounded-xl flex items-center justify-center gap-2"
            >
              {generating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {generating ? 'Generating…' : 'Generate Recap with DeepSeek'}
            </button>

            {recapError && <p className="text-red-400 text-sm">{recapError}</p>}

            {generated && (
              <div className="space-y-3 border-t border-slate-800 pt-4">
                <div>
                  <label className="text-xs text-slate-400">Title</label>
                  <input
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Generated Recap (edit before publishing)</label>
                  <textarea
                    value={generated}
                    onChange={e => setGenerated(e.target.value)}
                    rows={12}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm mt-1"
                  />
                </div>
                <button
                  onClick={publishRecap}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 rounded-xl"
                >
                  Publish to News Feed
                </button>
              </div>
            )}
          </div>
        )}

        {/* SCORES TAB */}
        {tab === 'scores' && (
          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-400">Week</label>
              <input
                type="number"
                min={1}
                value={scoreWeek}
                onChange={e => setScoreWeek(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm mt-1"
              />
            </div>
            <div className="space-y-2">
              {data.users.map(u => (
                <div key={u.id} className="flex items-center gap-3">
                  <Avatar name={u.displayName} color={u.color} size="sm" />
                  <span className="flex-1 text-sm truncate">{u.displayName}</span>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="0.0"
                    value={scoreInputs[u.id] || ''}
                    onChange={e => setScoreInputs({ ...scoreInputs, [u.id]: e.target.value })}
                    className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-sm text-right font-mono"
                  />
                </div>
              ))}
            </div>
            <button onClick={saveScores} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 rounded-xl">
              Save Week {scoreWeek} Scores
            </button>
          </div>
        )}

        {/* SETTINGS TAB */}
        {tab === 'settings' && (
          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-400">League Name</label>
              <input
                value={data.settings.name}
                onChange={e => updateSettings({ name: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm mt-1"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs text-slate-400">Buy-in $</label>
                <input
                  type="number"
                  value={data.settings.buyIn}
                  onChange={e => updateSettings({ buyIn: Number(e.target.value) })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm mt-1"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">1st $</label>
                <input
                  type="number"
                  value={data.settings.firstPrize}
                  onChange={e => updateSettings({ firstPrize: Number(e.target.value) })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm mt-1"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">2nd $</label>
                <input
                  type="number"
                  value={data.settings.secondPrize}
                  onChange={e => updateSettings({ secondPrize: Number(e.target.value) })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm mt-1"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-400">DeepSeek API Key</label>
              <input
                type="password"
                value={data.settings.deepseekApiKey}
                onChange={e => updateSettings({ deepseekApiKey: e.target.value })}
                placeholder="sk-..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm mt-1 font-mono"
              />
              <p className="text-[10px] text-slate-500 mt-1">Stored in localStorage for now. Move to a secure backend with Firebase later.</p>
            </div>
            <div>
              <label className="text-xs text-slate-400">Scoring Note (shown in app)</label>
              <textarea
                value={data.settings.scoringNote}
                onChange={e => updateSettings({ scoringNote: e.target.value })}
                rows={3}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400">Current Week</label>
              <input
                type="number"
                value={data.currentWeek}
                onChange={e => setCurrentWeek(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm mt-1"
              />
            </div>
            <p className="text-xs text-slate-500 pt-2">
              Logged in as {user?.displayName}. Admin password is always <code className="text-amber-400">baseball</code>.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
