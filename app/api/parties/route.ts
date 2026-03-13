import { collection, getDocs, orderBy, query } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const ref = collection(db, 'parties')
    const q = query(ref, orderBy('created_at', 'desc'))
    const snapshot = await getDocs(q)

    const parties = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))

    return NextResponse.json({ parties })
  } catch (error) {
    console.error('[API] Parties fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch parties' },
      { status: 500 }
    )
  }
}
