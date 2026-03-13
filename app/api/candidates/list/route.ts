import { collection, query, where, getDocs, orderBy } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const districtCode = searchParams.get('district')

    let constraints = []
    if (districtCode) {
      constraints.push(where('election_district_id', '==', districtCode))
    }
    constraints.push(orderBy('name', 'asc'))

    const ref = collection(db, 'candidates')
    const q = constraints.length > 0 ? query(ref, ...constraints) : query(ref, orderBy('name', 'asc'))
    const snapshot = await getDocs(q)

    const candidates = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))

    return NextResponse.json({ candidates }, {
      headers: { 'Cache-Control': 'max-age=3600' }
    })
  } catch (error) {
    console.log('[v0] Candidates API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch candidates' },
      { status: 500 }
    )
  }
}
