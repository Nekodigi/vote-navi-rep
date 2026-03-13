// This file exists to satisfy import statements during build
// All functionality has been migrated to Firebase/Firestore
// This is a placeholder for backwards compatibility

export { db } from '@/lib/firebase/config'

export async function createClient() {
  throw new Error('Supabase has been replaced with Firebase. Use @/lib/firebase/config instead.')
}
