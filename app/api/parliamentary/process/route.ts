import { NextRequest, NextResponse } from 'next/server'
import { generateText } from 'ai'
import { tagSpeechWithPolicies, type TaggedSpeech } from '@/lib/politicalAnalysis'

export const runtime = 'nodejs'

interface RawSpeech {
  speechID?: string
  speaker?: string
  speakerGroup?: string
  date?: string
  speech?: string
  url?: string
}

async function summarizeSpeech(text: string, speaker: string): Promise<string> {
  if (!text || text.length < 50) return text ?? ''

  // Truncate very long speeches for the prompt
  const truncated = text.length > 2000 ? text.slice(0, 2000) + '...' : text

  const { text: summary } = await generateText({
    model: 'openai/gpt-4o-mini',
    system: '日本語で国会発言を1〜2文で簡潔に要約してください。政策的な主張や重要なポイントに絞ってください。',
    messages: [
      {
        role: 'user',
        content: `${speaker}の発言を要約してください：\n\n${truncated}`,
      },
    ],
  })

  return summary
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { speeches, summarize = false } = body as {
      speeches: RawSpeech[]
      summarize?: boolean
    }

    if (!speeches || !Array.isArray(speeches)) {
      return NextResponse.json(
        { success: false, error: '発言データの配列が必要です' },
        { status: 400 }
      )
    }

    const processed: TaggedSpeech[] = []

    for (const speech of speeches) {
      const text = speech.speech ?? ''
      const speaker = speech.speaker ?? '不明'
      const party = speech.speakerGroup ?? '会派不明'

      // Keyword-based policy tagging (fast, no LLM needed)
      const policyTags = tagSpeechWithPolicies(text)

      // Optional: LLM-powered summarization
      let summary = ''
      if (summarize && text.length > 50) {
        try {
          summary = await summarizeSpeech(text, speaker)
        } catch {
          // Fall back to first 150 chars if summarization fails
          summary = text.slice(0, 150) + (text.length > 150 ? '...' : '')
        }
      } else {
        summary = text.slice(0, 150) + (text.length > 150 ? '...' : '')
      }

      processed.push({
        speaker,
        party,
        policyTags,
        summary,
        speechId: speech.speechID,
        date: speech.date,
        url: speech.url,
      })
    }

    // Aggregate stats per speaker
    const speakerStats: Record<string, { speechCount: number; policyTagCounts: Record<string, number> }> = {}
    for (const s of processed) {
      if (!speakerStats[s.speaker]) {
        speakerStats[s.speaker] = { speechCount: 0, policyTagCounts: {} }
      }
      speakerStats[s.speaker].speechCount++
      for (const tag of s.policyTags) {
        speakerStats[s.speaker].policyTagCounts[tag] =
          (speakerStats[s.speaker].policyTagCounts[tag] ?? 0) + 1
      }
    }

    return NextResponse.json({
      success: true,
      processedCount: processed.length,
      speeches: processed,
      speakerStats,
    })
  } catch (error) {
    console.error('[v0] Parliamentary process error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : '処理に失敗しました' },
      { status: 500 }
    )
  }
}

// GET: fetch from Kokkai API and process in one step
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const speaker = searchParams.get('speaker') || undefined
    const any = searchParams.get('any') || undefined
    const maximumRecords = Math.min(Number(searchParams.get('maximumRecords') || '20'), 50)

    // Fetch from internal Kokkai search route
    const baseUrl = request.nextUrl.origin
    const params = new URLSearchParams({ maximumRecords: String(maximumRecords) })
    if (speaker) params.set('speaker', speaker)
    if (any) params.set('any', any)

    const kokkaiRes = await fetch(`${baseUrl}/api/kokkai/search?${params}`)
    const kokkaiData = await kokkaiRes.json()

    if (!kokkaiData.success) {
      return NextResponse.json(
        { success: false, error: 'Kokkai APIの取得に失敗しました' },
        { status: 502 }
      )
    }

    const speeches: RawSpeech[] = kokkaiData.speeches ?? []
    const processed: TaggedSpeech[] = speeches.map(s => ({
      speaker: s.speaker ?? '不明',
      party: s.speakerGroup ?? '会派不明',
      policyTags: tagSpeechWithPolicies(s.speech ?? ''),
      summary: (s.speech ?? '').slice(0, 150) + ((s.speech ?? '').length > 150 ? '...' : ''),
      speechId: s.speechID,
      date: s.date,
      url: s.url,
    }))

    return NextResponse.json({
      success: true,
      status: 'success',
      updatedCandidates: new Set(processed.map(s => s.speaker)).size,
      updatedRecords: processed.length,
      speeches: processed,
    })
  } catch (error) {
    console.error('[v0] Parliamentary process GET error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : '処理に失敗しました' },
      { status: 500 }
    )
  }
}
