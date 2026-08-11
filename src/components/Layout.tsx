import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { MessageSquare, Users, Newspaper, Trophy, Settings, LogOut, Home, Shield } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { useData } from '../lib/data'

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/chat', icon: MessageSquare, label: 'Chat' },
  { to: '/messages', icon: Users, label: 'DMs' },
  { to: '/news', icon: Newspaper, label: 'News' },
  { to: '/standings', icon: Trophy, label: 'Standings' },
]

export function Layout() {
  const { user, logout, isAdminSession } = useAuth()
  const { getUnreadDMCount, data } = useData()
  const navigate = useNavigate()

  if (!user) return null

  const unread = getUnreadDMCount(user.id)

  return (
    <div className="flex flex-col h-full max-w-lg mx-auto bg-slate-950 relative">
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="font-bold text-lg text-emerald-400 leading-tight">{data.settings.name}</h1>
          <p className="text-xs text-slate-400">{user.displayName}</p>
        </div>
        <div className="flex items-center gap-2">
          {isAdminSession && (
            <button
              onClick={() => navigate('/admin')}
              className="p-2 rounded-lg bg-amber-500/20 text-amber-400"
              title="Admin Panel"
            >
              <Shield size={18} />
            </button>
          )}
          <button
            onClick={() => navigate('/admin-login')}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-200"
            title="Admin access"
          >
            <Settings size={18} />
          </button>
          <button
            onClick={() => { logout(); navigate('/login') }}
            className="p-2 rounded-lg text-slate-400 hover:text-red-400"
            title="Log out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur border-t border-slate-800 pb-safe">
        <div className="max-w-lg mx-auto flex justify-around items-center h-16">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-colors relative ${
                  isActive ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              <Icon size={22} />
              <span className="text-[10px] font-medium">{label}</span>
              {to === '/messages' && unread > 0 && (
                <span className="absolute top-0 right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
