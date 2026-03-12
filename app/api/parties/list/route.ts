import { NextRequest, NextResponse } from 'next/server';

// Mock party data
const mockParties = [
  {
    id: 'ldp',
    name: '自由民主党',
    color: '#1F2937',
    scores: { economy: 7, education: 5, security: 8, environment: 4, freedom: 6 },
    manifesto: '経済成長を最優先に、岸田政権の「新しい資本主義」を継続。防衛費を段階的に増加させ、国防力を強化。'
  },
  {
    id: 'ishin',
    name: '日本維新の会',
    color: '#FF6B35',
    scores: { economy: 8, education: 6, security: 7, environment: 5, freedom: 7 },
    manifesto: '規制撤廃と行財政改革を徹底。消費税廃止を掲げ、民間活力を重視した経済政策を実施。'
  },
  {
    id: 'cdp',
    name: '立憲民主党',
    color: '#3B82F6',
    scores: { economy: 5, education: 7, security: 4, environment: 7, freedom: 8 },
    manifesto: '格差是正と社会保障充実を重視。消費税引き下げと賃金向上を同時に実現する経済政策。'
  },
  {
    id: 'jcp',
    name: '日本共産党',
    color: '#DC2626',
    scores: { economy: 3, education: 8, security: 2, environment: 8, freedom: 7 },
    manifesto: '憲法9条守護と平和外交。格差是正と労働者権利保護を重視し、富の再分配を推進。'
  },
  {
    id: 'komeito',
    name: '公明党',
    color: '#F59E0B',
    scores: { economy: 6, education: 6, security: 6, environment: 6, freedom: 6 },
    manifesto: '安定と成長のバランスを重視。人的資本投資と中小企業支援に注力し、誰もが活躍できる社会実現。'
  }
];

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(
      { parties: mockParties },
      { 
        headers: { 'Cache-Control': 'max-age=3600' } 
      }
    );
  } catch (error) {
    console.log('[v0] Parties API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch parties' },
      { status: 500 }
    );
  }
}
