import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';

interface CandidateQuery {
  district?: string;
  party?: string;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const district = searchParams.get('district');
    const party = searchParams.get('party');

    const candidatesRef = collection(db, 'candidates');
    let q = candidatesRef;

    // Build query with filters
    const filters = [];
    if (district) filters.push(where('district', '==', district));
    if (party) filters.push(where('party', '==', party));

    if (filters.length > 0) {
      q = query(candidatesRef, ...filters);
    }

    const candidatesSnapshot = await getDocs(q);
    const candidates = candidatesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return NextResponse.json({
      success: true,
      candidates,
      total: candidates.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Candidates API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch candidates', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
