import { NextRequest, NextResponse } from 'next/server'
import { searchKokkaiSpeeches } from '@/lib/api/kokkai'

export const runtime = 'nodejs'

function formatDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const speaker = searchParams.get('speaker') || undefined
  const any = searchParams.get('any') || undefined
  const from = searchParams.get('from') || undefined
  const until = searchParams.get('until') || undefined
  const maximumRecords = Number(searchParams.get('maximumRecords') || '20')
  const startRecord = Number(searchParams.get('startRecord') || '1')

  // デフォルト期間: 直近2年（Kokkai APIが2025年以降のデータを持たないため）
  const now = new Date()
  const defaultUntil = formatDate(now)
  const twoYearsAgo = new Date(now)
  twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2)
  const defaultFrom = formatDate(twoYearsAgo)

  try {
    const result = await searchKokkaiSpeeches({
      speaker,
      any,
      from: from || defaultFrom,
      until: until || defaultUntil,
      maximumRecords: Math.min(maximumRecords, 100),
      startRecord,
    })

    return NextResponse.json({
      success: true,
      numberOfRecords: result.numberOfRecords,
      numberOfReturn: result.numberOfReturn,
      nextRecordPosition: result.nextRecordPosition,
      speeches: (result.speechRecord ?? []).map(s => ({
        speechID: s.speechID,
        speaker: s.speaker,
        speakerGroup: s.speakerGroup,
        nameOfHouse: s.nameOfHouse,
        nameOfMeeting: s.nameOfMeeting,
        date: s.date,
        speech: s.speech,
        url: s.url,
        session: s.session,
      })),
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : '検索に失敗しました' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}))
  const { speaker, any, from, until, maximumRecords = 20, startRecord = 1 } = body

  const now = new Date()
  const defaultUntil = formatDate(now)
  const twoYearsAgo = new Date(now)
  twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2)
  const defaultFrom = formatDate(twoYearsAgo)

  try {
    const result = await searchKokkaiSpeeches({
      speaker,
      any,
      from: from || defaultFrom,
      until: until || defaultUntil,
      maximumRecords: Math.min(maximumRecords, 100),
      startRecord,
    })

    return NextResponse.json({
      success: true,
      numberOfRecords: result.numberOfRecords,
      numberOfReturn: result.numberOfReturn,
      nextRecordPosition: result.nextRecordPosition,
      speeches: (result.speechRecord ?? []).map(s => ({
        speechID: s.speechID,
        speaker: s.speaker,
        speakerGroup: s.speakerGroup,
        nameOfHouse: s.nameOfHouse,
        nameOfMeeting: s.nameOfMeeting,
        date: s.date,
        speech: s.speech,
        url: s.url,
        session: s.session,
      })),
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : '検索に失敗しました' },
      { status: 500 }
    )
  }
}
