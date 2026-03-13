'use client'

import React, { useState, useEffect } from 'react'
import { ExternalLink, ChevronDown, ChevronUp, Search } from 'lucide-react'
import { useParliamentaryRecords, useParliamentaryRecordsBySpeaker, ParliamentaryRecord } from '@/lib/hooks/use-parliamentary-records'

function RecordCard({ record }: { record: ParliamentaryRecord }) {
  const [expanded, setExpanded] = useState(false)
  const preview = record.speech_content?.slice(0, 120) ?? ''
  const hasMore = (record.speech_content?.length ?? 0) > 120

  return (
    <div className="border border-slate-200 rounded-lg p-4 hover:border-slate-300 transition-colors">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-semibold text-slate-800 text-sm">{record.speaker}</span>
            {record.speaker_group && (
              <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full">
                {record.speaker_group}
              </span>
            )}
            {record.name_of_house && (
              <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full">
                {record.name_of_house}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>{record.date}</span>
            {record.name_of_meeting && <span>・{record.name_of_meeting}</span>}
          </div>
        </div>
        {record.url && (
          <a
            href={record.url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 text-slate-400 hover:text-blue-600 transition-colors"
            title="国会会議録で確認"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>

      <p className="text-sm text-slate-700 leading-relaxed">
        {expanded ? record.speech_content : preview}
        {!expanded && hasMore && '...'}
      </p>

      {hasMore && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-2 flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 transition-colors"
        >
          {expanded ? (
            <><ChevronUp className="w-3 h-3" />閉じる</>
          ) : (
            <><ChevronDown className="w-3 h-3" />続きを読む</>
          )}
        </button>
      )}
    </div>
  )
}

interface ParliamentaryRecordsListProps {
  speakerName?: string
  title?: string
  limit?: number
}

export function ParliamentaryRecordsList({
  speakerName,
  title = '国会発言記録',
  limit = 20,
}: ParliamentaryRecordsListProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeSpeaker, setActiveSpeaker] = useState<string | null>(speakerName ?? null)

  const { records: allRecords, isLoading: allLoading, mutate: mutateAll } = useParliamentaryRecords(undefined, limit)
  const { records: speakerRecords, isLoading: speakerLoading } = useParliamentaryRecordsBySpeaker(activeSpeaker)

  const records = activeSpeaker ? speakerRecords : allRecords
  const isLoading = activeSpeaker ? speakerLoading : allLoading

  // 同期完了時にUIを更新
  useEffect(() => {
    const handleSync = () => {
      console.log('[v0] Parliamentary records synced, refreshing UI...')
      mutateAll() // SWRのキャッシュを再取得
    }
    
    window.addEventListener('parliamentary-records-synced', handleSync)
    return () => window.removeEventListener('parliamentary-records-synced', handleSync)
  }, [mutateAll])

  const filtered = searchQuery
    ? records.filter(r =>
        r.speaker?.includes(searchQuery) ||
        r.speech_content?.includes(searchQuery) ||
        r.speaker_group?.includes(searchQuery)
      )
    : records

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h2 className="font-bold text-slate-900 text-lg">{title}</h2>
        <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
          国会会議録APIより取得
        </span>
      </div>

      {/* 検索バー */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="議員名・キーワードで絞り込み"
          className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse h-24 bg-slate-100 rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <p className="text-sm">発言記録がありません</p>
          <p className="text-xs mt-1">
            管理画面から「今すぐ同期」ボタンで国会会議録APIからデータを取得してください
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(record => (
            <RecordCard key={record.id} record={record} />
          ))}
          <p className="text-xs text-center text-slate-400 pt-2">
            出典: 国会会議録検索システム（kokkai.ndl.go.jp）
          </p>
        </div>
      )}
    </div>
  )
}
