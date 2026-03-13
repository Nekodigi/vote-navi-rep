import { collection, getDocs, doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

async function getCollectionCount(name: string): Promise<number> {
  try {
    const snapshot = await getDocs(collection(db, name))
    return snapshot.size
  } catch {
    return 0
  }
}

async function getSyncMetadata(source: string) {
  try {
    const ref = doc(db, 'sync_metadata', source)
    const snap = await getDoc(ref)
    return snap.exists() ? snap.data() : null
  } catch {
    return null
  }
}

export async function GET() {
  try {
    // 各コレクションの件数を並列取得
    const [candidateCount, partyCount, recordCount] = await Promise.all([
      getCollectionCount('candidates'),
      getCollectionCount('parties'),
      getCollectionCount('parliamentary_records'),
    ])

    // 国会会議録APIの同期メタデータを取得
    const kokkaiMeta = await getSyncMetadata('kokkai_recent')
    const kokkaiLastSync = kokkaiMeta?.last_synced_at?.toDate?.()?.toISOString() ?? null
    const kokkaiStatus = kokkaiMeta?.status ?? (recordCount > 0 ? 'success' : 'idle')

    const tableStats = [
      {
        source: '国会会議録API',
        status: kokkaiStatus,
        recordCount: recordCount,
        lastSync: kokkaiLastSync,
        message: kokkaiMeta
          ? `${kokkaiMeta.added ?? 0}件追加・${kokkaiMeta.skipped ?? 0}件スキップ`
          : recordCount > 0
          ? `${recordCount}件取得済み`
          : '/api/sync を実行して同期してください',
      },
      {
        source: '候補者データ',
        status: candidateCount > 0 ? 'success' : 'idle',
        recordCount: candidateCount,
        lastSync: null,
        message: candidateCount > 0
          ? `${candidateCount}名の議員データ`
          : '/api/candidates/seed を実行してください',
      },
      {
        source: '政党データ',
        status: partyCount > 0 ? 'success' : 'idle',
        recordCount: partyCount,
        lastSync: null,
        message: partyCount > 0
          ? `${partyCount}政党`
          : 'Firestoreにデータを追加してください',
      },
    ]

    return NextResponse.json({
      success: true,
      sources: tableStats,
      totalSources: tableStats.length,
      lastUpdated: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[API] Sync status error:', error)
    return NextResponse.json(
      {
        success: true,
        sources: [
          {
            source: 'Firestore',
            status: 'error',
            recordCount: 0,
            message: error instanceof Error ? error.message : '不明なエラー',
          }
        ],
        totalSources: 1,
      },
      { status: 200 }
    )
  }
}
