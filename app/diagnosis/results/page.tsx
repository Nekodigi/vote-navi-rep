'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Share2, Download } from 'lucide-react';
import { DiagnosisBackground } from '@/components/DynamicBackgrounds';

interface DiagnosisResult {
  success: boolean;
  vector: Record<string, number>;
  ideologyPosition: { x: number; y: number };
  partyRankings: Array<{
    party: string;
    score: number;
    explanation: string;
    alignedPolicies: string[];
    color: string;
    shortName: string;
  }>;
  reasoning?: string;
}

interface PartyPosition {
  party: string;
  x: number;
  y: number;
  score: number;
  color: string;
}

export default function DiagnosisResultsPage() {
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [partyPositions, setPartyPositions] = useState<PartyPosition[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, this would come from query params or session storage
    const mockResult: DiagnosisResult = {
      success: true,
      vector: {
        economy: 0.2,
        welfare: 0.6,
        environment: 0.4,
        diplomacy: 0.1,
        governance: -0.3,
      },
      ideologyPosition: { x: 0.2, y: 0.35 },
      partyRankings: [
        {
          party: '立憲民主党',
          score: 82,
          explanation: 'あなたは社会福祉と環境問題を重視する傾向があり、立憲民主党の政策方針と高い一致を示しています。',
          alignedPolicies: ['社会福祉の充実', '環境政策', '教育投資'],
          color: '#ef4444',
          shortName: '立民',
        },
        {
          party: '日本維新の会',
          score: 68,
          explanation: 'ガバナンス改革への関心は限定的ですが、経済活性化の方向性で部分的な一致があります。',
          alignedPolicies: ['経済活性化', '行政改革'],
          color: '#f59e0b',
          shortName: '維新',
        },
        {
          party: '自民党',
          score: 55,
          explanation: 'いくつかの政策領域で異なる立場が見られますが、外交・安保では共通点があります。',
          alignedPolicies: ['外交・安保'],
          color: '#6366f1',
          shortName: '自民',
        },
      ],
      reasoning: 'あなたの回答から、社会正義と環境問題を重視する価値観が強いことがわかりました。',
    };

    // Simulate party positions in 2D space
    const positions: PartyPosition[] = [
      { party: '立憲民主党', x: 0.1, y: 0.5, score: 82, color: '#ef4444' },
      { party: '日本維新の会', x: 0.3, y: 0.2, score: 68, color: '#f59e0b' },
      { party: '自民党', x: 0.5, y: 0.3, score: 55, color: '#6366f1' },
      { party: '公明党', x: 0.4, y: 0.4, score: 61, color: '#10b981' },
      { party: '共産党', x: -0.3, y: 0.6, score: 45, color: '#dc2626' },
      { party: '国民民主党', x: 0.2, y: 0.25, score: 52, color: '#0ea5e9' },
    ];

    setResult(mockResult);
    setPartyPositions(positions);
    setLoading(false);
  }, []);

  if (loading || !result) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin mx-auto"></div>
          <p className="text-slate-600 font-medium">結果を生成中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-purple-50 text-slate-900 relative">
      <DiagnosisBackground />

      <header className="border-b border-slate-200/40 backdrop-blur-xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-bold transition-colors">
            <ChevronLeft size={20} />
            ホーム
          </Link>
          <div className="font-black text-lg">診断結果</div>
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <Share2 size={20} className="text-slate-600" />
            </button>
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <Download size={20} className="text-slate-600" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 py-12 relative z-10">
        <div className="space-y-12">
          {/* Hero */}
          <div className="space-y-4">
            <h1 className="text-4xl font-black leading-tight">
              あなたの政治的スタンスが<br />
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">見つかりました</span>
            </h1>
            {result.reasoning && (
              <p className="text-lg text-slate-600 max-w-2xl">{result.reasoning}</p>
            )}
          </div>

          {/* 2D Scatter Plot */}
          <div className="bg-white/80 backdrop-blur border-2 border-slate-200 rounded-3xl p-8 space-y-6">
            <div>
              <h2 className="text-2xl font-black mb-2">政治空間マップ</h2>
              <p className="text-slate-600">各政党とあなたの政治的立場を2次元で表現しました</p>
            </div>

            <div className="relative w-full aspect-square max-w-2xl mx-auto bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl border-2 border-slate-200 p-8">
              {/* Grid lines */}
              <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'none' }}>
                {/* Horizontal lines */}
                <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#e2e8f0" strokeWidth="2" />
                {/* Vertical lines */}
                <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#e2e8f0" strokeWidth="2" />
              </svg>

              {/* Axis labels */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 text-xs font-bold text-slate-500">
                ← 左寄り | 右寄り →
              </div>
              <div className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 rotate-90 origin-left">
                リベラル ↑ | ↓ 保守
              </div>

              {/* Parties */}
              <svg className="absolute inset-0 w-full h-full">
                {partyPositions.map((party, idx) => {
                  const x = ((party.x + 1) / 2) * 100;
                  const y = ((1 - (party.y + 1) / 2)) * 100;
                  return (
                    <g key={idx}>
                      <circle
                        cx={`${x}%`}
                        cy={`${y}%`}
                        r="32"
                        fill={party.color}
                        opacity="0.2"
                      />
                      <circle
                        cx={`${x}%`}
                        cy={`${y}%`}
                        r="24"
                        fill={party.color}
                        className="hover:opacity-80 transition-opacity cursor-pointer"
                      />
                      <text
                        x={`${x}%`}
                        y={`${y}%`}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="font-bold text-xs fill-white"
                      >
                        {party.party.substring(0, 2)}
                      </text>
                    </g>
                  );
                })}

                {/* User position */}
                {result.ideologyPosition && (
                  <g>
                    <circle
                      cx={`${((result.ideologyPosition.x + 1) / 2) * 100}%`}
                      cy={`${((1 - (result.ideologyPosition.y + 1) / 2)) * 100}%`}
                      r="40"
                      fill="#3b82f6"
                      opacity="0.3"
                    />
                    <circle
                      cx={`${((result.ideologyPosition.x + 1) / 2) * 100}%`}
                      cy={`${((1 - (result.ideologyPosition.y + 1) / 2)) * 100}%`}
                      r="28"
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="3"
                    />
                    <circle
                      cx={`${((result.ideologyPosition.x + 1) / 2) * 100}%`}
                      cy={`${((1 - (result.ideologyPosition.y + 1) / 2)) * 100}%`}
                      r="8"
                      fill="#3b82f6"
                    />
                  </g>
                )}
              </svg>

              {/* Legend */}
              <div className="absolute bottom-4 right-4 text-xs space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-slate-400"></div>
                  <span className="text-slate-600">政党</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full border-2 border-blue-600"></div>
                  <span className="text-slate-600">あなた</span>
                </div>
              </div>
            </div>
          </div>

          {/* Party Rankings */}
          <div className="space-y-6">
            <h2 className="text-2xl font-black">相性度ランキング</h2>
            <div className="space-y-4">
              {result.partyRankings.map((party, idx) => (
                <div
                  key={idx}
                  className="bg-white/80 backdrop-blur border-2 border-slate-200 rounded-2xl p-6 hover:shadow-lg transition-all space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center text-white font-black"
                          style={{ backgroundColor: party.color }}
                        >
                          {idx + 1}
                        </div>
                        <div>
                          <h3 className="text-2xl font-black text-slate-900">{party.party}</h3>
                          <p className="text-xs text-slate-500 uppercase tracking-widest">相性度</p>
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-4xl font-black" style={{ color: party.color }}>
                        {party.score}%
                      </div>
                    </div>
                  </div>

                  {/* Match bar */}
                  <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${party.score}%`, backgroundColor: party.color }}
                    />
                  </div>

                  {/* Explanation */}
                  <p className="text-slate-700 leading-relaxed">{party.explanation}</p>

                  {/* Aligned policies */}
                  {party.alignedPolicies.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200">
                      {party.alignedPolicies.map((policy, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 rounded-full text-xs font-bold"
                          style={{
                            backgroundColor: `${party.color}20`,
                            color: party.color,
                          }}
                        >
                          {policy}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200 rounded-2xl p-8 space-y-6">
            <h3 className="text-2xl font-black">次のステップ</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                href="/policies"
                className="p-6 bg-white rounded-xl hover:shadow-lg transition-all space-y-3 group"
              >
                <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="text-2xl">📊</span>
                </div>
                <h4 className="font-bold text-slate-900">政策比較</h4>
                <p className="text-sm text-slate-600">各政党の詳細な政策を比較</p>
              </Link>

              <Link
                href="/candidates"
                className="p-6 bg-white rounded-xl hover:shadow-lg transition-all space-y-3 group"
              >
                <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="text-2xl">👥</span>
                </div>
                <h4 className="font-bold text-slate-900">候補者を見る</h4>
                <p className="text-sm text-slate-600">あなたの選挙区の候補者情報</p>
              </Link>

              <Link
                href="/district"
                className="p-6 bg-white rounded-xl hover:shadow-lg transition-all space-y-3 group"
              >
                <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="text-2xl">🗳️</span>
                </div>
                <h4 className="font-bold text-slate-900">選挙区検索</h4>
                <p className="text-sm text-slate-600">郵便番号から選挙区を検索</p>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
