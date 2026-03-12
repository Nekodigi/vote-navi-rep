import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { NextRequest, NextResponse } from 'next/server';

// Initialize Firebase Admin
let db;
try {
  const app = initializeApp({
    credential: cert({
      projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
      clientEmail: process.env.GOOGLE_CLOUD_CLIENT_EMAIL,
      privateKey: process.env.GOOGLE_CLOUD_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
  db = getFirestore(app);
} catch (error) {
  console.log('[v0] Firebase init error:', error);
}

export async function POST(request: NextRequest) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: 'Database not initialized' },
        { status: 500 }
      );
    }

    const { candidateName } = await request.json();

    if (!candidateName) {
      return NextResponse.json(
        { error: 'Candidate name is required' },
        { status: 400 }
      );
    }

    // Query parliamentary records by candidate name
    const snapshot = await db
      .collection('parliamentaryRecords')
      .where('candidateName', '==', candidateName)
      .orderBy('date', 'desc')
      .limit(20)
      .get();

    const records = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return NextResponse.json({ records }, { 
      headers: { 'Cache-Control': 'max-age=1800' } 
    });
  } catch (error) {
    console.log('[v0] Parliamentary records API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch parliamentary records' },
      { status: 500 }
    );
  }
}
