import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';

export async function GET(request: NextRequest) {
  try {
    // Get all parties and their policies from Firestore
    const partiesRef = collection(db, 'parties');
    const partiesSnapshot = await getDocs(partiesRef);
    
    const parties = partiesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return NextResponse.json({
      success: true,
      parties,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Policy comparison API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch policies', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
