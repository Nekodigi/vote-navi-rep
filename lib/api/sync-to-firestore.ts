import { db } from '@/lib/firebase/config'
import { collection, writeBatch, getDocs, doc, serverTimestamp } from 'firebase/firestore'
import { searchKokkaiAPI } from './kokkai'
import type { KokkaiSpeech } from './kokkai'

interface SyncStats {
  added: number
  skipped: number
  errors: number
}

/**
 * Sync recent parliamentary speeches (past 30 days) to Firestore
 */
export async function syncRecentSpeeches(): Promise<SyncStats> {
  console.log('[Sync] Starting syncRecentSpeeches...')
  
  const stats: SyncStats = { added: 0, skipped: 0, errors: 0 }
  
  try {
    // Get speeches from past 30 days
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const fromDate = thirtyDaysAgo.toISOString().split('T')[0]

    const speeches = await searchKokkaiAPI({
      from: fromDate,
      recordPacking: 'LINE'
    })

    if (!speeches || speeches.length === 0) {
      console.log('[Sync] No speeches found for the past 30 days')
      return stats
    }

    // Get existing speech IDs to avoid duplicates
    const existingSnapshot = await getDocs(collection(db, 'parliamentary_records'))
    const existingIds = new Set(existingSnapshot.docs.map(doc => doc.id))

    // Batch write new speeches
    const batch = writeBatch(db)
    let batchSize = 0
    const BATCH_LIMIT = 500

    for (const speech of speeches) {
      try {
        const docId = speech.speechID
        
        if (!existingIds.has(docId)) {
          const ref = doc(collection(db, 'parliamentary_records'), docId)
          
          // Sanitize undefined values to null for Firestore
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
            synced_at: serverTimestamp(),
          })
          
          stats.added++
          batchSize++
          
          if (batchSize >= BATCH_LIMIT) {
            await batch.commit()
            console.log(`[Sync] Committed ${batchSize} speeches`)
            batchSize = 0
          }
        } else {
          stats.skipped++
        }
      } catch (err) {
        console.error('[Sync] Error processing speech:', speech.speechID, err)
        stats.errors++
      }
    }

    // Commit remaining
    if (batchSize > 0) {
      await batch.commit()
      console.log(`[Sync] Committed final ${batchSize} speeches`)
    }

    console.log('[Sync] syncRecentSpeeches completed:', stats)
    return stats
  } catch (error) {
    console.error('[Sync] syncRecentSpeeches error:', error)
    throw error
  }
}

/**
 * Sync speeches by a specific speaker to Firestore
 */
export async function syncSpeechesBySpeaker(speaker: string): Promise<SyncStats> {
  console.log('[Sync] Starting syncSpeechesBySpeaker for:', speaker)
  
  const stats: SyncStats = { added: 0, skipped: 0, errors: 0 }
  
  try {
    const speeches = await searchKokkaiAPI({
      speaker: speaker,
      recordPacking: 'LINE'
    })

    if (!speeches || speeches.length === 0) {
      console.log('[Sync] No speeches found for speaker:', speaker)
      return stats
    }

    // Get existing speech IDs
    const existingSnapshot = await getDocs(collection(db, 'parliamentary_records'))
    const existingIds = new Set(existingSnapshot.docs.map(doc => doc.id))

    // Batch write new speeches
    const batch = writeBatch(db)
    let batchSize = 0
    const BATCH_LIMIT = 500

    for (const speech of speeches) {
      try {
        const docId = speech.speechID
        
        if (!existingIds.has(docId)) {
          const ref = doc(collection(db, 'parliamentary_records'), docId)
          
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
            synced_at: serverTimestamp(),
          })
          
          stats.added++
          batchSize++
          
          if (batchSize >= BATCH_LIMIT) {
            await batch.commit()
            console.log(`[Sync] Committed ${batchSize} speeches for ${speaker}`)
            batchSize = 0
          }
        } else {
          stats.skipped++
        }
      } catch (err) {
        console.error('[Sync] Error processing speech:', speech.speechID, err)
        stats.errors++
      }
    }

    // Commit remaining
    if (batchSize > 0) {
      await batch.commit()
      console.log(`[Sync] Committed final ${batchSize} speeches for ${speaker}`)
    }

    console.log('[Sync] syncSpeechesBySpeaker completed:', stats)
    return stats
  } catch (error) {
    console.error('[Sync] syncSpeechesBySpeaker error:', error)
    throw error
  }
}
