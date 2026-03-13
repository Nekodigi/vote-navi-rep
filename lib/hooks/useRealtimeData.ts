'use client'

import { useEffect, useState, useRef, useMemo } from 'react'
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
  const unsubscribeRef = useRef<(() => void) | null>(null)
  const { enabled = true, constraints = [] } = options

  // constraints を安定化させて無限ループを防ぐ
  const constraintsKey = useMemo(() => JSON.stringify(constraints), [constraints])

  // Firestore リアルタイムリスナー設定
  useEffect(() => {
    if (!enabled) {
      setLoading(false)
      return
    }

    try {
      console.log(`[v0] Setting up Firestore listener for ${collectionName}...`)
      
      const ref = collection(db, collectionName)
      const q = constraints.length > 0 ? query(ref, ...constraints) : (ref as Query)

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          console.log(`[v0] Received ${snapshot.docs.length} records from ${collectionName}`)

          const documents = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as T[]

          setData(documents)
          setError(null)
          setLoading(false)
        },
        (err) => {
          console.error(`[v0] Firestore listener error for ${collectionName}:`, err)
          setError(err.message)
          setLoading(false)
        }
      )

      unsubscribeRef.current = unsubscribe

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
  }, [collectionName, enabled, constraintsKey])

  return { data, loading, error }
}
