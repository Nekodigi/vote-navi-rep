'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

interface CandidateRecord {
  id: string
  name: string
  party: string
  speakerGroup: string
  date: string
  speechCount: number
}

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl" />
  </div>
)

export default function CandidatesPage() {
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateRecord | null>(null)
  const [candidates, setCandidates] = useState<CandidateRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Kokkai APIから議員データを取得して集計
    const fetchCandidates = async () => {
      try {
        const response = await fetch('/api/kokkai/search?maximumRecords=100')
        const data = await response.json()

        if (data.success && data.speeches) {
          // 議員ごとに発言を集計
          const speakerMap: Record<string, CandidateRecord> = {}

          data.speeches.forEach((speech: any, index: number) => {
            const speaker = speech.speaker || '不明'
            if (!speakerMap[speaker]) {
              speakerMap[speaker] = {
                id: `${speaker}-${index}`,
                name: speaker,
                party: speech.speaker_group || '政党情報なし',
                speakerGroup: speech.speaker_group || '会派不明',
                date: speech.date || '',
                speechCount: 0,
              }
            }
            speakerMap[speaker].speechCount += 1
          })

          const candidateList = Object.values(speakerMap)
            .sort((a, b) => b.speechCount - a.speechCount)
            .slice(0, 50)

          setCandidates(candidateList)
        }
      } catch (error) {
        console.error('[v0] Failed to fetch candidates:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCandidates()
  }, [])

  return (
    <div className="min-h-screen text-slate-900 selection:bg-indigo-100 relative">
      <BackgroundDecorative />

      <header className="border-b border-slate-200/40 backdrop-blur-2xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold">
            <ChevronLeft size={20} />
            戻る
          </Link>
          <div className="font-black text-xl">候補者情報</div>
          <div className="w-20"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-24">
        {!selectedCandidate ? (
          <div className="space-y-12">
            <div className="space-y-6">
              <h1 className="text-6xl font-black tracking-tighter">候補者を、<br />知る。</h1>
              <p className="text-slate-400 text-xl font-medium">国会会議録から集計した議員の活動実績を表示。</p>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-slate-500">データを読み込み中...</p>
              </div>
            ) : candidates.length > 0 ? (
              <div className="space-y-4">
                {candidates.map((candidate) => (
                  <div
                    key={candidate.id}
                    onClick={() => setSelectedCandidate(candidate)}
                    className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-8">
                      <div className="flex items-start gap-6 flex-1">
                        <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-2xl font-black text-indigo-600">
                          {candidate.name.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-2xl font-black text-slate-800">{candidate.name}</h3>
                            <div className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm font-bold">
                              {candidate.party}
                            </div>
                          </div>
                          <p className="text-slate-500 font-medium mb-3">{candidate.speakerGroup}</p>
                          <p className="text-slate-600 text-sm leading-relaxed">最後の発言: {candidate.date}</p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">発言回数</div>
                        <div className="text-3xl font-black text-indigo-600">{candidate.speechCount}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-slate-500">候補者データはまだ利用できません</p>
                <p className="text-slate-400 text-sm mt-2">ホームページの「今すぐ同期」ボタンで国会会議録データを取得してください</p>
              </div>
            )}
          </div>
        ) : (
          <div className="animate-in slide-in-from-bottom-12 duration-700 space-y-8">
            <button
              onClick={() => setSelectedCandidate(null)}
              className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold transition-colors"
            >
              <ChevronLeft size={20} />
              候補者一覧に戻る
            </button>

            <div className="bg-white/80 backdrop-blur-3xl rounded-[60px] p-12 shadow-2xl border border-white">
              <div className="flex items-start gap-12 mb-12">
                <div className="w-32 h-32 rounded-full bg-indigo-100 flex items-center justify-center text-6xl font-black text-indigo-600">
                  {selectedCandidate.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <h2 className="text-5xl font-black">{selectedCandidate.name}</h2>
                    <div className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full font-bold">
                      {selectedCandidate.party}
                    </div>
                  </div>
                  <p className="text-slate-500 text-2xl font-bold mb-2">{selectedCandidate.speakerGroup}</p>
                  <div className="flex items-center gap-8">
                    <div className="text-center">
                      <div className="text-3xl font-black text-indigo-600 mb-1">{selectedCandidate.speechCount}</div>
                      <div className="text-sm text-slate-500 font-bold">国会発言回数</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-black text-slate-800 mb-1">{selectedCandidate.date}</div>
                      <div className="text-sm text-slate-500 font-bold">最後の発言</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <div className="border-t border-slate-200 pt-8">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Profile</h3>
                  <p className="text-lg text-slate-700 leading-relaxed">
                    {selectedCandidate.name}は{selectedCandidate.party}から出馬し、国会で{selectedCandidate.speechCount}回の発言記録があります。
                  </p>
                </div>

                <div className="border-t border-slate-200 pt-8">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">最新データ</h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-slate-50 rounded-2xl">
                      <p className="text-sm font-bold text-indigo-600 mb-2">データソース</p>
                      <p className="text-slate-700 text-sm">
                        このデータは国会会議録検索システムから自動取得されています。最新の発言内容は官報でご確認ください。
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-8">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Links</h3>
                  <div className="flex gap-4">
                    <a 
                      href="https://kokkai.ndl.go.jp/" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="px-6 py-3 bg-slate-100 hover:bg-slate-200 rounded-full font-bold transition-all text-sm"
                    >
                      国会会議録で検索
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
