/**
 * 外部APIから取得したデータをFirestoreに同期するサービス
 */

import {
  collection,
  doc,
  setDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  writeBatch,
  getDoc,
} from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { KokkaiSpeech, fetchRecentSpeeches, fetchAllSpeechesBySpeaker } from './kokkai'
import { COLLECTIONS } from '@/lib/firestore-schema'

export interface SyncStats {
  added: number
  skipped: number
  errors: number
}

/**
 * 国会発言をFirestore parliamentary_records コレクションに保存
 */
export async function syncSpeechesToFirestore(
  speeches: KokkaiSpeech[]
): Promise<SyncStats> {
  const stats: SyncStats = { added: 0, skipped: 0, errors: 0 }

  // バッチ書き込み（Firestoreの上限は500件/バッチ）
  const batches = []
  let batch = writeBatch(db)
  let batchCount = 0

  for (const speech of speeches) {
    try {
      const docId = speech.speechID
      const ref = doc(db, 'parliamentary_records', docId)

      // 既存チェック
      const existing = await getDoc(ref)
      if (existing.exists()) {
        stats.skipped++
        continue
      }

      // undefined は Firestore に書き込めないため null に変換
      const sanitize = (v: unknown) => (v === undefined ? null : v)

      batch.set(ref, {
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
        synced_at: serverTimestamp(),
      })

      batchCount++
      stats.added++

      // バッチが500件に達したらコミット
      if (batchCount >= 499) {
        batches.push(batch.commit())
        batch = writeBatch(db)
        batchCount = 0
      }
    } catch (e) {
      console.error('[Sync] Error processing speech:', speech.speechID, e)
      stats.errors++
    }
  }

  // 残りのバッチをコミット
  if (batchCount > 0) {
    batches.push(batch.commit())
  }

  await Promise.all(batches)
  return stats
}

/**
 * 同期メタデータをFirestoreに記録
 */
export async function recordSyncMetadata(
  source: string,
  stats: SyncStats,
  status: 'success' | 'error',
  errorMessage?: string
) {
  try {
    const ref = doc(db, 'sync_metadata', source)
    await setDoc(ref, {
      source,
      last_synced_at: serverTimestamp(),
      status,
      added: stats.added,
      skipped: stats.skipped,
      errors: stats.errors,
      error_message: errorMessage ?? null,
    }, { merge: true })
  } catch (e) {
    console.error('[Sync] Failed to record metadata:', e)
  }
}

/**
 * 直近30日の国会発言を取得してFirestoreに同期
 */
export async function syncRecentSpeeches(): Promise<SyncStats> {
  const speeches = await fetchRecentSpeeches()
  const stats = await syncSpeechesToFirestore(speeches)
  await recordSyncMetadata('kokkai_recent', stats, 'success')
  return stats
}

/**
 * 特定議員の発言をFirestoreに同期
 */
export async function syncSpeechesBySpeaker(
  speakerName: string
): Promise<SyncStats> {
  const speeches = await fetchAllSpeechesBySpeaker(speakerName)
  const stats = await syncSpeechesToFirestore(speeches)
  await recordSyncMetadata(`kokkai_speaker_${speakerName}`, stats, 'success')
  return stats
}
