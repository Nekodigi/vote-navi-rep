import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  syncParliamentarySpeechesFromKokkai,
  syncPoliciesFromPartyWebsites,
  updateCacheMetadata,
  recordApiResponse,
} from '@/lib/api/external-data-sources'

export const runtime = 'nodejs'

interface SyncResult {
  source: string
  status: 'success' | 'error' | 'skipped'
  timestamp: string
  message?: string
  dataCount?: number
}

async function syncAllData(supabase: any): Promise<SyncResult[]> {
  const results: SyncResult[] = []

  // 1. 国会会議録データ
  try {
    const speechResult = await syncParliamentarySpeechesFromKokkai()
    results.push({
      source: 'parliamentary_speeches',
      status: speechResult.status as 'success' | 'error' | 'skipped',
      timestamp: new Date().toISOString(),
      message: speechResult.message,
      dataCount: speechResult.count,
    })

    await updateCacheMetadata(
      'parliamentary_speeches',
      'kokkai_api',
      speechResult.status === 'placeholder' ? 'success' : 'success',
      undefined
    )
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '不明なエラー'
    results.push({
      source: 'parliamentary_speeches',
      status: 'error',
      timestamp: new Date().toISOString(),
      message: errorMessage,
    })
    await updateCacheMetadata('parliamentary_speeches', 'kokkai_api', 'error', errorMessage)
  }

  // 2. 政策データ
  try {
    const policiesResult = await syncPoliciesFromPartyWebsites()
    results.push({
      source: 'party_policies',
      status: policiesResult.status as 'success' | 'error' | 'skipped',
      timestamp: new Date().toISOString(),
      message: policiesResult.message,
      dataCount: policiesResult.count,
    })

    await updateCacheMetadata(
      'party_policies',
      'party_websites',
      policiesResult.status === 'placeholder' ? 'success' : 'success',
      undefined
    )
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '不明なエラー'
    results.push({
      source: 'party_policies',
      status: 'error',
      timestamp: new Date().toISOString(),
      message: errorMessage,
    })
    await updateCacheMetadata('party_policies', 'party_websites', 'error', errorMessage)
  }

  // 3. 既存データの確認（デモ用）
  try {
    const { data: candidates } = await supabase
      .from('candidates')
      .select('count', { count: 'exact', head: true })

    results.push({
      source: 'candidates_data',
      status: 'success',
      timestamp: new Date().toISOString(),
      message: '既存候補者データは保持中',
      dataCount: candidates?.length || 0,
    })

    await updateCacheMetadata('candidates_data', 'local', 'success', undefined)
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '不明なエラー'
    results.push({
      source: 'candidates_data',
      status: 'error',
      timestamp: new Date().toISOString(),
      message: errorMessage,
    })
  }

  return results
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    console.log('[API] Data sync started at', new Date().toISOString())

    // 全データ同期を実行
    const results = await syncAllData(supabase)

    console.log('[API] Data sync completed', results)

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      results,
      totalResults: results.length,
      successCount: results.filter((r) => r.status === 'success').length,
      errorCount: results.filter((r) => r.status === 'error').length,
      skippedCount: results.filter((r) => r.status === 'skipped').length,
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

// POST メソッド（手動トリガー用）
export async function POST(request: NextRequest) {
  return GET(request)
}
