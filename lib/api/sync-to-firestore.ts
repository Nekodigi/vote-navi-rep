import { db } from '@/lib/firebase/config'
import { collection, writeBatch, getDocs, query, where, orderBy, limit } from 'firebase/firestore'
import { searchKokkaiAPI } from './kokkai'
import type { KokkaiSpeech } from './kokkai'

interface SyncStats {
  added: number
  skipped: number
  failed: number
}

/**
 * 直近30日の国会発言をFirestoreに同期
 */
export async function syncRecentSpeeches(): Promise<SyncStats> {
  const stats: SyncStats = { added: 0, skipped: 0, failed: 0 }

  try {
    console.log('[Sync] Starting recent speeches sync...')

    // 過去30日の発言を取得
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const fromDate = thirtyDaysAgo.toISOString().split('T')[0]

    const result = await searchKokkaiAPI({
      from: fromDate,
      maximumRecords: 100,
    })

    if (!result.speechRecord || result.speechRecord.length === 0) {
      console.log('[Sync] No records found for the past 30 days')
      return stats
    }

    // 既存の speech ID を取得
    const existingDocs = await getDocs(collection(db, 'parliamentary_records'))
    const existingIds = new Set(existingDocs.docs.map(doc => doc.id))

    // バッチで Firestore に書き込み
    await upsertSpeeches(result.speechRecord, existingIds, stats)

    console.log('[Sync] Recent speeches sync complete:', stats)
    return stats
  } catch (error) {
    console.error('[Sync] Error syncing recent speeches:', error)
    stats.failed = 1
    return stats
  }
}

/**
 * 特定議員の発言をFirestoreに同期
 */
export async function syncSpeechesBySpeaker(speaker: string): Promise<SyncStats> {
  const stats: SyncStats = { added: 0, skipped: 0, failed: 0 }

  try {
    console.log(`[Sync] Starting speeches sync for speaker: ${speaker}...`)

    // 過去1年の発言を取得
    const oneYearAgo = new Date()
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)
    const fromDate = oneYearAgo.toISOString().split('T')[0]

    const result = await searchKokkaiAPI({
      speaker: speaker,
      from: fromDate,
      maximumRecords: 100,
    })

    if (!result.speechRecord || result.speechRecord.length === 0) {
      console.log(`[Sync] No records found for speaker: ${speaker}`)
      return stats
    }

    // 既存の speech ID を取得
    const existingDocs = await getDocs(collection(db, 'parliamentary_records'))
    const existingIds = new Set(existingDocs.docs.map(doc => doc.id))

    // バッチで Firestore に書き込み
    await upsertSpeeches(result.speechRecord, existingIds, stats)

    console.log(`[Sync] Speeches sync for ${speaker} complete:`, stats)
    return stats
  } catch (error) {
    console.error(`[Sync] Error syncing speeches for ${speaker}:`, error)
    stats.failed = 1
    return stats
  }
}

/**
 * 発言をFirestoreにバッチで書き込み
 */
async function upsertSpeeches(
  speeches: KokkaiSpeech[],
  existingIds: Set<string>,
  stats: SyncStats
): Promise<void> {
  const batch = writeBatch(db)
  const ref = collection(db, 'parliamentary_records')

  for (const speech of speeches) {
    try {
      const docId = speech.speechID
      const isNew = !existingIds.has(docId)

      if (isNew) {
        const docRef = collection(db, 'parliamentary_records').doc
          ? (collection(db, 'parliamentary_records') as any).doc(docId)
          : { path: `parliamentary_records/${docId}` }

        // undefined を null に変換
        const sanitize = (v: unknown) => (v === undefined ? null : v)

        batch.set(
          docRef,
          {
            speech_id: sanitize(speech.speechID),
            speaker: sanitize(speech.speaker),
            speaker_group: sanitize(speech.speakerGroup),
            speaker_position: sanitize(speech.speakerPosition),
            name_of_house: sanitize(speech.nameOfHouse),
            name_of_meeting: sanitize(speech.nameOfMeeting),
            session: sanitize(speech.session),
            date: sanitize(speech.date),
            speech_content: sanitize(speech.speech),
            url: sanitize(speech.url),
            meeting_url: sanitize(speech.meetingURL),
            pdf_url: sanitize(speech.pdfURL),
            speaker_yomi: sanitize(speech.speakerYomi),
            speaker_role: sanitize(speech.speakerRole),
            closing: sanitize(speech.closing),
            synced_at: new Date().toISOString(),
          }
        )
        stats.added++
      } else {
        stats.skipped++
      }
    } catch (error) {
      console.error('[Sync] Error processing speech:', speech.speechID, error)
      stats.failed++
    }
  }

  // バッチコミット
  try {
    await batch.commit()
    console.log(`[Sync] Batch committed: ${stats.added} added, ${stats.skipped} skipped`)
  } catch (error) {
    console.error('[Sync] Batch commit error:', error)
    stats.failed = stats.added
    stats.added = 0
  }
}
