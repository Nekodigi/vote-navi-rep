/**
 * Vercel Cron Job - 1時間ごとに国会会議録APIからデータを同期
 * vercel.json の crons 設定で定期実行
 */

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/firebase/config'
import { collection, writeBatch, getDocs, doc, serverTimestamp } from 'firebase/firestore'
import { searchKokkaiSpeeches } from '@/lib/api/kokkai'

export const runtime = 'nodejs'
export const maxDuration = 60 // 最大60秒

function formatDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

async function syncRecentSpeeches(): Promise<{ added: number; skipped: number }> {
  try {
    const now = new Date()
    const untilDate = formatDate(now)
    const oneYearAgo = new Date(now)
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)
    const fromDate = formatDate(oneYearAgo)

    console.log(`[Cron] Fetching speeches from ${fromDate} to ${untilDate}`)

    const result = await searchKokkaiSpeeches({
      from: fromDate,
      until: untilDate,
      maximumRecords: 100,
    })
    const speeches = result.speechRecord ?? []

    if (!speeches || speeches.length === 0) {
      console.log('[Cron] No speeches found in past 90 days')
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

    console.log(`[Cron] Added ${added} speeches, skipped ${skipped}`)
    return { added, skipped }
  } catch (error) {
    console.error('[Cron] Error syncing speeches:', error)
    throw error
  }
}

export async function GET(request: NextRequest) {
  // Vercel Cron の認証チェック
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    console.log('[Cron] Hourly sync started at', new Date().toISOString())

    const stats = await syncRecentSpeeches()

    console.log('[Cron] Sync completed:', stats)

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      stats,
      message: `直近30日の国会発言を同期: ${stats.added}件追加, ${stats.skipped}件スキップ`,
    })
  } catch (error) {
    console.error('[Cron] Sync error:', error)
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
