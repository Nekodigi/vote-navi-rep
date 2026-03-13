import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/firebase/config'
import { collection, writeBatch, getDocs, doc, serverTimestamp } from 'firebase/firestore'
import { searchKokkaiSpeeches } from '@/lib/api/kokkai'

// Cache bust - rebuild v6: 2026-03-13

export const runtime = 'nodejs'

interface SyncResult {
  source: string
  status: 'success' | 'error' | 'skipped'
  timestamp: string
  message?: string
  added?: number
  skipped?: number
}

async function syncRecentSpeeches(): Promise<{ added: number; skipped: number }> {
  try {
    // 現在の日付
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    
    // 90日前の日付を直接計算
    const ninetyDaysAgo = new Date(today)
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)

    // 日付をYYYY-MM-DD形式に統一
    const fromDate = ninetyDaysAgo.toISOString().split('T')[0]
    const untilDate = today.toISOString().split('T')[0]

    console.log(`[Sync] Fetching speeches from ${fromDate} to ${untilDate}`)
    console.log(`[Sync] 90 days ago date: ${ninetyDaysAgo.toISOString()}, today: ${today.toISOString()}`)

    const result = await searchKokkaiSpeeches({
      from: fromDate,
      until: untilDate,
      maximumRecords: 100,
    })
    const speeches = result.speechRecord ?? []

    if (!speeches || speeches.length === 0) {
      console.log('[Sync] No speeches found in past 90 days')
      return { added: 0, skipped: 0 }
    }

    // 既存の speech_id を取得
    const existingDocs = await getDocs(collection(db, 'parliamentary_records'))
    const existingIds = new Set(existingDocs.docs.map(doc => doc.get('speech_id')))

    // バッチ書き込み
    const batch = writeBatch(db)
    let added = 0
    let skipped = 0

    for (const speech of speeches) {
      if (!existingIds.has(speech.speechID)) {
        const docRef = doc(collection(db, 'parliamentary_records'), speech.speechID)
        const sanitize = (v: unknown) => (v === undefined ? null : v)

        batch.set(docRef, {
          speech_id: sanitize(speech.speechID),
          speaker: sanitize(speech.speaker),
          speaker_group: sanitize(speech.speakerGroup),
          name_of_house: sanitize(speech.nameOfHouse),
          date: sanitize(speech.date),
          speech_content: sanitize(speech.speech),
          url: sanitize(speech.url),
          synced_at: serverTimestamp(),
        })
        added++
      } else {
        skipped++
      }
    }

    if (added > 0) {
      await batch.commit()
    }

    console.log(`[Sync] Added ${added} speeches, skipped ${skipped}`)
    return { added, skipped }
  } catch (error) {
    console.error('[Sync] Error syncing speeches:', error)
    throw error
  }
}

export async function GET(request: NextRequest) {
  try {
    console.log('[API] Data sync started at', new Date().toISOString())

    const stats = await syncRecentSpeeches()
    const results: SyncResult[] = [
      {
        source: 'kokkai_recent',
        status: 'success',
        timestamp: new Date().toISOString(),
        message: '直近30日の国会発言を同期しました',
        added: stats.added,
        skipped: stats.skipped,
      }
    ]

    console.log('[API] Data sync completed', results)

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      results,
      totalResults: results.length,
    })
  } catch (error) {
    console.error('[API] Sync error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : '不明なエラー',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  return GET(request)
}
