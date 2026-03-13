import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const candidateId = searchParams.get('candidate_id')
    const recordLimit = parseInt(searchParams.get('limit') || '50')

    let constraints: any[] = []
    if (candidateId) {
      constraints.push(where('candidate_id', '==', candidateId))
    }
    constraints.push(orderBy('date', 'desc'))
    constraints.push(limit(recordLimit))

    const ref = collection(db, 'parliamentary_records')
    const q = query(ref, ...constraints)
    const snapshot = await getDocs(q)

    console.log('[API] Parliamentary records - Found', snapshot.size, 'records')

    const records = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))

    return NextResponse.json({
      success: true,
      records,
      total: records.length,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[API] Parliamentary records fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch parliamentary records', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
