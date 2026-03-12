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
      const data = await response.json()

      if (data.success && data.sources) {
        setSyncStatus(data.sources)
      }
    } catch (error) {
      console.error('[v0] Failed to fetch sync status:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return <div className="text-slate-500 text-sm">読み込み中...</div>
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
