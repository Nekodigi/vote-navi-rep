'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Loader, Send, CheckCircle, Heart, Zap, Brain } from 'lucide-react';
import { DiagnosisBackground } from '@/components/DynamicBackgrounds';
import { PolicyComparisonVisualization } from '@/components/FeatureVisualizations';

interface ScoredParty {
  name: string;
  matchRate: number;
  explanation: string;
  color: string;
}

interface DiagnosisResult {
  success: boolean;
  vector: Record<string, number>;
  topics: string[];
  reasoning: string;
  ideologyPosition: { x: number; y: number };
  partyRankings: Array<{
    party: string;
    score: number;
    explanation: string;
    alignedPolicies: string[];
    color: string;
    shortName: string;
  }>;
}

const STEP_DESCRIPTIONS = {
  input: 'あなたの政治的な考え方を、ラフにでいいので説明してください',
  analyzing: '分析中...',
  result: 'あなたと相性の良い政党が見つかりました',
};

export default function DiagnosisPage() {
  const [step, setStep] = useState<'input' | 'analyzing' | 'result'>('input');
  const [userInput, setUserInput] = useState('');
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnosisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleDiagnosis = async () => {
    if (!userInput.trim()) return;
    setStep('analyzing');
    setErrorMsg(null);

    try {
      const response = await fetch('/api/diagnosis/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: userInput }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || '分析に失敗しました');
      }

      setDiagnosisResult(data);
      setStep('result');
    } catch (error) {
      console.error('[v0] Diagnosis error:', error);
      setErrorMsg(error instanceof Error ? error.message : '予期しないエラーが発生しました');
      setStep('input');
    }
  };

  const handleReset = () => {
    setStep('input');
    setUserInput('');
    setDiagnosisResult(null);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-purple-50 text-slate-900 selection:bg-indigo-100 relative">
      <DiagnosisBackground />

      {/* Header */}
      <header className="border-b border-slate-200/40 backdrop-blur-xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-2xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold transition-colors">
            <ChevronLeft size={20} />
            戻る
          </Link>
          <div className="font-black text-lg">政治スタンス診断</div>
          <div className="w-20"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-8 py-12 relative z-10">
        {step === 'input' && (
          <div className="space-y-8 animate-in fade-in">
            {/* Progress Indicator */}
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white flex items-center justify-center font-bold text-sm">
                1
              </div>
              <div className="h-8 flex items-center text-slate-400">→</div>
              <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-sm">
                2
              </div>
              <div className="h-8 flex items-center text-slate-400">→</div>
              <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-sm">
                3
              </div>
            </div>

            {/* Title & Description */}
            <div className="space-y-4">
              <h1 className="text-5xl font-black leading-tight">
                あなたの価値観を<br />
                <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">聞かせてください</span>
              </h1>
              <p className="text-lg text-slate-600 leading-relaxed">
                {STEP_DESCRIPTIONS.input}
              </p>
            </div>

            {/* Tips */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 space-y-3">
              <p className="font-bold text-blue-900 flex items-center gap-2">
                <Zap size={20} /> ヒント
              </p>
              <ul className="text-sm text-blue-800 space-y-2 list-disc list-inside">
                <li>「税金は低い方がいい」「環境問題に力を入れるべき」など、ラフな意見でOK</li>
                <li>複数の意見を入力してもいいです</li>
                <li>30〜200文字あれば十分です</li>
              </ul>
            </div>

            {/* Input Area */}
            <div className="space-y-4">
              <textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="例：税金は低い方がいいと思います。環境問題にも力を入れるべき。特に子育て支援が重要だと考えています。"
                className="w-full h-32 p-4 border-2 border-slate-300 rounded-2xl focus:border-indigo-600 focus:outline-none font-medium text-base resize-none transition-colors"
              />
              {errorMsg && (
                <p className="text-red-600 font-semibold text-sm">{errorMsg}</p>
              )}
            </div>

            {/* Action Buttons */}
            <button
              onClick={handleDiagnosis}
              disabled={!userInput.trim()}
              className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Send size={20} />
              診断を始める
            </button>
          </div>
        )}

        {step === 'analyzing' && (
          <div className="flex flex-col items-center justify-center py-24 space-y-4 animate-in fade-in">
            <Loader className="w-12 h-12 text-indigo-600 animate-spin" />
            <p className="text-lg text-slate-600 font-medium">{STEP_DESCRIPTIONS.analyzing}</p>
            <p className="text-sm text-slate-500">AIがあなたの意見を分析しています...</p>
          </div>
        )}

        {step === 'result' && diagnosisResult && (
          <div className="space-y-8 animate-in fade-in">
            {/* Progress */}
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                <CheckCircle size={20} />
              </div>
              <div className="h-8 flex items-center text-slate-400">→</div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white flex items-center justify-center font-bold text-sm">
                2
              </div>
              <div className="h-8 flex items-center text-slate-400">→</div>
              <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-sm">
                3
              </div>
            </div>

            {/* Result Title */}
            <div className="space-y-4">
              <h2 className="text-4xl font-black leading-tight">
                相性の良い政党が<br />
                見つかりました
              </h2>
              <p className="text-lg text-slate-600">
                あなたの政治的価値観とマッチング度が高い順に表示されています
              </p>
            </div>

            {/* AI Comment Section */}
            {diagnosisResult.reasoning && (
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-indigo-200 rounded-2xl p-6 space-y-3">
                <p className="font-bold text-indigo-900 flex items-center gap-2">
                  <Brain size={20} /> AIの分析コメント
                </p>
                <p className="text-slate-700 leading-relaxed">{diagnosisResult.reasoning}</p>
              </div>
            )}

            {/* Policy Comparison Visualization */}
            <div className="space-y-4">
              <h3 className="text-xl font-black">あなたの政治的スタンス</h3>
              <PolicyComparisonVisualization />
            </div>

            {/* Party Matches - Detailed Explanation */}
            <div className="space-y-6">
              <h3 className="text-2xl font-black">各政党とのマッチ度詳細</h3>
              {diagnosisResult && diagnosisResult.partyRankings && diagnosisResult.partyRankings.length > 0 ? (
                diagnosisResult.partyRankings.map((party, idx) => {
                  const matchRate = Math.min(100, Math.max(0, party.score)); // Score is already 0-100
                  
                  return (
                    <div
                      key={idx}
                      className="bg-white border-2 border-slate-200 rounded-2xl p-8 hover:shadow-lg transition-all space-y-6"
                    >
                      {/* Header with Match Rate */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-3xl font-black text-slate-900">{party.party}</h3>
                            <span className="px-3 py-1 rounded-full text-sm font-bold text-white" style={{ backgroundColor: party.color }}>
                              第{idx + 1}位
                            </span>
                          </div>
                        </div>
                        <div className="flex-shrink-0 text-center space-y-1">
                          <div
                            className="text-5xl font-black"
                            style={{ color: party.color }}
                          >
                            {matchRate}%
                          </div>
                          <p className="text-xs font-bold text-slate-500 uppercase">相性度</p>
                        </div>
                      </div>

                      {/* Match Bar */}
                      <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${matchRate}%`, backgroundColor: party.color }}
                        />
                      </div>

                      {/* Detailed Explanation */}
                      <div className="space-y-4 border-t border-slate-200 pt-6">
                        <div className="space-y-3">
                          <p className="text-sm font-bold text-slate-600 uppercase tracking-widest">
                            なぜこの相性度なのか
                          </p>
                          <p className="text-base text-slate-800 leading-relaxed">
                            {party.explanation}
                          </p>
                        </div>

                        {/* Aligned Policies */}
                        {party.alignedPolicies && party.alignedPolicies.length > 0 && (
                          <div className="space-y-2 bg-slate-50 p-4 rounded-lg">
                            <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">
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
                  );
                })
              ) : (
                <div className="text-center py-12">
                  <p className="text-slate-600 font-medium">分析結果が見つかりません</p>
                </div>
              )}
            </div>

            {/* CTA Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                onClick={handleReset}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl font-bold transition-colors"
              >
                もう一度診断する
              </button>
              <Link
                href="/candidates"
                className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all text-center"
              >
                候補者を見る
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
