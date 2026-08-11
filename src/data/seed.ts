import type { AppData, User } from '../types'

const COLORS = [
  '#22c55e', '#3b82f6', '#a855f7', '#f59e0b',
  '#ef4444', '#06b6d4', '#ec4899', '#84cc16'
]

export const SEED_USERS: User[] = [
  { id: 'u1', username: 'commissioner', password: 'admin123', displayName: 'The Commissioner', isAdmin: true, paid: true, color: COLORS[0] },
  { id: 'u2', username: 'manager2', password: 'pass2', displayName: 'Gridiron Guru', isAdmin: false, paid: true, color: COLORS[1] },
  { id: 'u3', username: 'manager3', password: 'pass3', displayName: 'Touchdown Tony', isAdmin: false, paid: false, color: COLORS[2] },
  { id: 'u4', username: 'manager4', password: 'pass4', displayName: 'Fantasy Phenom', isAdmin: false, paid: true, color: COLORS[3] },
  { id: 'u5', username: 'manager5', password: 'pass5', displayName: 'Draft Day King', isAdmin: false, paid: false, color: COLORS[4] },
  { id: 'u6', username: 'manager6', password: 'pass6', displayName: 'Waiver Wire Wizard', isAdmin: false, paid: true, color: COLORS[5] },
  { id: 'u7', username: 'manager7', password: 'pass7', displayName: 'Red Zone Raider', isAdmin: false, paid: false, color: COLORS[6] },
  { id: 'u8', username: 'manager8', password: 'pass8', displayName: 'End Zone Elite', isAdmin: false, paid: true, color: COLORS[7] },
]

export const DEFAULT_DATA: AppData = {
  users: SEED_USERS,
  chat: [
    {
      id: 'c1',
      userId: 'u1',
      text: 'Welcome to League HQ. Chat is live. Try not to cry when you lose.',
      timestamp: Date.now() - 86400000 * 2,
      pinned: true
    },
    {
      id: 'c2',
      userId: 'u2',
      text: 'Already setting my lineup for Week 1. Who’s ready?',
      timestamp: Date.now() - 86400000
    }
  ],
  dms: [],
  scores: [],
  posts: [],
  settings: {
    name: 'Gridiron 8',
    season: '2026',
    buyIn: 35,
    firstPrize: 200,
    secondPrize: 80,
    deepseekApiKey: '',
    aiTone: 'savage',
    scoringNote: 'ESPN Standard Half-PPR + 0.5 pts if player’s NFL team wins that week, –0.5 if they lose.'
  },
  currentWeek: 1
}
