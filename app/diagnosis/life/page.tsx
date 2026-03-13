'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Send, Loader } from 'lucide-react';
import { DiagnosisBackground } from '@/components/DynamicBackgrounds';

const LIFE_QUESTIONS = [
  {
    id: 'q1',
    category: '教育',
    question: '子育てや教育の負担は誰が支えるべき？',
    options: ['家庭が主に支えるべき', '地域や民間も手伝うべき', '政府が積極的に支援すべき'],
  },
  {
    id: 'q2',
    category: '社会',
    question: '社会はどのような価値観を大事にすべき？',
    options: ['伝統や家族の絆を重視', 'どちらでもない', '個人の多様性を尊重'],
  },
  {
    id: 'q3',
    category: '経済',
    question: '景気が悪いとき、政府はどうすべき？',
    options: ['市場に任せるべき', 'わからない', '積極的に経済支援をすべき'],
  },
  {
    id: 'q4',
    category: '働き方',
    question: 'より良い生活のために大切なことは？',
    options: ['安定した雇用と給与', 'わからない', '柔軟な働き方と自由'],
  },
  {
    id: 'q5',
    category: '環境',
    question: '環境問題への対応は？',
    options: ['経済との両立が大事', 'どちらでもない', '環境保護を優先すべき'],
  },
];

const LIFE_SLIDERS = [
  { id: 'change', label: '日本はもっと変わるべき？', left: '変わらない', right: '大きく変える' },
  { id: 'global', label: '国際交流は？', left: '控えめに', right: '積極的に' },
];

interface AnswerState {
  [key: string]: number;
}

export default function LifeDiagnosisPage() {
  const [step, setStep] = useState<'questions' | 'sliders' | 'result'>('questions');
  const [answers, setAnswers] = useState<AnswerState>({});
  const [sliders, setSliders] = useState<AnswerState>({
    change: 0,
    global: 0,
  });
  const [loading, setLoading] = useState(false);

  const handleAnswer = (questionId: string, optionIndex: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSliderChange = (id: string, value: number) => {
    setSliders(prev => ({ ...prev, [id]: value }));
  };

  const handleNext = () => {
    if (step === 'questions') setStep('sliders');
    else if (step === 'sliders') handleSubmitDiagnosis();
  };

  const handleSubmitDiagnosis = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/diagnosis/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'life',
          answers,
          sliders,
        }),
      });

      if (response.ok) {
        setStep('result');
      }
    } catch (error) {
      console.error('[v0] Diagnosis error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-purple-50 text-slate-900 relative">
      <DiagnosisBackground />

      <header className="border-b border-slate-200/40 backdrop-blur-xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-4xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/diagnosis" className="flex items-center gap-2 text-purple-600 hover:text-purple-700 font-bold transition-colors">
            <ChevronLeft size={20} />
            戻る
          </Link>
          <div className="font-black text-lg">生活感覚診断</div>
          <div className="w-20"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-12 relative z-10">
        <div className="space-y-8">
          {/* Progress */}
          <div className="flex gap-2">
            <div className={`h-1 flex-1 rounded-full ${step === 'questions' || step === 'sliders' ? 'bg-purple-600' : 'bg-slate-200'}`}></div>
            <div className={`h-1 flex-1 rounded-full ${step === 'sliders' ? 'bg-purple-600' : 'bg-slate-200'}`}></div>
          </div>

          {/* Step: Questions */}
          {step === 'questions' && (
            <div className="space-y-8 animate-in fade-in">
              <div className="space-y-2">
                <h2 className="text-3xl font-black">あなたの日常から価値観を探ります</h2>
                <p className="text-slate-600">政治用語は使いません。直感で答えてください</p>
              </div>

              <div className="space-y-6">
                {LIFE_QUESTIONS.map((q, idx) => (
                  <div key={q.id} className="bg-white/80 backdrop-blur border-2 border-slate-200 rounded-2xl p-6 space-y-4">
                    <div>
                      <span className="inline-block px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-bold mb-2">
                        {q.category}
                      </span>
                      <h3 className="font-black text-lg text-slate-900">{q.question}</h3>
                    </div>

                    <div className="space-y-2">
                      {q.options.map((opt, i) => (
                        <button
                          key={i}
                          onClick={() => handleAnswer(q.id, i)}
                          className={`w-full p-3 rounded-lg font-bold transition-all text-left ${
                            answers[q.id] === i
                              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleNext}
                disabled={Object.keys(answers).length < LIFE_QUESTIONS.length}
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                次へ進む
              </button>
            </div>
          )}

          {/* Step: Sliders */}
          {step === 'sliders' && (
            <div className="space-y-8 animate-in fade-in">
              <div className="space-y-2">
                <h2 className="text-3xl font-black">感覚的な質問です</h2>
                <p className="text-slate-600">スライダーを使って、自分の感覚を表現してください</p>
              </div>

              <div className="space-y-8">
                {LIFE_SLIDERS.map(q => (
                  <div key={q.id} className="bg-white/80 backdrop-blur border-2 border-slate-200 rounded-2xl p-6 space-y-4">
                    <h3 className="font-black text-lg text-slate-900">{q.label}</h3>

                    <div className="space-y-3">
                      <input
                        type="range"
                        min="-100"
                        max="100"
                        value={sliders[q.id]}
                        onChange={e => handleSliderChange(q.id, parseInt(e.target.value))}
                        className="w-full h-2 bg-purple-200 rounded-full appearance-none cursor-pointer accent-purple-600"
                      />
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                        <span>{q.left}</span>
                        <span className="text-purple-600">{sliders[q.id]}</span>
                        <span>{q.right}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('questions')}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl font-bold transition-colors"
                >
                  戻る
                </button>
                <button
                  onClick={handleNext}
                  disabled={loading}
                  className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? <Loader size={20} className="animate-spin" /> : <Send size={20} />}
                  診断結果を見る
                </button>
              </div>
            </div>
          )}

          {/* Step: Result */}
          {step === 'result' && (
            <div className="text-center py-16 space-y-4">
              <p className="text-lg text-slate-600">診断結果を生成中です...</p>
              <Loader size={40} className="animate-spin mx-auto text-purple-600" />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
