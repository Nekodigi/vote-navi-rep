'use client'

import useSWR from 'swr'

export interface ParliamentaryRecord {
  id: string
  speech_id: string
  speaker: string
  speaker_group: string
  speaker_position: string
  name_of_house: string
  name_of_meeting: string
  session: number
  date: string
  speech_content: string
  url: string
  meeting_url: string
  synced_at?: string
}

interface RecordsResponse {
  success: boolean
  records: ParliamentaryRecord[]
  total: number
  timestamp: string
}

const fetcher = (url: string) => fetch(url).then(r => r.json())

/**
 * 国会発言データをAPIから取得するフック
 */
export function useParliamentaryRecords(candidateId?: string, limit = 20) {
  const params = new URLSearchParams()
  if (candidateId) params.set('candidate_id', candidateId)
  params.set('limit', String(limit))

  const { data, error, isLoading, mutate } = useSWR<RecordsResponse>(
    `/api/parliamentary-records/get-records?${params.toString()}`,
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      refreshInterval: 3600000, // 1時間ごとに再取得
    }
  )

  return {
    records: data?.records ?? [],
    total: data?.total ?? 0,
    isLoading,
    isError: !!error,
    mutate,
  }
}

/**
 * 議員名で国会発言を検索するフック
 */
export function useParliamentaryRecordsBySpeaker(speakerName: string | null) {
  const { data, error, isLoading } = useSWR<{ records: ParliamentaryRecord[] }>(
    speakerName
      ? ['/api/parliamentary-records/search', speakerName]
      : null,
    ([url, name]: [string, string]) =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateName: name }),
      }).then(r => r.json()),
    {
      revalidateOnFocus: false,
      refreshInterval: 3600000,
    }
  )

  return {
    records: data?.records ?? [],
    isLoading,
    isError: !!error,
  }
}
