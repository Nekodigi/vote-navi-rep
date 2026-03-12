import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabase = await createClient()

    // キャッシュメタデータから同期状態を取得
    const { data: cacheData, error } = await supabase
      .from('api_sync_cache')
      .select('*')
      .order('updated_at', { ascending: false })

    if (error) throw error

    // ソース別にグループ化
    const sourceMap = new Map<string, any>()

    for (const cache of cacheData || []) {
      if (!sourceMap.has(cache.source_name)) {
        sourceMap.set(cache.source_name, {
          source: cache.source_name,
          status: cache.sync_status,
          lastSync: cache.last_synced_at,
          message: cache.error_message,
        })
      }
    }

    const sources = Array.from(sourceMap.values())

    // 各テーブルのレコード数を取得
    const enrichedSources = await Promise.all(
      sources.map(async (source) => {
        try {
          // テーブル名を推測（source_nameから）
          let tableName = 'candidates'
          if (source.source.includes('party')) tableName = 'parties'
          if (source.source.includes('parliament')) tableName = 'parliamentary_records'
          if (source.source.includes('policy')) tableName = 'policies'

          const { count } = await supabase
            .from(tableName)
            .select('*', { count: 'exact', head: true })

          return {
            ...source,
            recordCount: count || 0,
          }
        } catch {
          return source
        }
      })
    )

    return NextResponse.json({
      success: true,
      sources: enrichedSources,
      totalSources: enrichedSources.length,
      lastUpdated: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[API] Sync status error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch sync status' },
      { status: 500 }
    )
  }
}
