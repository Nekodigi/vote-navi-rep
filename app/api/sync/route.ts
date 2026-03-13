import { NextRequest, NextResponse } from 'next/server'
import { syncRecentSpeeches, syncSpeechesBySpeaker } from '@/lib/api/sync-to-firestore'

// Cache bust - rebuild 2026-03-13

export const runtime = 'nodejs'

interface SyncResult {
  source: string
  status: 'success' | 'error' | 'skipped'
  timestamp: string
  message?: string
  added?: number
  skipped?: number
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const speaker = searchParams.get('speaker')
    const results: SyncResult[] = []

    console.log('[API] Data sync started at', new Date().toISOString())

    if (speaker) {
      // 特定議員の発言を同期
      const stats = await syncSpeechesBySpeaker(speaker)
      results.push({
        source: `kokkai_speaker_${speaker}`,
        status: 'success',
        timestamp: new Date().toISOString(),
        message: `${speaker} の発言を同期しました`,
        added: stats.added,
        skipped: stats.skipped,
      })
    } else {
      // 直近30日の全発言を同期
      const stats = await syncRecentSpeeches()
      results.push({
        source: 'kokkai_recent',
        status: 'success',
        timestamp: new Date().toISOString(),
        message: '直近30日の国会発言を同期しました',
        added: stats.added,
        skipped: stats.skipped,
      })
    }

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
