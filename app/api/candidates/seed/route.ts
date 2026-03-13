/**
 * 国会会議録APIから発言者（議員）を自動抽出してFirestoreに登録するAPI
 * GET /api/candidates/seed
 */

import { NextRequest, NextResponse } from 'next/server'
import { collection, doc, setDoc, getDoc, getDocs, serverTimestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { fetchRecentSpeeches, KokkaiSpeech } from '@/lib/api/kokkai'

export const runtime = 'nodejs'
export const maxDuration = 60

/**
 * 発言記録から議員候補者を抽出してFirestoreに自動登録
 */
async function seedCandidatesFromKokkai(): Promise<{
  added: number
  skipped: number
  candidates: string[]
}> {
  // 直近90日の発言を取得
  const from = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0]

  const { searchKokkaiSpeeches } = await import('@/lib/api/kokkai')
  const result = await searchKokkaiSpeeches({ from, maximumRecords: 100 })
  const speeches = result.speechRecord ?? []

  // 発言者を集計（重複除去）
  const speakerMap = new Map<string, {
    name: string
    group: string
    position: string
    house: string
    speeches: KokkaiSpeech[]
  }>()

  for (const speech of speeches) {
    const key = speech.speaker
    if (!key || key === '発言者なし' || key.includes('委員長')) continue

    if (!speakerMap.has(key)) {
      speakerMap.set(key, {
        name: speech.speaker,
        group: speech.speakerGroup || '',
        position: speech.speakerPosition || '',
        house: speech.nameOfHouse || '',
        speeches: [],
      })
    }
    speakerMap.get(key)!.speeches.push(speech)
  }

  let added = 0
  let skipped = 0
  const addedNames: string[] = []

  for (const [, speaker] of speakerMap) {
    // 既存候補者チェック（名前で検索）
    const candidatesRef = collection(db, 'candidates')
    const snapshot = await getDocs(candidatesRef)
    const exists = snapshot.docs.some(d => d.data().name === speaker.name)

    if (exists) {
      skipped++
      continue
    }

    // 自動生成IDで新規候補者を登録
    const newRef = doc(collection(db, 'candidates'))
    await setDoc(newRef, {
      name: speaker.name,
      party_name: speaker.group,
      speaker_position: speaker.position,
      name_of_house: speaker.house,
      diet_speech_count: speaker.speeches.length,
      bio: `${speaker.house}議員。所属：${speaker.group}`,
      source: 'kokkai_api',
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    })

    added++
    addedNames.push(speaker.name)
  }

  return { added, skipped, candidates: addedNames }
}

export async function GET(request: NextRequest) {
  try {
    console.log('[Seed] Starting candidate auto-seed from Kokkai API...')
    const result = await seedCandidatesFromKokkai()
    console.log('[Seed] Completed:', result)

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      ...result,
    })
  } catch (error) {
    console.error('[Seed] Error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : '不明なエラー' },
      { status: 500 }
    )
  }
}
