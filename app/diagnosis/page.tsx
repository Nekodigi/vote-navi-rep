'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, AlertCircle } from 'lucide-react';

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl" />
  </div>
);

export default function DiagnosisPage() {
  const [userInput, setUserInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState(null);

  const parties = [
    {
      id: 'ldp',
      name: '自由民主党',
      scores: { economy: 6, education: 5, security: 9, environment: 6, freedom: 4 }
    },
    {
      id: 'jip',
      name: '日本維新の会',
      scores: { economy: 9, education: 10, security: 8, environment: 5, freedom: 7 }
    },
    {
      id: 'cdp',
      name: '立憲民主党',
      scores: { economy: 4, education: 8, security: 3, environment: 9, freedom: 8 }
    }
  ];

  const handleDiagnosis = async () => {
    if (!userInput.trim()) return;
    setIsAnalyzing(true);

    await new Promise(resolve => setTimeout(resolve, 1500));

    const mockScores = {
      economy: Math.floor(Math.random() * 10) + 1,
      education: Math.floor(Math.random() * 10) + 1,
      security: Math.floor(Math.random() * 10) + 1,
      environment: Math.floor(Math.random() * 10) + 1,
      freedom: Math.floor(Math.random() * 10) + 1
    };

    const scoredParties = parties.map(party => {
      let dist = 0;
      Object.keys(mockScores).forEach(k => dist += Math.pow(mockScores[k] - (party.scores[k] || 5), 2));
      const matchRate = Math.max(0, Math.min(100, Math.round((1 - Math.sqrt(dist) / Math.sqrt(81 * 5)) * 100)));
      return { ...party, matchRate };
    }).sort((a, b) => b.matchRate - a.matchRate);

    setDiagnosisResult({ userScores: mockScores, scoredParties });
    setIsAnalyzing(false);
  };

  return (
    <div className="min-h-screen text-slate-900 selection:bg-indigo-100 relative">
      <BackgroundDecorative />

      <header className="border-b border-slate-200/40 backdrop-blur-2xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold">
            <ChevronLeft size={20} />
            戻る
          </Link>
          <div className="font-black text-xl">スタンス診断</div>
          <div className="w-20"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-24">
        <div className="space-y-12">
          <div className="space-y-6">
            <h1 className="text-6xl font-black tracking-tighter">スタンスを、<br />診断する。</h1>
            <p className="text-slate-400 text-xl font-medium">あなたの政治的価値観を分析。最適な政党が見つかります。</p>
          </div>

          {!diagnosisResult ? (
            <div className="space-y-8">
              <div className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-12 shadow-lg border border-white">
                <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-4">あなたの価値観</label>
                <textarea
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="政治的関心や価値観について教えてください。例：『教育と環境問題を重視しています。消費税は低い方が良いと思います。』"
                  className="w-full h-40 p-6 bg-slate-50 border-2 border-slate-200 rounded-[24px] font-medium text-slate-700 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all resize-none"
                />
                <button
                  onClick={handleDiagnosis}
                  disabled={isAnalyzing || !userInput.trim()}
                  className="mt-8 w-full py-6 bg-indigo-600 text-white rounded-[32px] font-black text-xl hover:scale-105 hover:shadow-lg disabled:bg-slate-300 disabled:scale-100 transition-all"
                >
                  {isAnalyzing ? '分析中...' : '診断を開始'}
                </button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-[40px] p-8">
                <div className="flex gap-4">
                  <AlertCircle className="text-blue-600 flex-shrink-0 mt-1" size={20} />
                  <p className="text-blue-700 font-bold text-sm">デモモード: AIによる自動分析機能です。実際のアルゴリズムを使用する場合は、Google Cloud認証情報を設定してください。</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="animate-in slide-in-from-bottom-12 duration-700 space-y-8">
              <div className="flex gap-4">
                <button
                  onClick={() => setDiagnosisResult(null)}
                  className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold transition-colors"
                >
                  <ChevronLeft size={20} />
                  もう一度診断する
                </button>
              </div>

              <div className="space-y-4">
                {diagnosisResult.scoredParties.map((party) => (
                  <div key={party.id} className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all">
                    <div className="flex items-center justify-between gap-8">
                      <div className="flex-1">
                        <h3 className="text-2xl font-black text-slate-800 mb-3">{party.name}</h3>
                        <div className="w-full bg-slate-200 rounded-full h-3">
                          <div
                            className="bg-indigo-600 h-3 rounded-full transition-all"
                            style={{ width: `${party.matchRate}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-sm font-black text-slate-400 uppercase tracking-widest">相性度</div>
                        <div className="text-4xl font-black text-indigo-600">{party.matchRate}%</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
