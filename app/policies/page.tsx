'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronLeft, TrendingUp, Filter } from 'lucide-react'
import { PoliciesBackground } from '@/components/DynamicBackgrounds'

const PARTIES = ['自民党', '立憲民主党', '日本維新の会', '公明党', '日本共産党']
const POLICY_AXES = [
  { key: 'economy', label: '経済', icon: '💰', desc: 'スコアが高いほど市場経済を重視' },
  { key: 'welfare', label: '福祉', icon: '🤝', desc: 'スコアが高いほど福祉充実を重視' },
  { key: 'environment', label: '環境', icon: '🌱', desc: 'スコアが高いほど環境保護を重視' },
  { key: 'diplomacy', label: '外交', icon: '🌍', desc: 'スコアが高いほど国際協調を重視' },
  { key: 'governance', label: '統治', icon: '🏛️', desc: 'スコアが高いほど個人の自由を重視' },
]

interface PolicyScore {
  party: string
  scores: Record<string, number>
}

export default function PoliciesPage() {
  const [selectedParties, setSelectedParties] = useState<string[]>(['自民党', '立憲民主党'])
  const [policies, setPolicies] = useState<Record<string, number[]> | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPolicies = async () => {
      setLoading(true)
      try {
        const response = await fetch('/api/policies/compare', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ parties: selectedParties }),
        })
        const data = await response.json()
        if (data.success) {
          setPolicies(data.comparison)
        }
      } catch (error) {
        console.error('[v0] Failed to fetch policies:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPolicies()
  }, [selectedParties])

  const toggleParty = (party: string) => {
    setSelectedParties(prev =>
      prev.includes(party)
        ? prev.filter(p => p !== party)
        : [...prev, party]
    )
  }

  const getScoreColor = (score: number, partyIdx: number) => {
    const colors = [
      'from-indigo-500 to-indigo-600',
      'from-rose-500 to-rose-600',
      'from-amber-500 to-amber-600',
      'from-green-500 to-green-600',
      'from-purple-500 to-purple-600',
    ]
    return colors[partyIdx % colors.length]
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-cyan-50 text-slate-900 relative">
      <PoliciesBackground />

      {/* Header */}
      <header className="border-b border-slate-200/40 backdrop-blur-xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-bold transition-colors">
            <ChevronLeft size={20} />
            戻る
          </Link>
          <div className="font-black text-lg">政策比較</div>
          <div className="w-20"></div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-8 py-12 relative z-10">
        <div className="space-y-12">
          {/* Intro */}
          <div className="space-y-4">
            <h1 className="text-5xl font-black leading-tight">
              政党の政策を<br />
              <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">わかりやすく比較</span>
            </h1>
            <p className="text-lg text-slate-600">
              5つの重要なテーマで、各政党の立場を数値化しました。比較したい政党を選択してください。
            </p>
          </div>

          {/* Party Selection */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-slate-600 font-bold text-sm uppercase">
              <Filter size={16} />
              政党を選択（複数選択可）
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {PARTIES.map(party => (
                <button
                  key={party}
                  onClick={() => toggleParty(party)}
                  className={`p-4 rounded-xl font-bold transition-all ${
                    selectedParties.includes(party)
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg'
                      : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-blue-400'
                  }`}
                >
                  {party}
                </button>
              ))}
            </div>
          </div>

          {/* Comparison Charts */}
          {loading ? (
            <div className="text-center py-16">
              <p className="text-slate-500 font-medium">データを読み込み中...</p>
            </div>
          ) : policies ? (
            <div className="space-y-8">
              {POLICY_AXES.map((axis, idx) => {
                const scores = policies[axis.key as keyof typeof policies] || []
                
                return (
                  <div key={axis.key} className="bg-white/80 backdrop-blur border-2 border-slate-200 rounded-2xl p-8 space-y-6">
                    {/* Axis Header */}
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{axis.icon}</span>
                      <div>
                        <h3 className="text-2xl font-black text-slate-900">{axis.label}</h3>
                        <p className="text-sm text-slate-600">{axis.desc}</p>
                      </div>
                    </div>

                    {/* Bars */}
                    <div className="space-y-4">
                      {selectedParties.map((party, partyIdx) => {
                        const score = scores[partyIdx] ?? 0
                        const normalizedScore = Math.max(0, Math.min(100, (score + 1) * 50))
                        
                        return (
                          <div key={party} className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-700">{party}</span>
                              <span className="text-sm font-black text-blue-600">{(score * 100).toFixed(0)}%</span>
                            </div>
                            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full bg-gradient-to-r ${getScoreColor(score, partyIdx)}`}
                                style={{ width: `${Math.max(5, normalizedScore)}%` }}
                              />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : null}

          {/* CTA */}
          <div className="text-center py-8">
            <Link
              href="/diagnosis"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-bold hover:shadow-lg transition-all"
            >
              <TrendingUp size={20} />
              自分の相性を診断する
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
