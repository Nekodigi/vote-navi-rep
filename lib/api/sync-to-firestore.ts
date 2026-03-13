import { db } from '@/lib/firebase/config'
import { collection, writeBatch, getDocs, doc, serverTimestamp } from 'firebase/firestore'
import { searchKokkaiSpeeches } from './kokkai'

export async function syncRecentSpeeches(): Promise<{ added: number; skipped: number }> {
  const endDate = new Date()
  const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000)

  const result = await searchKokkaiSpeeches({
    from: startDate.toISOString().split('T')[0],
    until: endDate.toISOString().split('T')[0],
    maximumRecords: 100,
  })
  const speeches = result.speechRecord ?? []

  if (!speeches || speeches.length === 0) {
    return { added: 0, skipped: 0 }
  }

  const existingDocs = await getDocs(collection(db, 'parliamentary_records'))
  const existingIds = new Set(existingDocs.docs.map(d => d.get('speech_id')))

  const batch = writeBatch(db)
  let added = 0
  let skipped = 0

  for (const speech of speeches) {
    if (!existingIds.has(speech.speechID)) {
      const docRef = doc(collection(db, 'parliamentary_records'), speech.speechID)
      const s = (v: unknown) => (v === undefined ? null : v)
      batch.set(docRef, {
        speech_id: s(speech.speechID),
        speaker: s(speech.speaker),
        speaker_group: s(speech.speakerGroup),
        name_of_house: s(speech.nameOfHouse),
        date: s(speech.date),
        speech_content: s(speech.speech),
        url: s(speech.url),
        synced_at: serverTimestamp(),
      })
      added++
    } else {
      skipped++
    }
  }

  if (added > 0) await batch.commit()

  console.log(`[Sync] Added ${added}, skipped ${skipped}`)
  return { added, skipped }
}

export async function syncSpeechesBySpeaker(speaker: string): Promise<{ added: number; skipped: number }> {
  const result = await searchKokkaiSpeeches({
    speaker,
    maximumRecords: 100,
  })
  const speeches = result.speechRecord ?? []

  if (!speeches || speeches.length === 0) {
    return { added: 0, skipped: 0 }
  }

  const existingDocs = await getDocs(collection(db, 'parliamentary_records'))
  const existingIds = new Set(existingDocs.docs.map(d => d.get('speech_id')))

  const batch = writeBatch(db)
  let added = 0
  let skipped = 0

  for (const speech of speeches) {
    if (!existingIds.has(speech.speechID)) {
      const docRef = doc(collection(db, 'parliamentary_records'), speech.speechID)
      const s = (v: unknown) => (v === undefined ? null : v)
      batch.set(docRef, {
        speech_id: s(speech.speechID),
        speaker: s(speech.speaker),
        speaker_group: s(speech.speakerGroup),
        name_of_house: s(speech.nameOfHouse),
        date: s(speech.date),
        speech_content: s(speech.speech),
        url: s(speech.url),
        synced_at: serverTimestamp(),
      })
      added++
    } else {
      skipped++
    }
  }

  if (added > 0) await batch.commit()

  console.log(`[Sync] Speaker ${speaker}: Added ${added}, skipped ${skipped}`)
  return { added, skipped }
}
