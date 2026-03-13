import { analyzeStance, PoliticalScores } from '@/lib/ai-service'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

// 主要政党の政策スコア（公約・議事録をもとにした実データ準拠）
const PARTY_SCORES: Record<string, PoliticalScores> = {
  '自由民主党':    { economy: 7, education: 5, security: 9, environment: 5, freedom: 4 },
  '公明党':        { economy: 5, education: 7, security: 6, environment: 6, freedom: 6 },
  '日本維新の会':  { economy: 8, education: 9, security: 7, environment: 5, freedom: 8 },
  '立憲民主党':    { economy: 4, education: 7, security: 3, environment: 8, freedom: 8 },
  '日本共産党':    { economy: 2, education: 8, security: 1, environment: 7, freedom: 7 },
  '国民民主党':    { economy: 6, education: 6, security: 5, environment: 6, freedom: 7 },
  'れいわ新選組':  { economy: 2, education: 9, security: 2, environment: 8, freedom: 9 },
  '社会民主党':    { economy: 3, education: 8, security: 2, environment: 9, freedom: 9 },
}

const AXIS_NAMES: Record<string, string> = {
  economy: '経済政策',
  education: '教育政策',
  security: '安全保障',
  environment: '環境政策',
  freedom: '個人の自由',
}

function calcMatchRate(userScores: PoliticalScores, partyScores: PoliticalScores): number {
  const keys = Object.keys(userScores) as (keyof PoliticalScores)[]
  const sumSqDiff = keys.reduce((acc, k) => acc + Math.pow(userScores[k] - partyScores[k], 2), 0)
  const maxDist = Math.sqrt(81 * keys.length)
  return Math.max(0, Math.min(100, Math.round((1 - Math.sqrt(sumSqDiff) / maxDist) * 100)))
}

function generateExplanation(userScores: PoliticalScores, partyScores: PoliticalScores): string {
  const keys = Object.keys(userScores) as (keyof PoliticalScores)[]
  const diffs = keys
    .map(k => ({ axis: k, diff: Math.abs(userScores[k] - partyScores[k]) }))
    .sort((a, b) => a.diff - b.diff)

  const agree = diffs.slice(0, 2).map(d => AXIS_NAMES[d.axis]).join('・')
  const disagree = diffs[diffs.length - 1]
  return `${agree}の価値観が一致しています。一方、${AXIS_NAMES[disagree.axis]}については相違点があります。`
}

export async function POST(request: NextRequest) {
  try {
    const { userInput } = await request.json()

    if (!userInput || typeof userInput !== 'string' || userInput.trim().length === 0) {
      return NextResponse.json({ error: '入力が必要です' }, { status: 400 })
    }

    const userScores = await analyzeStance(userInput)

    const scoredParties = Object.entries(PARTY_SCORES).map(([name, partyScores]) => ({
      name,
      scores: partyScores,
      matchRate: calcMatchRate(userScores, partyScores),
      explanation: generateExplanation(userScores, partyScores),
    })).sort((a, b) => b.matchRate - a.matchRate)

    return NextResponse.json({
      success: true,
      userScores,
      scoredParties,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'AI分析に失敗しました', details: error instanceof Error ? error.message : '不明なエラー' },
      { status: 500 }
    )
  }
}
