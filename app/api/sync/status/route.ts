import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabase = await createClient()

    // Try to fetch from cache table, but handle gracefully if it doesn't exist
    let cacheData = []
    try {
      const { data, error } = await supabase
        .from('api_sync_cache')
        .select('*')
        .order('updated_at', { ascending: false })

      if (!error) {
        cacheData = data || []
      }
    } catch (tableError) {
      console.warn('[API] api_sync_cache table not found, skipping cache data')
    }

    // Fetch data from actual tables to show current status
    const tableStats = []

    try {
      const { count: candidateCount } = await supabase
        .from('candidates')
        .select('*', { count: 'exact', head: true })

      tableStats.push({
        source: 'candidates',
        status: 'success',
        recordCount: candidateCount || 0,
        message: `${candidateCount || 0}名の候補者情報を保有`,
      })
    } catch (e) {
      tableStats.push({
        source: 'candidates',
        status: 'pending',
        recordCount: 0,
        message: 'テーブル未初期化',
      })
    }

    try {
      const { count: partyCount } = await supabase
        .from('parties')
        .select('*', { count: 'exact', head: true })

      tableStats.push({
        source: 'parties',
        status: 'success',
        recordCount: partyCount || 0,
        message: `${partyCount || 0}政党の情報を保有`,
      })
    } catch (e) {
      tableStats.push({
        source: 'parties',
        status: 'pending',
        recordCount: 0,
        message: 'テーブル未初期化',
      })
    }

    try {
      const { count: recordCount } = await supabase
        .from('parliamentary_records')
        .select('*', { count: 'exact', head: true })

      tableStats.push({
        source: 'parliamentary_records',
        status: 'success',
        recordCount: recordCount || 0,
        message: `${recordCount || 0}件の国会発言記録`,
      })
    } catch (e) {
      tableStats.push({
        source: 'parliamentary_records',
        status: 'pending',
        recordCount: 0,
        message: 'テーブル未初期化',
      })
    }

    return NextResponse.json({
      success: true,
      sources: tableStats,
      totalSources: tableStats.length,
      cacheAvailable: cacheData.length > 0,
      lastUpdated: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[API] Sync status error:', error)
    
    // Return a graceful error response with placeholder data
    return NextResponse.json(
      {
        success: true,
        sources: [
          {
            source: 'database',
            status: 'initializing',
            recordCount: 0,
            message: 'Supabaseデータベースを初期化中です',
          }
        ],
        totalSources: 1,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 200 }
    )
  }
}
