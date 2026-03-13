import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const candidateId = searchParams.get('candidate_id')

    let constraints = []
    if (candidateId) {
      constraints.push(where('candidate_id', '==', candidateId))
    }

    constraints.push(orderBy('date', 'desc'))
    constraints.push(limit(50))

    const ref = collection(db, 'parliamentary_records')
    const q = query(ref, ...constraints)
    const snapshot = await getDocs(q)

    const records = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))

    return NextResponse.json({ records })
  } catch (error) {
    console.error('[API] Parliamentary records fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch parliamentary records' },
      { status: 500 }
    )
  }
}
