/**
 * Vercel Cron Job - 1時間ごとに国会会議録APIからデータを同期
 * vercel.json の crons 設定で定期実行
 */

import { NextRequest, NextResponse } from 'next/server'
import { syncRecentSpeeches } from '@/lib/api/sync-to-firestore'

export const runtime = 'nodejs'
export const maxDuration = 60 // 最大60秒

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
