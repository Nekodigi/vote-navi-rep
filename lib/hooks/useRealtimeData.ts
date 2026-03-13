'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { collection, onSnapshot, query, Query, QueryConstraint } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'

interface UseRealtimeDataOptions {
  enabled?: boolean
  constraints?: QueryConstraint[]
}

export function useRealtimeData<T>(
  collectionName: string,
  options: UseRealtimeDataOptions = {}
) {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSyncing, setIsSyncing] = useState(false)
  const unsubscribeRef = useRef<(() => void) | null>(null)
  const { enabled = true, constraints = [] } = options

  // Firestore リアルタイムリスナー設定
  useEffect(() => {
    if (!enabled) {
      setLoading(false)
      return
    }

    try {
      console.log(`[v0] Setting up Firestore listener for ${collectionName}...`)
      
      const ref = collection(db, collectionName)
      const q = constraints.length > 0 ? query(ref, ...constraints) : ref

      const unsubscribe = onSnapshot(
        q as Query,
        (snapshot) => {
          console.log(`[v0] Received ${snapshot.docs.length} records from ${collectionName}`)
          setIsSyncing(true)

          const documents = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as T[]

          setData(documents)
          setError(null)
          
          setTimeout(() => setIsSyncing(false), 500)
        },
        (err) => {
          console.error(`[v0] Firestore listener error for ${collectionName}:`, err)
          setError(err.message)
          setLoading(false)
        }
      )

      unsubscribeRef.current = unsubscribe
      setLoading(false)

      return () => {
        if (unsubscribeRef.current) {
          unsubscribeRef.current()
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Firestoreエラー'
      console.warn(`[v0] Error setting up listener for ${collectionName}:`, errorMessage)
      setError(errorMessage)
      setData([])
      setLoading(false)
    }
  }, [collectionName, enabled, constraints])

  return { data, loading, error, isSyncing }
}
