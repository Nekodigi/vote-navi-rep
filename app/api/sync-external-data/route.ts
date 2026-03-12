import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// 総務省選挙区データのサンプル取得関数
async function fetchMinistryElectionData() {
  try {
    // 実際のAPI実装では、総務省のエンドポイントを使用
    // ここではダミーデータを返す
    const electionData = [
      {
        prefecture: '東京都',
        district_number: 1,
        district_name: '千代田区',
        population: 68200,
        area_sq_km: 11.66,
      },
      {
        prefecture: '東京都',
        district_number: 2,
        district_name: '中央区',
        population: 172500,
        area_sq_km: 14.45,
      },
      // ... 他の選挙区データ
    ]
    return electionData
  } catch (error) {
    console.error('[v0] Error fetching ministry election data:', error)
    return []
  }
}

// 国会会議録データ取得関数
async function fetchDietSpeechData(candidateName: string) {
  try {
    // 実際のAPI実装では、国会会議録検索システムを使用
    // ここではダミーデータを返す
    const speeches = [
      {
        session_id: '213',
        meeting_date: new Date('2024-03-15'),
        speech_content: `${candidateName}です。本日の重要な議題について...`,
        committee: '予算委員会',
        source_url: 'https://kokkai.ndl.go.jp/...',
      },
    ]
    return speeches
  } catch (error) {
    console.error('[v0] Error fetching diet speeches:', error)
    return []
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const searchParams = request.nextUrl.searchParams
    const action = searchParams.get('action')

    if (action === 'sync-election-districts') {
      // 選挙区データを同期
      const districtData = await fetchMinistryElectionData()

      for (const district of districtData) {
        await supabase.from('election_districts').upsert(
          {
            prefecture: district.prefecture,
            district_number: district.district_number,
            district_name: district.district_name,
            population: district.population,
            area_sq_km: district.area_sq_km,
          },
          { onConflict: 'prefecture,district_number' }
        )
      }

      // キャッシュを更新
      await supabase.from('api_cache').insert({
        source_name: 'ministry_election',
        endpoint: '/sync-election-districts',
        data: districtData,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24時間後
      })

      return NextResponse.json({
        success: true,
        message: 'Election districts synced successfully',
        count: districtData.length,
      })
    }

    if (action === 'sync-diet-speeches') {
      // 国会発言データを同期
      const { data: candidates } = await supabase
        .from('candidates')
        .select('id, name')
        .limit(10)

      let totalSpeeches = 0
      if (candidates) {
        for (const candidate of candidates) {
          const speeches = await fetchDietSpeechData(candidate.name)
          for (const speech of speeches) {
            await supabase.from('diet_speeches').insert({
              candidate_id: candidate.id,
              session_id: speech.session_id,
              meeting_date: speech.meeting_date,
              speech_content: speech.speech_content,
              committee: speech.committee,
              source_url: speech.source_url,
            })
          }
          totalSpeeches += speeches.length
        }
      }

      // キャッシュを更新
      await supabase.from('api_cache').insert({
        source_name: 'kokkai_speeches',
        endpoint: '/sync-diet-speeches',
        data: { synced_count: totalSpeeches },
        expires_at: new Date(Date.now() + 12 * 60 * 60 * 1000), // 12時間後
      })

      return NextResponse.json({
        success: true,
        message: 'Diet speeches synced successfully',
        count: totalSpeeches,
      })
    }

    return NextResponse.json(
      { error: 'Invalid action parameter' },
      { status: 400 }
    )
  } catch (error) {
    console.error('[v0] API sync error:', error)
    return NextResponse.json(
      { error: 'Failed to sync data', details: String(error) },
      { status: 500 }
    )
  }
}
