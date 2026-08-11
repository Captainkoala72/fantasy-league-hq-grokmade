import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import type { AppData, User, ChatMessage, DMMessage, NewsPost, WeeklyScore, LeagueSettings } from '../types'
import { loadData, saveData } from './storage'

interface DataContextType {
  data: AppData
  updateUsers: (users: User[]) => void
  addChatMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void
  pinChatMessage: (id: string) => void
  addDM: (msg: Omit<DMMessage, 'id' | 'timestamp' | 'read'>) => void
  markDMsRead: (fromId: string, toId: string) => void
  addPost: (post: Omit<NewsPost, 'id' | 'timestamp'>) => void
  updatePost: (id: string, updates: Partial<NewsPost>) => void
  deletePost: (id: string) => void
  setScores: (week: number, scores: Record<string, number>, notes?: string) => void
  updateSettings: (settings: Partial<LeagueSettings>) => void
  setCurrentWeek: (week: number) => void
  getUnreadDMCount: (userId: string) => number
  getConversation: (userId: string, otherId: string) => DMMessage[]
}

const DataContext = createContext<DataContextType | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(loadData)

  const persist = useCallback((next: AppData) => {
    setData(next)
    saveData(next)
  }, [])

  // Keep in sync if multiple tabs (simple)
  useEffect(() => {
    const onStorage = () => setData(loadData())
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const updateUsers = (users: User[]) => {
    persist({ ...data, users })
  }

  const addChatMessage = (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMsg: ChatMessage = {
      ...msg,
      id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now()
    }
    persist({ ...data, chat: [...data.chat, newMsg] })
  }

  const pinChatMessage = (id: string) => {
    persist({
      ...data,
      chat: data.chat.map(m => m.id === id ? { ...m, pinned: !m.pinned } : m)
    })
  }

  const addDM = (msg: Omit<DMMessage, 'id' | 'timestamp' | 'read'>) => {
    const newMsg: DMMessage = {
      ...msg,
      id: `dm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      read: false
    }
    persist({ ...data, dms: [...data.dms, newMsg] })
  }

  const markDMsRead = (fromId: string, toId: string) => {
    persist({
      ...data,
      dms: data.dms.map(m =>
        m.fromId === fromId && m.toId === toId && !m.read
          ? { ...m, read: true }
          : m
      )
    })
  }

  const addPost = (post: Omit<NewsPost, 'id' | 'timestamp'>) => {
    const newPost: NewsPost = {
      ...post,
      id: `p_${Date.now()}`,
      timestamp: Date.now()
    }
    persist({ ...data, posts: [newPost, ...data.posts] })
  }

  const updatePost = (id: string, updates: Partial<NewsPost>) => {
    persist({
      ...data,
      posts: data.posts.map(p => p.id === id ? { ...p, ...updates } : p)
    })
  }

  const deletePost = (id: string) => {
    persist({ ...data, posts: data.posts.filter(p => p.id !== id) })
  }

  const setScores = (week: number, scores: Record<string, number>, notes?: string) => {
    const existing = data.scores.findIndex(s => s.week === week)
    const entry: WeeklyScore = { week, scores, notes }
    let nextScores = [...data.scores]
    if (existing >= 0) nextScores[existing] = entry
    else nextScores.push(entry)
    nextScores.sort((a, b) => a.week - b.week)
    persist({ ...data, scores: nextScores })
  }

  const updateSettings = (settings: Partial<LeagueSettings>) => {
    persist({ ...data, settings: { ...data.settings, ...settings } })
  }

  const setCurrentWeek = (week: number) => {
    persist({ ...data, currentWeek: week })
  }

  const getUnreadDMCount = (userId: string) => {
    return data.dms.filter(m => m.toId === userId && !m.read).length
  }

  const getConversation = (userId: string, otherId: string) => {
    return data.dms
      .filter(m =>
        (m.fromId === userId && m.toId === otherId) ||
        (m.fromId === otherId && m.toId === userId)
      )
      .sort((a, b) => a.timestamp - b.timestamp)
  }

  return (
    <DataContext.Provider value={{
      data,
      updateUsers,
      addChatMessage,
      pinChatMessage,
      addDM,
      markDMsRead,
      addPost,
      updatePost,
      deletePost,
      setScores,
      updateSettings,
      setCurrentWeek,
      getUnreadDMCount,
      getConversation
    }}>
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
