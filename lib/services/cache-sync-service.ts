'use server'

import { createClient } from '@/lib/supabase/server'

interface CacheConfig {
  maxAge: number // ミリ秒
  table: string
  source: string
}

interface SyncOptions {
  forceFresh?: boolean
  batchSize?: number
}

/**
 * キャッシュから最新データを取得
 * キャッシュが期限切れの場合はAPIから新規取得
 */
export async function getCachedData<T>(
  table: string,
  source: string,
  options: SyncOptions = {}
) {
  const supabase = await createClient()

  try {
    // キャッシュメタデータをチェック
    const { data: cacheData } = await supabase
      .from('api_sync_cache')
      .select('*')
      .eq('source_name', source)
      .eq('endpoint', table)
      .single()

    const now = new Date()
    const cacheExpired =
      !cacheData ||
      !cacheData.last_synced_at ||
      options.forceFresh ||
      new Date(cacheData.last_synced_at).getTime() + 3600000 < now.getTime() // 1時間

    if (cacheExpired) {
      console.log(`[Cache] Expired for ${source}/${table}, fetching fresh data...`)
      // APIから新規取得（実装は各エンドポイントで）
      await updateCacheMetadata(source, table, 'pending')
    }

    // メインテーブルからデータを取得
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1000)

    if (error) throw error

    return {
      data: data as T[],
      cached: !cacheExpired,
      timestamp: new Date().toISOString(),
    }
  } catch (error) {
    console.error(`[Cache] Error fetching ${source}/${table}:`, error)
    throw error
  }
}

/**
 * バッチで複数データソースからデータを取得
 */
export async function getCachedDataBatch<T>(
  sources: Array<{ table: string; source: string }>,
  options: SyncOptions = {}
) {
  const promises = sources.map((source) =>
    getCachedData<T>(source.table, source.source, options)
      .then((result) => ({
        ...result,
        source: source.source,
        table: source.table,
      }))
      .catch((error) => ({
        data: [],
        error: error.message,
        source: source.source,
        table: source.table,
      }))
  )

  const results = await Promise.all(promises)
  return results
}

/**
 * キャッシュメタデータを更新
 */
export async function updateCacheMetadata(
  source: string,
  endpoint: string,
  status: 'success' | 'error' | 'pending'
) {
  const supabase = await createClient()

  try {
    const { error } = await supabase.from('api_sync_cache').upsert(
      {
        source_name: source,
        endpoint: endpoint,
        last_synced_at: status === 'success' ? new Date().toISOString() : undefined,
        sync_status: status,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'source_name,endpoint' }
    )

    if (error) throw error
  } catch (error) {
    console.error('[Cache Metadata] Update error:', error)
  }
}

/**
 * 差分更新を行う（新規データのみ追加）
 */
export async function upsertDataWithDiff<T extends { id: string }>(
  table: string,
  newData: T[],
  source: string
) {
  const supabase = await createClient()

  try {
    // 既存データを取得
    const { data: existingData, error: fetchError } = await supabase
      .from(table)
      .select('id')

    if (fetchError) throw fetchError

    const existingIds = new Set(existingData?.map((d) => d.id) || [])

    // 新規データのみフィルタ
    const newRecords = newData.filter((d) => !existingIds.has(d.id))

    if (newRecords.length === 0) {
      console.log(`[Sync] No new records for ${table}`)
      return {
        inserted: 0,
        updated: 0,
        total: newRecords.length,
      }
    }

    // 新規データを挿入
    const { error: insertError } = await supabase.from(table).insert(newRecords)

    if (insertError) throw insertError

    // キャッシュを更新
    await updateCacheMetadata(source, table, 'success')

    console.log(`[Sync] Inserted ${newRecords.length} records to ${table}`)

    return {
      inserted: newRecords.length,
      updated: 0,
      total: newRecords.length,
    }
  } catch (error) {
    console.error(`[Sync] Error upserting data to ${table}:`, error)
    await updateCacheMetadata(source, table, 'error')
    throw error
  }
}

/**
 * 複数データをバッチアップサート
 */
export async function upsertDataBatch<T extends { id: string }>(
  updates: Array<{
    table: string
    data: T[]
    source: string
  }>
) {
  const results = await Promise.all(
    updates.map((update) =>
      upsertDataWithDiff(update.table, update.data, update.source).catch((error) => ({
        table: update.table,
        error: error.message,
        inserted: 0,
        updated: 0,
      }))
    )
  )

  return {
    totalInserted: results.reduce((sum, r) => sum + (r.inserted || 0), 0),
    totalUpdated: results.reduce((sum, r) => sum + (r.updated || 0), 0),
    totalRecords: results.reduce((sum, r) => sum + (r.total || 0), 0),
    results,
  }
}

/**
 * キャッシュをクリア
 */
export async function clearCache(source?: string) {
  const supabase = await createClient()

  try {
    let query = supabase.from('api_sync_cache')

    if (source) {
      query = query.eq('source_name', source)
    }

    const { error } = await query.delete()

    if (error) throw error
    console.log(`[Cache] Cleared${source ? ` for ${source}` : ''}`)
  } catch (error) {
    console.error('[Cache Clear] Error:', error)
  }
}

/**
 * 同期状態を取得
 */
export async function getSyncStatus(source: string) {
  const supabase = await createClient()

  try {
    const { data, error } = await supabase
      .from('api_sync_cache')
      .select('*')
      .eq('source_name', source)

    if (error) throw error

    const totalEndpoints = data?.length || 0
    const successEndpoints = data?.filter((d) => d.sync_status === 'success').length || 0
    const errorEndpoints = data?.filter((d) => d.sync_status === 'error').length || 0

    return {
      source,
      totalEndpoints,
      successEndpoints,
      errorEndpoints,
      successRate: totalEndpoints > 0 ? (successEndpoints / totalEndpoints) * 100 : 0,
      lastSyncTime:
        data && data.length > 0
          ? new Date(Math.max(...data.map((d) => new Date(d.last_synced_at || 0).getTime())))
          : null,
    }
  } catch (error) {
    console.error('[Sync Status] Error:', error)
    return null
  }
}
