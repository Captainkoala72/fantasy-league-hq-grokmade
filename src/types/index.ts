export interface User {
  id: string
  username: string
  password: string
  displayName: string
  isAdmin: boolean
  paid: boolean
  color: string
}

export interface ChatMessage {
  id: string
  userId: string
  text: string
  timestamp: number
  pinned?: boolean
}

export interface DMMessage {
  id: string
  fromId: string
  toId: string
  text: string
  timestamp: number
  read: boolean
}

export interface WeeklyScore {
  week: number
  scores: Record<string, number> // userId -> points
  notes?: string
}

export interface NewsPost {
  id: string
  week: number
  title: string
  content: string
  imagePreview?: string // data URL of uploaded scores image
  author: string // "AI" or admin display name
  timestamp: number
  published: boolean
}

export interface LeagueSettings {
  name: string
  season: string
  buyIn: number
  firstPrize: number
  secondPrize: number
  deepseekApiKey: string
  aiTone: 'savage' | 'professional' | 'humorous'
  scoringNote: string
}

export interface AppData {
  users: User[]
  chat: ChatMessage[]
  dms: DMMessage[]
  scores: WeeklyScore[]
  posts: NewsPost[]
  settings: LeagueSettings
  currentWeek: number
}
