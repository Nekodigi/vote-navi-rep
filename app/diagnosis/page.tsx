'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Loader } from 'lucide-react';

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl" />
  </div>
);

const AXIS_LABELS: Record<string, { label: string; low: string; high: string }> = {
  economy:     { label: '経済政策',    low: '大きな政府',    high: '市場重視' },
  education:   { label: '教育政策',    low: '公教育重視',    high: '民間競争' },
  security:    { label: '安全保障',    low: '対話・平和',    high: '防衛強化' },
  environment: { label: '環境政策',    low: '経済優先',      high: '環境最優先' },
  freedom:     { label: '個人の自由',  low: '集団・秩序',    high: '個人優先' },
};

interface ScoredParty {
  name: string;
  matchRate: number;
  explanation: string;
  scores: Record<string, number>;
}

interface DiagnosisResult {
  userScores: Record<string, number>;
  scoredParties: ScoredParty[];
}

export default function DiagnosisPage() {
  const [userInput, setUserInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnosisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleDiagnosis = async () => {
    if (!userInput.trim()) return;
    setIsAnalyzing(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/diagnosis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userInput }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'AI分析に失敗しました');
      }

      setDiagnosisResult({
        userScores: data.userScores,
        scoredParties: data.scoredParties,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '不明なエラーが発生しました');
    } finally {
      setIsAnalyzing(false);
    }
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
            <p className="text-slate-400 text-xl font-medium">あなたの政治的価値観をAIが分析。最も近い政党がわかります。</p>
          </div>

          {!diagnosisResult ? (
            <div className="space-y-8">
              <div className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-12 shadow-lg border border-white">
                <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-4">あなたの価値観・意見</label>
                <textarea
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="政治的関心や価値観について自由に書いてください。&#10;例：『教育と環境問題を重視しています。消費税は下げるべきで、防衛費より社会保障に使うべきだと思います。個人の自由は最大限尊重されるべきです。』"
                  className="w-full h-48 p-6 bg-slate-50 border-2 border-slate-200 rounded-[24px] font-medium text-slate-700 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all resize-none leading-relaxed"
                />
                {errorMsg && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-2xl">
                    <p className="text-red-700 font-bold text-sm">{errorMsg}</p>
                  </div>
                )}
                <button
                  onClick={handleDiagnosis}
                  disabled={isAnalyzing || !userInput.trim()}
                  className="mt-8 w-full py-6 bg-indigo-600 text-white rounded-[32px] font-black text-xl hover:scale-105 hover:shadow-lg disabled:bg-slate-300 disabled:scale-100 transition-all flex items-center justify-center gap-3"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader className="w-6 h-6 animate-spin" />
                      AIが分析中...
                    </>
                  ) : (
                    '診断を開始'
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(AXIS_LABELS).map(([key, { label, low, high }]) => (
                  <div key={key} className="bg-white/60 backdrop-blur-3xl rounded-[32px] p-6 border border-white shadow">
                    <p className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-3">{label}</p>
                    <div className="flex items-center justify-between text-xs text-slate-500 font-bold">
                      <span>{low}</span>
                      <span className="text-slate-300">←  1 〜 10  →</span>
                      <span>{high}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="animate-in slide-in-from-bottom-12 duration-700 space-y-8">
              <button
                onClick={() => { setDiagnosisResult(null); setErrorMsg(null); }}
                className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold transition-colors"
              >
                <ChevronLeft size={20} />
                もう一度診断する
              </button>

              {/* あなたのスコア */}
              <div className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-10 shadow-lg border border-white">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">あなたの政治スタンス</h3>
                <div className="space-y-5">
                  {Object.entries(diagnosisResult.userScores).map(([key, score]) => {
                    const axis = AXIS_LABELS[key];
                    if (!axis) return null;
                    return (
                      <div key={key}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-black text-slate-700">{axis.label}</span>
                          <span className="text-sm font-black text-indigo-600">{score}/10</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2.5">
                          <div
                            className="bg-indigo-600 h-2.5 rounded-full transition-all duration-700"
                            style={{ width: `${(score / 10) * 100}%` }}
                          />
                        </div>
                        <div className="flex justify-between mt-1">
                          <span className="text-xs text-slate-400">{axis.low}</span>
                          <span className="text-xs text-slate-400">{axis.high}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 政党マッチング */}
              <div className="space-y-4">
                <h3 className="text-2xl font-black text-slate-800">政党との相性</h3>
                {diagnosisResult.scoredParties.map((party, idx) => (
                  <div
                    key={party.name}
                    className={`bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border transition-all hover:shadow-2xl ${idx === 0 ? 'border-indigo-200 ring-2 ring-indigo-100' : 'border-white'}`}
                  >
                    {idx === 0 && (
                      <div className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-3">最も近い政党</div>
                    )}
                    <div className="flex items-center justify-between gap-8 mb-5">
                      <div className="flex-1">
                        <h3 className="text-2xl font-black text-slate-800 mb-3">{party.name}</h3>
                        <div className="w-full bg-slate-200 rounded-full h-3">
                          <div
                            className={`h-3 rounded-full transition-all duration-700 ${idx === 0 ? 'bg-indigo-600' : 'bg-slate-400'}`}
                            style={{ width: `${party.matchRate}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-xs font-black text-slate-400 uppercase tracking-widest">相性度</div>
                        <div className={`text-4xl font-black ${idx === 0 ? 'text-indigo-600' : 'text-slate-600'}`}>
                          {party.matchRate}%
                        </div>
                      </div>
                    </div>
                    <div className="border-t border-slate-100 pt-5">
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">分析</p>
                      <p className="text-slate-700 leading-relaxed text-sm">{party.explanation}</p>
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
