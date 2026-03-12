import { NextRequest, NextResponse } from 'next/server';

// Mock parliamentary records data
const mockRecords = {
  '田中太郎': [
    {
      id: 1,
      candidateName: '田中太郎',
      topic: '経済成長と雇用対策',
      date: '2024-10-15',
      session: '第213回国会本会議',
      content: '地域経済の活性化には、人的資本投資と中小企業への支援が不可欠です。...',
      url: 'https://www.shugiinkaigiroku.go.jp/'
    },
    {
      id: 2,
      candidateName: '田中太郎',
      topic: '税制改革',
      date: '2024-09-20',
      session: '第213回国会予算委員会',
      content: '現行の税制は国際競争力の観点から見直しが必要です。...',
      url: 'https://www.shugiinkaigiroku.go.jp/'
    }
  ],
  '佐藤花子': [
    {
      id: 3,
      candidateName: '佐藤花子',
      topic: '行政改革と府省統合',
      date: '2024-10-10',
      session: '第213回国会本会議',
      content: '行政の効率化は、国民負担を軽減する上で極めて重要です。...',
      url: 'https://www.shugiinkaigiroku.go.jp/'
    }
  ],
  '鈴木次郎': [
    {
      id: 4,
      candidateName: '鈴木次郎',
      topic: '社会保障制度の充実',
      date: '2024-10-05',
      session: '第213回国会本会議',
      content: '医療・介護の人員確保は急務です。適切な処遇改善が必要です。...',
      url: 'https://www.shugiinkaigiroku.go.jp/'
    }
  ]
};

export async function POST(request: NextRequest) {
  try {
    const { candidateName } = await request.json();

    if (!candidateName) {
      return NextResponse.json(
        { error: 'Candidate name is required' },
        { status: 400 }
      );
    }

    const records = mockRecords[candidateName] || [];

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
