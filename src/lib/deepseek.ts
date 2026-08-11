/**
 * DeepSeek-v4-flash is text-only (no native vision as of Aug 2026).
 * We therefore require the admin to provide a text description / OCR of the scores image.
 * The image is still stored for reference on the published post.
 */

export interface GenerateRecapParams {
  apiKey: string
  week: number
  scoreText: string
  tone: 'savage' | 'professional' | 'humorous'
  leagueName: string
  scoringNote: string
  managers: { displayName: string; points?: number }[]
}

export async function generateWeeklyRecap(params: GenerateRecapParams): Promise<string> {
  const { apiKey, week, scoreText, tone, leagueName, scoringNote, managers } = params

  if (!apiKey.trim()) {
    throw new Error('DeepSeek API key is missing. Set it in Admin → Settings.')
  }

  const toneInstructions = {
    savage: 'Be ruthless, witty, and full of trash talk. Call out bad lineups and celebrate the winners with maximum sarcasm.',
    professional: 'Write a clean, insightful, and respectful league recap suitable for a commissioner newsletter.',
    humorous: 'Keep it light, funny, and meme-adjacent. Plenty of jokes, puns, and playful roasting.'
  }

  const system = `You are the official AI league correspondent for "${leagueName}", a private 8-team fantasy football league.
Scoring: ${scoringNote}

Your job is to write a FULL weekly recap for Week ${week}.
Style: ${toneInstructions[tone]}

Structure the recap roughly like this:
1. Catchy title-style opening line
2. Overall week summary + standings movement if data allows
3. Biggest winner / biggest loser callouts
4. Notable performances or storylines
5. A short closing barb or prediction for next week

Keep it between 250–450 words. Use the managers' display names. Do not invent stats that are not supported by the provided score text. If data is incomplete, work with what you have and note it lightly.`

  const userContent = `Week ${week} scores / notes:

${scoreText}

Managers in the league:
${managers.map(m => `- ${m.displayName}${m.points !== undefined ? ` (${m.points} pts)` : ''}`).join('\n')}

Write the full weekly recap now.`

  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'deepseek-v4-flash',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: userContent }
      ],
      temperature: 0.85,
      max_tokens: 1200
    })
  })

  if (!response.ok) {
    const errText = await response.text()
    throw new Error(`DeepSeek API error ${response.status}: ${errText.slice(0, 200)}`)
  }

  const json = await response.json()
  const content = json.choices?.[0]?.message?.content
  if (!content) throw new Error('No content returned from DeepSeek')
  return content.trim()
}
