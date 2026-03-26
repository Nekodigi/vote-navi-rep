import { NextRequest, NextResponse } from 'next/server'
import { generateText, Output } from 'ai'
import { z } from 'zod'
import {
  normalizePolicyVector,
  calculateIdeologyPosition,
  rankCandidates,
  type PolicyVector,
} from '@/lib/politicalAnalysis'
import policiesData from '@/data/policies.json'

export const runtime = 'nodejs'

const PolicyVectorSchema = z.object({
  economy: z.number().min(-1).max(1).nullable(),
  welfare: z.number().min(-1).max(1).nullable(),
  environment: z.number().min(-1).max(1).nullable(),
  diplomacy: z.number().min(-1).max(1).nullable(),
  governance: z.number().min(-1).max(1).nullable(),
  topics: z.array(z.string()).nullable(),
  reasoning: z.string().nullable(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text } = body

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { success: false, error: 'テキストが必要です' },
        { status: 400 }
      )
    }

    const { experimental_output } = await generateText({
      model: 'openai/gpt-4o-mini',
      output: Output.object({ schema: PolicyVectorSchema }),
      system: `あなたは日本の政治専門家です。ユーザーの意見を読み、5つの政策軸でスコアを算出してください。

各軸は -1 から +1 の値で表します：
- economy: -1（介入主義・規制強化）〜 +1（自由市場・規制緩和）
- welfare: -1（給付縮小・自助）〜 +1（給付拡充・公助）
- environment: -1（開発優先）〜 +1（環境保護優先）
- diplomacy: -1（平和主義・外交重視）〜 +1（積極的防衛・日米同盟強化）
- governance: -1（地方分権・脱中央）〜 +1（中央集権・強い政府）

また、意見に含まれる政策トピックを日本語で3〜5個抽出してください。
スコアは慎重に判断し、中立的な意見には 0 に近い値を使用してください。`,
      messages: [
        {
          role: 'user',
          content: `以下の政治的意見を分析してください：\n\n${text}`,
        },
      ],
    })

    const raw = experimental_output
    const userVector = normalizePolicyVector({
      economy: raw.economy ?? 0,
      welfare: raw.welfare ?? 0,
      environment: raw.environment ?? 0,
      diplomacy: raw.diplomacy ?? 0,
      governance: raw.governance ?? 0,
    })

    const ideologyPosition = calculateIdeologyPosition(userVector)

    // 政党ベクターをPolicyVector形式に変換
    const partyVectors: Record<string, PolicyVector> = {}
    for (const [name, data] of Object.entries(policiesData.parties)) {
      partyVectors[name] = normalizePolicyVector(data.vector)
    }

    const rankings = rankCandidates(userVector, partyVectors)

    return NextResponse.json({
      success: true,
      vector: userVector,
      topics: raw.topics ?? [],
      reasoning: raw.reasoning ?? '入力いただいた意見を分析させていただきました。',
      ideologyPosition,
      partyRankings: rankings.map(r => ({
        party: r.candidate,
        score: Math.min(100, Math.max(0, r.score)), // Ensure 0-100 range
        explanation: r.explanation,
        alignedPolicies: r.alignedPolicies,
        color: (policiesData.parties as any)[r.candidate]?.color ?? '#6366f1',
        shortName: (policiesData.parties as any)[r.candidate]?.shortName ?? r.candidate,
      })),
    })
  } catch (error) {
    console.error('[v0] Diagnosis analyze error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : '分析に失敗しました' },
      { status: 500 }
    )
  }
}
