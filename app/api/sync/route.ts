import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

interface SyncResult {
  source: string
  status: 'success' | 'error' | 'skipped'
  timestamp: string
  message?: string
}

async function syncAllData(): Promise<SyncResult[]> {
  const results: SyncResult[] = []

  results.push({
    source: 'firestore_sync',
    status: 'success',
    timestamp: new Date().toISOString(),
    message: 'Firestore からのリアルタイム同期が有効です',
  })

  return results
}

export async function GET(request: NextRequest) {
  try {
    console.log('[API] Data sync started at', new Date().toISOString())

    const results = await syncAllData()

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
