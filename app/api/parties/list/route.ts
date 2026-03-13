import { collection, getDocs, orderBy, query } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const ref = collection(db, 'parties')
    const q = query(ref, orderBy('name', 'asc'))
    const snapshot = await getDocs(q)

    const parties = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))

    return NextResponse.json({ parties }, {
      headers: { 'Cache-Control': 'max-age=3600' }
    })
  } catch (error) {
    console.log('[v0] Parties API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch parties' },
      { status: 500 }
    )
  }
}
