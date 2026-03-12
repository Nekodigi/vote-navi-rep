'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { RealtimeChannel } from '@supabase/supabase-js'

interface UseRealtimeDataOptions {
  enabled?: boolean
  forceFresh?: boolean
}

export function useRealtimeData<T>(
  table: string,
  options: UseRealtimeDataOptions = {}
) {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSyncing, setIsSyncing] = useState(false)
  const channelRef = useRef<RealtimeChannel | null>(null)
  const supabase = createClient()
  const { enabled = true, forceFresh = false } = options

  // 初回データ取得
  const fetchData = useCallback(async () => {
    if (!enabled) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      console.log(`[v0] Fetching data from ${table}...`)
      
      const { data: fetchedData, error: fetchError } = await supabase
        .from(table)
        .select('*')

      if (fetchError) {
        console.error(`[v0] Fetch error for ${table}:`, fetchError)
        throw fetchError
      }

      setData(fetchedData as T[])
      setError(null)
      console.log(`[v0] Loaded ${fetchedData?.length || 0} records from ${table}`)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'データ取得エラー'
      setError(errorMessage)
      console.error(`[v0] Error fetching ${table}:`, errorMessage)
    } finally {
      setLoading(false)
    }
  }, [table, supabase, enabled])

  // リアルタイム購読設定
  useEffect(() => {
    if (!enabled) return

    fetchData()

    // リアルタイム購読を設定
    const channel = supabase
      .channel(`public:${table}:realtime`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: table,
        },
        (payload: any) => {
          console.log(`[v0] Realtime update on ${table}:`, payload.eventType)
          setIsSyncing(true)

          setData((prevData) => {
            let newData: T[]

            if (payload.eventType === 'DELETE') {
              newData = prevData.filter(
                (item: any) => item.id !== payload.old.id
              )
              console.log(`[v0] Deleted record from ${table}`)
            } else if (payload.eventType === 'INSERT') {
              newData = [...prevData, payload.new as T]
              console.log(`[v0] Inserted record to ${table}`)
            } else if (payload.eventType === 'UPDATE') {
              newData = prevData.map((item: any) =>
                item.id === payload.new.id ? (payload.new as T) : item
              )
              console.log(`[v0] Updated record in ${table}`)
            } else {
              newData = prevData
            }

            setTimeout(() => setIsSyncing(false), 500)
            return newData
          })
        }
      )
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR') {
          setError('リアルタイム接続エラー')
        }
        console.log(`[v0] Channel status for ${table}:`, status)
      })

    channelRef.current = channel

    return () => {
      supabase.removeChannel(channel)
      channelRef.current = null
    }
  }, [table, fetchData, supabase, enabled])

  return { data, loading, error, isSyncing, refetch: fetchData }
}
