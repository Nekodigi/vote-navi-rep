import { collection, query, where, getDocs, orderBy } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const district = searchParams.get('district')
    const party = searchParams.get('party')

    let constraints = []
    if (district) {
      constraints.push(where('election_district_id', '==', district))
    }
    if (party) {
      constraints.push(where('party_id', '==', party))
    }

    constraints.push(orderBy('created_at', 'desc'))

    const ref = collection(db, 'candidates')
    const q = constraints.length > 0 ? query(ref, ...constraints) : query(ref, orderBy('created_at', 'desc'))
    const snapshot = await getDocs(q)

    const candidates = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))

    return NextResponse.json({
      success: true,
      candidates,
      total: candidates.length,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[API] Candidates fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch candidates', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
