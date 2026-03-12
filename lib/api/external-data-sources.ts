import { createClient } from '@/lib/supabase/server'

/**
 * 国会会議録検索システムからデータを取得
 * https://kokkai.ndl.go.jp/api/
 */
export async function syncParliamentarySpeechesFromKokkai() {
  const supabase = await createClient()

  try {
    console.log('[Kokkai API] 国会発言記録取得開始...')

    if (!process.env.KOKKAI_API_KEY) {
      console.warn('[Kokkai API] API キーが設定されていません')
      return {
        status: 'skipped',
        message: 'KOKKAI_API_KEY が設定されていません',
        count: 0,
      }
    }

    // 国会会議録検索API
    // const response = await fetch(
    //   'https://kokkai.ndl.go.jp/api/v1/search',
    //   {
    //     method: 'GET',
    //     headers: {
    //       'Authorization': `Bearer ${process.env.KOKKAI_API_KEY}`,
    //     },
    //     params: {
    //       from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 過去30日
    //       size: 100,
    //     }
    //   }
    // )

    // const data = await response.json()
    // if (!data.results) return { status: 'error', message: 'API response error' }

    // Supabaseに保存（実装例）
    // const { error } = await supabase
    //   .from('parliamentary_records')
    //   .upsert(data.results.map(record => ({
    //     candidate_id: record.speaker_id,
    //     topic: record.topic,
    //     date: new Date(record.date),
    //     session: record.session_name,
    //     content: record.speech_text,
    //     url: record.source_url,
    //   })))

    const result = {
      status: 'placeholder',
      message: '国会会議録APIは環境変数設定後に実装',
      count: 0,
    }

    return result
  } catch (error) {
    console.error('[Kokkai API] エラー:', error)
    throw error
  }
}

/**
 * 政策データをスクレイピングまたはAPIから取得
 */
export async function syncPoliciesFromPartyWebsites() {
  const supabase = await createClient()

  try {
    console.log('[Policy Sync] 政党ウェブサイトから政策データを取得中...')

    // 主要政党の公式サイトから政策を取得（実装例）
    const partyPolicySources = {
      '自由民主党': 'https://www.jimin.jp/policy/',
      '日本維新の会': 'https://www.nippon-ishin.jp/policy/',
      '立憲民主党': 'https://cdp-japan.jp/policy/',
    }

    // cheerioなどのスクレイピングライブラリで実装
    // const browser = await puppeteer.launch()
    // const page = await browser.newPage()

    // スクレイピング実装予定

    const result = {
      status: 'placeholder',
      message: '政党サイト政策スクレイピングは実装待ち',
      count: 0,
    }

    return result
  } catch (error) {
    console.error('[Policy Sync] エラー:', error)
    throw error
  }
}

/**
 * キャッシュメタデータの更新
 */
export async function updateCacheMetadata(
  sourceName: string,
  endpoint: string,
  status: 'success' | 'error',
  errorMessage?: string
) {
  const supabase = await createClient()

  try {
    const { error } = await supabase.from('api_sync_cache').upsert(
      {
        source_name: sourceName,
        endpoint: endpoint,
        last_synced_at: new Date().toISOString(),
        sync_status: status,
        error_message: errorMessage || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'source_name,endpoint' }
    )

    if (error) throw error
  } catch (error) {
    console.error('[Cache Update] エラー:', error)
  }
}

/**
 * API応答履歴を記録
 */
export async function recordApiResponse(
  sourceName: string,
  endpoint: string,
  responseData: any,
  statusCode: number
) {
  const supabase = await createClient()

  try {
    const { error } = await supabase.from('api_response_history').insert({
      source_name: sourceName,
      endpoint: endpoint,
      response_data: responseData,
      status_code: statusCode,
      fetched_at: new Date().toISOString(),
    })

    if (error) throw error
  } catch (error) {
    console.error('[Response History] エラー:', error)
  }
}
