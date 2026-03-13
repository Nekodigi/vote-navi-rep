'use client'

import React, { useEffect, useState } from 'react'
import { CheckCircle, AlertCircle, Clock, RotateCcw, RefreshCw } from 'lucide-react'

interface SyncStatusInfo {
  source: string
  status: 'success' | 'error' | 'syncing' | 'idle'
  lastSync?: string | null
  recordCount?: number
  message?: string
}

export function DataSyncDashboard() {
  const [syncStatus, setSyncStatus] = useState<SyncStatusInfo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncResult, setSyncResult] = useState<string | null>(null)

  useEffect(() => {
    fetchSyncStatus()
    const interval = setInterval(fetchSyncStatus, 60000) // 1分ごと
    return () => clearInterval(interval)
  }, [])

  const fetchSyncStatus = async () => {
    try {
      // Kokkai APIから最新データ数を取得
      const response = await fetch('/api/kokkai/search?maximumRecords=1')
      const data = await response.json()
      
      if (data.success) {
        setSyncStatus([{
          source: 'Kokkai API（国会会議録）',
          status: 'success',
          lastSync: new Date().toISOString(),
          recordCount: data.numberOfRecords ?? 0,
          message: 'リアルタイムデータ取得中'
        }])
      } else {
        setSyncStatus([{
          source: 'Kokkai API',
          status: 'error',
          message: 'データ取得に失敗'
        }])
      }
    } catch (error) {
      setSyncStatus([{
        source: 'Kokkai API',
        status: 'error',
        message: '接続エラー',
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const handleManualSync = async () => {
    setIsSyncing(true)
    setSyncResult(null)
    try {
      // /api/kokkai/searchからリアルタイムにデータを取得（Firestoreに頼らない）
      const response = await fetch('/api/kokkai/search?maximumRecords=50')
      const data = await response.json()
      
      if (data.success && data.speeches && data.speeches.length > 0) {
        setSyncResult(`最新データ: ${data.numberOfRecords}件の発言を取得`)
        
        // UIを更新するイベント発火
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('parliamentary-records-synced'))
          fetchSyncStatus()
        }, 500)
      } else {
        setSyncResult(`データ取得完了: ${data.numberOfRecords ?? 0}件`)
      }
    } catch (error) {
      setSyncResult('データ取得に失敗しました')
    } finally {
      setIsSyncing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="animate-pulse h-14 bg-slate-100 rounded-lg" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* 手動同期ボタン */}
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-slate-500">1時間ごとに自動同期</p>
        <button
          onClick={handleManualSync}
          disabled={isSyncing}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? '同期中...' : '今すぐ同期'}
        </button>
      </div>

      {syncResult && (
        <div className="text-xs px-3 py-2 bg-blue-50 text-blue-700 rounded-md">
          {syncResult}
        </div>
      )}

      {syncStatus.map((source) => (
        <div
          key={source.source}
          className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
        >
          <div className="flex items-center gap-3">
            {source.status === 'success' && <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />}
            {source.status === 'error' && <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />}
            {source.status === 'syncing' && <RotateCcw className="w-5 h-5 text-blue-600 animate-spin shrink-0" />}
            {source.status === 'idle' && <Clock className="w-5 h-5 text-slate-400 shrink-0" />}

            <div>
              <p className="font-medium text-slate-800 text-sm">{source.source}</p>
              {source.lastSync && (
                <p className="text-xs text-slate-500">
                  最終同期: {new Date(source.lastSync).toLocaleString('ja-JP')}
                </p>
              )}
              {source.message && (
                <p className="text-xs text-slate-500 mt-0.5">{source.message}</p>
              )}
            </div>
          </div>

          {source.recordCount !== undefined && source.recordCount > 0 && (
            <div className="text-right shrink-0">
              <p className="font-bold text-slate-800">{source.recordCount.toLocaleString()}</p>
              <p className="text-xs text-slate-500">件</p>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
