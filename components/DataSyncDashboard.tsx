'use client'

import React, { useEffect, useState } from 'react'
import { CheckCircle, AlertCircle, Clock, RotateCcw } from 'lucide-react'

interface SyncStatusInfo {
  source: string
  status: 'success' | 'error' | 'syncing' | 'idle'
  lastSync?: string
  recordCount?: number
  message?: string
}

export function DataSyncDashboard() {
  const [syncStatus, setSyncStatus] = useState<SyncStatusInfo[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchSyncStatus()
    const interval = setInterval(fetchSyncStatus, 30000) // 30秒ごと
    return () => clearInterval(interval)
  }, [])

  const fetchSyncStatus = async () => {
    try {
      const response = await fetch('/api/sync/status')
      
      if (response.status === 404) {
        console.warn('[v0] API route not found (404)')
        setSyncStatus([
          {
            source: 'データベース',
            status: 'idle',
            message: 'セットアップが必要です',
          }
        ])
        setIsLoading(false)
        return
      }

      if (!response.ok) {
        console.warn('[v0] Sync status API returned status:', response.status)
        setSyncStatus([
          {
            source: 'Supabase接続',
            status: 'idle',
            message: 'セットアップを進めてください',
          }
        ])
        setIsLoading(false)
        return
      }

      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        console.warn('[v0] Non-JSON response received')
        setSyncStatus([
          {
            source: 'データ同期',
            status: 'idle',
            message: 'Supabase設定が必要です',
          }
        ])
        setIsLoading(false)
        return
      }

      const data = await response.json()

      if (data.success && data.sources) {
        setSyncStatus(data.sources)
      } else {
        setSyncStatus([
          {
            source: 'データ同期',
            status: 'idle',
            message: 'インテグレーション設定後に利用可能',
          }
        ])
      }
    } catch (error) {
      console.warn('[v0] Failed to fetch sync status:', error instanceof Error ? error.message : 'Unknown error')
      setSyncStatus([
        {
          source: 'データ同期',
          status: 'idle',
          message: 'Supabaseセットアップが必要です',
        }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="animate-pulse">
          <div className="h-12 bg-slate-200 rounded-lg"></div>
        </div>
      </div>
    )
  }

  if (!syncStatus || syncStatus.length === 0) {
    return (
      <div className="p-4 bg-slate-50 rounded-lg text-slate-600 text-sm">
        <p className="font-bold mb-1">データ同期メッセージ:</p>
        <p>Supabaseインテグレーションを設定してください。設定メニュー &gt; Connect から追加できます。</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {syncStatus.map((source) => (
        <div
          key={source.source}
          className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
        >
          <div className="flex items-center gap-3">
            {source.status === 'success' && (
              <CheckCircle className="w-5 h-5 text-green-600" />
            )}
            {source.status === 'error' && (
              <AlertCircle className="w-5 h-5 text-red-600" />
            )}
            {source.status === 'syncing' && (
              <RotateCcw className="w-5 h-5 text-blue-600 animate-spin" />
            )}
            {source.status === 'idle' && (
              <Clock className="w-5 h-5 text-slate-400" />
            )}

            <div>
              <p className="font-bold text-slate-800 text-sm">{source.source}</p>
              {source.lastSync && (
                <p className="text-xs text-slate-500">
                  最終同期: {new Date(source.lastSync).toLocaleTimeString('ja-JP')}
                </p>
              )}
              {source.message && (
                <p className="text-xs text-slate-600 mt-1">{source.message}</p>
              )}
            </div>
          </div>

          {source.recordCount !== undefined && (
            <div className="text-right">
              <p className="font-bold text-slate-800">{source.recordCount}</p>
              <p className="text-xs text-slate-500">レコード</p>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
