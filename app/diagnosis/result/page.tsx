'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, RotateCcw } from 'lucide-react';
import { DiagnosisBackground } from '@/components/DynamicBackgrounds';
import { PolicyComparisonVisualization, RadarChartVisualization } from '@/components/FeatureVisualizations';

interface DiagnosisResult {
  partyRankings: Array<{
    party: string;
    score: number;
    explanation: string;
    alignedPolicies: string[];
    color: string;
  }>;
  reasoning: string;
  vector?: Record<string, number>;
  ideologyPosition?: { x: number; y: number };
}

export default function DiagnosisResultPage() {
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedResult = sessionStorage.getItem('diagnosisResult');
    if (storedResult) {
      try {
        const parsed = JSON.parse(storedResult);
        setResult(parsed);
      } catch (error) {
        console.error('[v0] Failed to parse diagnosis result:', error);
      }
    }
    setLoading(false);
  }, []);

  const handleReset = () => {
    sessionStorage.removeItem('diagnosisResult');
    window.location.href = '/diagnosis';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-bold text-slate-700">結果を読み込み中...</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="font-bold text-slate-700">診断結果が見つかりません</p>
          <Link
            href="/diagnosis"
            className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:shadow-lg transition-all"
          >
            診断をやり直す
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-indigo-50 text-slate-900 relative">
      <DiagnosisBackground />

      {/* Header */}
      <header className="border-b border-slate-200/40 backdrop-blur-xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold transition-colors"
          >
            <ChevronLeft size={20} />
          </Link>
          <div className="font-black text-lg">診断結果</div>
          <div className="w-20"></div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-8 py-16 relative z-10">
        <div className="space-y-16">
          {/* Hero */}
          <div className="text-center space-y-4">
            <h1 className="text-5xl font-black leading-tight">
              あなたと相性の良い<br />
              政党が見つかりました
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              AIが分析した結果に基づいて、相性の良い政党を順番に表示しています
            </p>
          </div>

          {/* AI Comment */}
          {result.reasoning && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-indigo-200 rounded-2xl p-8 space-y-3">
              <p className="font-bold text-indigo-900">AIの分析</p>
              <p className="text-slate-800 leading-relaxed">{result.reasoning}</p>
            </div>
          )}

          {/* Political Map Visualization */}
          <div className="space-y-4">
            <h2 className="text-2xl font-black">あなたの政治的スタンス</h2>
            <div className="bg-white border-2 border-slate-200 rounded-2xl p-8">
              {result.vector ? (
                <RadarChartVisualization vector={result.vector} />
              ) : (
                <PolicyComparisonVisualization />
              )}
            </div>
          </div>

          {/* Rankings */}
          <div className="space-y-6">
            <h2 className="text-2xl font-black">相性ランキング</h2>

            <div className="space-y-4">
              {result.partyRankings.slice(0, 8).map((party, idx) => (
                <div
                  key={idx}
                  className="bg-white border-2 border-slate-200 rounded-2xl p-8 hover:shadow-lg transition-all space-y-6"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-sm"
                          style={{ backgroundColor: party.color }}
                        >
                          {idx + 1}
                        </div>
                        <h3 className="text-2xl font-black text-slate-900">{party.party}</h3>
                      </div>
                    </div>
                    <div className="flex-shrink-0 text-right space-y-1">
                      <div className="text-4xl font-black" style={{ color: party.color }}>
                        {party.score}%
                      </div>
                      <p className="text-xs font-bold text-slate-500 uppercase">相性度</p>
                    </div>
                  </div>

                  {/* Match Bar */}
                  <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${party.score}%`, backgroundColor: party.color }}
                    />
                  </div>

                  {/* Explanation */}
                  <div className="border-t border-slate-200 pt-6 space-y-4">
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">
                        なぜこの相性度なのか
                      </p>
                      <p className="text-base text-slate-800 leading-relaxed">{party.explanation}</p>
                    </div>

                      {/* Aligned Policies */}
                      {party.alignedPolicies && party.alignedPolicies.length > 0 && (
                        <div className="bg-slate-50 p-4 rounded-lg">
                          <p className="text-xs font-bold text-slate-600 uppercase tracking-widest mb-3">
                            特に一致しているポイント
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {party.alignedPolicies.map((policy, i) => (
                              <span
                                key={i}
                                className="px-3 py-1 bg-white rounded-full text-xs font-bold border-2"
                                style={{ borderColor: party.color, color: party.color }}
                              >
                                {policy}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl p-12 space-y-6 text-center text-white">
            <h2 className="text-3xl font-black">次のステップ</h2>
            <p className="text-lg leading-relaxed">
              この診断結果は、あなたがどんな政策を重視しているのかを示しています。次は候補者の詳細情報を確認して、実際の選挙での投票を検討しましょう。
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link
                href="/candidates"
                className="px-8 py-3 bg-white text-indigo-600 rounded-xl font-bold hover:shadow-lg transition-all"
              >
                候補者情報を見る
              </Link>
              <Link
                href="/policies"
                className="px-8 py-3 border-2 border-white text-white rounded-xl font-bold hover:bg-white/10 transition-all"
              >
                政策比較を見る
              </Link>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <button
              onClick={handleReset}
              className="flex items-center justify-center gap-2 px-8 py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl font-bold transition-colors"
            >
              <RotateCcw size={20} />
              もう一度診断する
            </button>
            <button className="flex items-center justify-center gap-2 px-8 py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl font-bold transition-colors">
              <Share2 size={20} />
              結果をシェア
            </button>
            <button className="flex items-center justify-center gap-2 px-8 py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl font-bold transition-colors">
              <Download size={20} />
              結果をダウンロード
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
