'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronLeft, Users, TrendingUp, MessageSquare } from 'lucide-react'
import { CandidatesBackground } from '@/components/DynamicBackgrounds'

interface CandidateRecord {
  id: string
  name: string
  party: string
  speakerGroup: string
  date: string
  speechCount: number
}

export default function CandidatesPage() {
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateRecord | null>(null)
  const [candidates, setCandidates] = useState<CandidateRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const response = await fetch('/api/kokkai/search?maximumRecords=100')
        const data = await response.json()

        if (data.success && data.speeches) {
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
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-teal-50 text-slate-900 relative">
      <CandidatesBackground />

      {/* Header */}
      <header className="border-b border-slate-200/40 backdrop-blur-xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-bold transition-colors">
            <ChevronLeft size={20} />
            戻る
          </Link>
          <div className="font-black text-lg">候補者情報</div>
          <div className="w-20"></div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-5xl mx-auto px-8 py-12 relative z-10">
        {!selectedCandidate ? (
          <div className="space-y-12">
            {/* Intro */}
            <div className="space-y-4">
              <h1 className="text-5xl font-black leading-tight">
                議員の<br />
                <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">活動実績を確認</span>
              </h1>
              <p className="text-lg text-slate-600">
                国会会議録から、各議員の発言回数と活動実績をまとめました。自分の地域や政党の議員をチェックしましょう。
              </p>
            </div>

            {/* Stats */}
            {candidates.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl p-4 border border-emerald-200">
                  <div className="text-3xl font-black text-emerald-600">{candidates.length}</div>
                  <p className="text-sm text-slate-600 mt-1">議員データ</p>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-emerald-200">
                  <div className="text-3xl font-black text-teal-600">{Math.max(...candidates.map(c => c.speechCount))}</div>
                  <p className="text-sm text-slate-600 mt-1">最多発言回数</p>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-teal-200">
                  <div className="text-3xl font-black text-cyan-600">{Math.round(candidates.reduce((a, b) => a + b.speechCount, 0) / candidates.length)}</div>
                  <p className="text-sm text-slate-600 mt-1">平均発言回数</p>
                </div>
              </div>
            )}

            {/* Candidates List */}
            {loading ? (
              <div className="text-center py-16">
                <p className="text-slate-500 font-medium">データを読み込み中...</p>
              </div>
            ) : candidates.length > 0 ? (
              <div className="space-y-3">
                {candidates.map((candidate, idx) => (
                  <button
                    key={candidate.id}
                    onClick={() => setSelectedCandidate(candidate)}
                    className="w-full text-left bg-white/80 backdrop-blur border-2 border-slate-200 rounded-2xl p-6 hover:border-emerald-400 hover:shadow-lg transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      {/* Rank */}
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-black text-lg flex-shrink-0">
                        {idx + 1}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-black text-slate-900 group-hover:text-emerald-600 transition-colors">{candidate.name}</h3>
                        <p className="text-sm text-slate-600">{candidate.party}</p>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center gap-6 flex-shrink-0">
                        <div className="text-right">
                          <div className="text-2xl font-black text-emerald-600">{candidate.speechCount}</div>
                          <p className="text-xs text-slate-500">発言回数</p>
                        </div>
                        <MessageSquare size={24} className="text-emerald-400" />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 space-y-3">
                <p className="text-slate-600 font-medium">候補者データが利用できません</p>
                <p className="text-sm text-slate-500">ホームページで「データを同期」ボタンを押してください</p>
              </div>
            )}
          </div>
        ) : (
          <div className="animate-in fade-in space-y-8">
            {/* Back Button */}
            <button
              onClick={() => setSelectedCandidate(null)}
              className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-bold transition-colors"
            >
              <ChevronLeft size={20} />
              候補者一覧に戻る
            </button>

            {/* Detail Card */}
            <div className="bg-white/90 backdrop-blur border-2 border-emerald-200 rounded-3xl p-12 space-y-8">
              {/* Hero */}
              <div className="flex items-start gap-8">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-5xl font-black text-white flex-shrink-0">
                  {selectedCandidate.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <h2 className="text-4xl font-black text-slate-900">{selectedCandidate.name}</h2>
                  <div className="flex items-center gap-3 mt-4">
                    <span className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full font-bold text-sm">
                      {selectedCandidate.party}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <p className="text-sm text-slate-600 font-bold uppercase tracking-wider">国会発言回数</p>
                  <p className="text-4xl font-black text-emerald-600">{selectedCandidate.speechCount}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-slate-600 font-bold uppercase tracking-wider">会派</p>
                  <p className="text-2xl font-black text-slate-800">{selectedCandidate.speakerGroup}</p>
                </div>
              </div>

              {/* Info Sections */}
              <div className="border-t border-slate-200 pt-8 space-y-8">
                {/* About */}
                <div>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">概要</h3>
                  <p className="text-lg text-slate-700 leading-relaxed">
                    {selectedCandidate.name}は{selectedCandidate.party}から出馬し、国会で{selectedCandidate.speechCount}回の発言記録があります。国会会議録検索システムから自動取得されたデータです。
                  </p>
                </div>

                {/* More Info */}
                <div>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">詳しく知りたい方へ</h3>
                  <a
                    href="https://kokkai.ndl.go.jp/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-colors"
                  >
                    <Users size={18} />
                    国会会議録検索システム
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
