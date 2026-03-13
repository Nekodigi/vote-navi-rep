// Firebase is now the primary backend
// This file exists only to prevent import errors
export async function createClient() {
  throw new Error('Supabase has been replaced with Firebase. Use Firebase config instead.')
}
