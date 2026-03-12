import { NextRequest, NextResponse } from 'next/server';

// Mock candidates data
const mockCandidates = [
  {
    id: 1,
    name: '田中太郎',
    party: '自由民主党',
    district: '東京都第1区',
    bio: '衆議院議員（3期）。経済政策に精通。',
    avatar: '👨‍💼'
  },
  {
    id: 2,
    name: '佐藤花子',
    party: '日本維新の会',
    district: '東京都第1区',
    bio: '衆議院議員（1期）。行政改革を推進。',
    avatar: '👩‍💼'
  },
  {
    id: 3,
    name: '鈴木次郎',
    party: '立憲民主党',
    district: '東京都第1区',
    bio: '衆議院議員（4期）。社会保障問題に注力。',
    avatar: '👨‍💼'
  },
  {
    id: 4,
    name: '斉藤実',
    party: '自由民主党',
    district: '東京都第5区',
    bio: '衆議院議員（2期）。国防強化を推進。',
    avatar: '👨‍💼'
  },
  {
    id: 5,
    name: '山田美咲',
    party: '公明党',
    district: '東京都第5区',
    bio: '新人候補。福祉充実を掲げる。',
    avatar: '👩‍💼'
  },
  {
    id: 6,
    name: '田島拓也',
    party: '立憲民主党',
    district: '東京都第5区',
    bio: '衆議院議員（1期）。気候変動対策に取り組む。',
    avatar: '👨‍💼'
  }
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const districtId = searchParams.get('district');

    let candidates = mockCandidates;
    
    if (districtId) {
      candidates = candidates.filter(c => c.district === districtId);
    }

    return NextResponse.json({ candidates }, { 
      headers: { 'Cache-Control': 'max-age=3600' } 
    });
  } catch (error) {
    console.log('[v0] Candidates API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch candidates' },
      { status: 500 }
    );
  }
}
