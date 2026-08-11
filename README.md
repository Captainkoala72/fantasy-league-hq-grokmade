# League HQ — Fantasy Football Social Site

Private 8-team fantasy football league website built with **React + TypeScript + Tailwind CSS**.

## Features

- **Auth** — Simple username / password for each of the 8 managers. Display names are independent and editable by admin.
- **League Chat** — Shared board with pin support (admin).
- **Direct Messages** — Private 1-on-1 messaging between any managers.
- **AI Weekly Recaps** — Admin uploads a scores screenshot + pastes the results text → DeepSeek-v4-flash generates a full weekly recap (savage / humorous / professional tones). Published to the News feed.
- **Standings & Scores** — Cumulative table + weekly breakdown. Tracks buy-in payment status.
- **Admin Panel** (password: `baseball`)
  - Edit display names, passwords, paid status
  - Generate & publish AI recaps
  - Enter weekly scores
  - League settings + DeepSeek API key

## Important notes

- **DeepSeek-v4-flash is text-only** (no native vision). The image upload is stored for display on the post; the AI needs the score numbers / notes typed or pasted.
- All data lives in `localStorage` for now. You said you will wire up **Firebase** after deploying to Google AI Studio — the data layer is already centralized in `src/lib/data.tsx` and `src/lib/storage.ts`, so swapping storage is straightforward.
- API key is stored client-side (localStorage). Move it to a secure backend / Firebase Functions when you go live.

## Quick start

```bash
cd league-site
npm install
npm run dev
```

Open http://localhost:5173

### Demo logins

| Username      | Password  | Role          |
|---------------|-----------|---------------|
| commissioner  | admin123  | Admin manager |
| manager2      | pass2     | Manager       |
| manager3–8    | pass3–8   | Managers      |

**Admin panel password:** `baseball` (always)

## Scoring reminder (already in the app)

ESPN Standard Half-PPR + **0.5 points if the player’s NFL team wins that week, –0.5 if they lose**.

## Deploy

```bash
npm run build
```

Upload the `dist/` folder to any static host, or open the project in Google AI Studio / Firebase Hosting.

Enjoy the season.
