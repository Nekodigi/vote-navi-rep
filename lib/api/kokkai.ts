/**
 * 国会会議録検索システム API
 * https://kokkai.ndl.go.jp/api/
 * APIキー不要・無料公開
 */

export interface KokkaiSpeech {
  speechID: string
  issueID: string
  imageKind: string
  searchObject: number
  session: number
  nameOfHouse: string
  nameOfMeeting: string
  issue: string
  date: string
  closing: string | null
  speakerPosition: string
  speaker: string
  speakerYomi: string | null
  speakerGroup: string
  speakerRole: string | null
  speech: string
  speechOrder: number
  url: string
  meetingURL: string
  pdfURL: string | null
}

export interface KokkaiSearchResult {
  numberOfRecords: number
  numberOfReturn: number
  startRecord: number
  nextRecordPosition: number | null
  speechRecord: KokkaiSpeech[]
}

export interface KokkaiSearchParams {
  speaker?: string       // 発言者名
  any?: string           // 任意キーワード
  from?: string          // 開始日 YYYY-MM-DD
  until?: string         // 終了日 YYYY-MM-DD
  maximumRecords?: number // 最大件数（デフォルト10、最大100）
  startRecord?: number   // 開始レコード番号
  nameOfHouse?: string   // 院名（衆議院/参議院）
}

const KOKKAI_API_BASE = 'https://kokkai.ndl.go.jp/api/speech'

/**
 * 国会会議録APIから発言を検索
 */
export async function searchKokkaiSpeeches(
  params: KokkaiSearchParams
): Promise<KokkaiSearchResult> {
  const url = new URL(KOKKAI_API_BASE)
  url.searchParams.set('recordPacking', 'json')

  if (params.speaker) url.searchParams.set('speaker', params.speaker)
  if (params.any) url.searchParams.set('any', params.any)
  if (params.from) url.searchParams.set('from', params.from)
  if (params.until) url.searchParams.set('until', params.until)
  if (params.maximumRecords) url.searchParams.set('maximumRecords', String(params.maximumRecords))
  if (params.startRecord) url.searchParams.set('startRecord', String(params.startRecord))
  if (params.nameOfHouse) url.searchParams.set('nameOfHouse', params.nameOfHouse)

  console.log('[v0] Kokkai API request:', url.toString())

  const response = await fetch(url.toString(), {
    headers: { 'Accept': 'application/json' },
    next: { revalidate: 3600 }, // 1時間キャッシュ
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.log('[v0] Kokkai API error response:', errorText)
    throw new Error(`Kokkai API error: ${response.status} ${response.statusText}`)
  }

  const data = await response.json()
  return data as KokkaiSearchResult
}

/**
 * 議員名で直近の発言をすべて取得（ページネーション対応）
 */
export async function fetchAllSpeechesBySpeaker(
  speakerName: string,
  maxTotal = 100
): Promise<KokkaiSpeech[]> {
  const speeches: KokkaiSpeech[] = []
  let startRecord = 1
  const perPage = 100

  while (speeches.length < maxTotal) {
    const result = await searchKokkaiSpeeches({
      speaker: speakerName,
      maximumRecords: perPage,
      startRecord,
    })

    if (!result.speechRecord || result.speechRecord.length === 0) break

    speeches.push(...result.speechRecord)

    if (!result.nextRecordPosition) break
    startRecord = result.nextRecordPosition
  }

  return speeches.slice(0, maxTotal)
}

/**
 * 直近30日の国会発言をすべて取得（全議員分）
 */
export async function fetchRecentSpeeches(
  fromDate?: string
): Promise<KokkaiSpeech[]> {
  const from = fromDate ?? new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0]

  const result = await searchKokkaiSpeeches({
    from,
    maximumRecords: 100,
  })

  return result.speechRecord ?? []
}
