import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { Shield } from 'lucide-react'

export function AdminLogin() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { enterAdmin, isAdminSession } = useAuth()
  const navigate = useNavigate()

  if (isAdminSession) {
    navigate('/admin')
    return null
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (enterAdmin(password)) {
      navigate('/admin')
    } else {
      setError('Incorrect admin password')
    }
  }

  return (
    <div className="min-h-full flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm text-center">
        <Shield className="mx-auto text-amber-400 mb-4" size={40} />
        <h1 className="text-xl font-bold mb-1">Admin Access</h1>
        <p className="text-sm text-slate-400 mb-6">Enter the commissioner password</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Admin password"
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-center focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            autoFocus
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            className="w-full bg-amber-600 hover:bg-amber-500 text-white font-semibold py-3 rounded-xl"
          >
            Unlock Admin Panel
          </button>
        </form>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 text-sm text-slate-500 hover:text-slate-300"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
