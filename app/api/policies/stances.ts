import { collection, query, where, getDocs, orderBy } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const partyId = searchParams.get('party_id')

    let constraints = []
    if (category) {
      constraints.push(where('category', '==', category))
    }
    if (partyId) {
      constraints.push(where('party_id', '==', partyId))
    }
    constraints.push(orderBy('created_at', 'desc'))

    const ref = collection(db, 'policy_stances')
    const q = constraints.length > 0 ? query(ref, ...constraints) : query(ref, orderBy('created_at', 'desc'))
    const snapshot = await getDocs(q)

    const stances = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))

    return NextResponse.json({
      success: true,
      stances,
      total: stances.length,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[API] Policy stances fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch policy stances', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
