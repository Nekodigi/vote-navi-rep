import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { candidateName } = await request.json()

    if (!candidateName) {
      return NextResponse.json(
        { error: 'Candidate name is required' },
        { status: 400 }
      )
    }

    // First, find the candidate by name
    const candidateRef = collection(db, 'candidates')
    const candidateQuery = query(candidateRef, where('name', '==', candidateName))
    const candidateSnapshot = await getDocs(candidateQuery)

    if (candidateSnapshot.empty) {
      console.log('[v0] Candidate not found:', candidateName)
      return NextResponse.json({ records: [] }, {
        headers: { 'Cache-Control': 'max-age=1800' }
      })
    }

    const candidateId = candidateSnapshot.docs[0].id

    // Get parliamentary records for this candidate
    const recordsRef = collection(db, 'parliamentary_records')
    const recordsQuery = query(
      recordsRef,
      where('candidate_id', '==', candidateId),
      orderBy('date', 'desc'),
      limit(20)
    )
    const recordsSnapshot = await getDocs(recordsQuery)

    const records = recordsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))

    return NextResponse.json({ records }, {
      headers: { 'Cache-Control': 'max-age=1800' }
    })
  } catch (error) {
    console.log('[v0] Parliamentary records API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch parliamentary records' },
      { status: 500 }
    )
  }
}
