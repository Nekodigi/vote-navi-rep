import { generateText } from 'ai'

export interface PoliticalScores {
  economy: number
  education: number
  security: number
  environment: number
  freedom: number
}

/**
 * ユーザーの政治的価値観をAIで分析し、5軸スコアを返す
 * Vercel AI Gatewayを使用（APIキー不要）
 */
export async function analyzeStance(userInput: string): Promise<PoliticalScores> {
  const { text } = await generateText({
    model: 'openai/gpt-4o-mini',
    system: `あなたは日本の政治アナリストです。ユーザーの意見・価値観を読み取り、以下5軸それぞれを1〜10の整数でスコアリングしてください。
economy: 経済政策（1=大きな政府・再分配重視、10=小さな政府・市場重視）
education: 教育政策（1=完全公教育重視、10=民間・競争重視）
security: 安全保障（1=対話・平和重視、10=防衛力強化重視）
environment: 環境政策（1=経済優先、10=環境最優先）
freedom: 個人の自由（1=集団・秩序重視、10=個人の自由最重視）

必ず以下のJSON形式のみで返してください（説明不要）:
{"economy":5,"education":5,"security":5,"environment":5,"freedom":5}`,
    prompt: userInput,
  })

  const cleaned = text.replace(/```json\n?|\n?```/g, '').trim()
  const scores = JSON.parse(cleaned) as PoliticalScores

  // スコアを1-10の範囲に収める
  const keys: (keyof PoliticalScores)[] = ['economy', 'education', 'security', 'environment', 'freedom']
  for (const key of keys) {
    scores[key] = Math.max(1, Math.min(10, Math.round(scores[key] ?? 5)))
  }

  return scores
}

/**
 * 政策テキストをAIで3行要約する
 */
export async function generatePolicySummary(policyText: string): Promise<string> {
  const { text } = await generateText({
    model: 'openai/gpt-4o-mini',
    system: '日本語で政策を3行以内に簡潔に要約してください。',
    prompt: policyText,
  })
  return text
}

/**
 * 候補者プロフィールからAI分析コメントを生成する
 */
export async function analyzeCandidateActivity(candidateProfile: string): Promise<string> {
  const { text } = await generateText({
    model: 'openai/gpt-4o-mini',
    system: '日本語で候補者の活動・特徴を3つの箇条書きで簡潔に分析してください。',
    prompt: candidateProfile,
  })
  return text
}
