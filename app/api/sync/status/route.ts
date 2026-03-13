import { collection, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const tableStats = []

    // Fetch candidates count
    try {
      const snapshot = await getDocs(collection(db, 'candidates'))
      tableStats.push({
        source: 'candidates',
        status: 'success',
        recordCount: snapshot.size,
        message: `${snapshot.size}名の候補者情報を保有`,
      })
    } catch (e) {
      console.warn('[API] Error fetching candidates:', e)
      tableStats.push({
        source: 'candidates',
        status: 'pending',
        recordCount: 0,
        message: 'コレクション未初期化',
      })
    }

    // Fetch parties count
    try {
      const snapshot = await getDocs(collection(db, 'parties'))
      tableStats.push({
        source: 'parties',
        status: 'success',
        recordCount: snapshot.size,
        message: `${snapshot.size}政党の情報を保有`,
      })
    } catch (e) {
      console.warn('[API] Error fetching parties:', e)
      tableStats.push({
        source: 'parties',
        status: 'pending',
        recordCount: 0,
        message: 'コレクション未初期化',
      })
    }

    // Fetch parliamentary records count
    try {
      const snapshot = await getDocs(collection(db, 'parliamentary_records'))
      tableStats.push({
        source: 'parliamentary_records',
        status: 'success',
        recordCount: snapshot.size,
        message: `${snapshot.size}件の国会発言記録`,
      })
    } catch (e) {
      console.warn('[API] Error fetching parliamentary records:', e)
      tableStats.push({
        source: 'parliamentary_records',
        status: 'pending',
        recordCount: 0,
        message: 'コレクション未初期化',
      })
    }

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
            source: 'database',
            status: 'initializing',
            recordCount: 0,
            message: 'Firestoreデータベースを初期化中です',
          }
        ],
        totalSources: 1,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 200 }
    )
  }
}
