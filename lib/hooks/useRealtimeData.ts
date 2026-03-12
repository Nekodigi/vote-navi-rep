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
        console.warn(`[v0] Fetch error for ${table}:`, fetchError.message)
        // Supabaseが設定されていない場合はデフォルト状態で継続
        if (fetchError.message.includes('Failed to fetch') || fetchError.message.includes('CORS')) {
          console.warn(`[v0] Supabase not initialized for ${table}. Using empty data.`)
          setData([])
          setError('Supabaseが設定されていません')
        } else {
          throw fetchError
        }
      } else {
        setData(fetchedData as T[])
        setError(null)
        console.log(`[v0] Loaded ${fetchedData?.length || 0} records from ${table}`)
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'データ取得エラー'
      console.warn(`[v0] Error fetching ${table}:`, errorMessage)
      // エラーが発生してもアプリをクラッシュさせない
      setData([])
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [table, supabase, enabled])

  // リアルタイム購読設定
  useEffect(() => {
    if (!enabled) return

    fetchData()

    // リアルタイム購読を設定（Supabaseが設定されている場合のみ）
    try {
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
            console.warn(`[v0] Channel error for ${table}`)
            setError('リアルタイム接続エラー')
          }
          console.log(`[v0] Channel status for ${table}:`, status)
        })

      channelRef.current = channel
    } catch (err) {
      console.warn(`[v0] Failed to setup realtime for ${table}:`, err)
    }

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }
    }
  }, [table, fetchData, supabase, enabled])

  return { data, loading, error, isSyncing, refetch: fetchData }
}
