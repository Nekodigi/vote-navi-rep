'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Send, Loader } from 'lucide-react';
import { DiagnosisBackground } from '@/components/DynamicBackgrounds';

const QUICK_QUESTIONS = [
  {
    id: 'q1',
    axis: 'economy',
    label: '経済政策',
    description: '政府は市場に任せるべきか、再分配を強めるべきか？',
    left: '市場重視',
    right: '再分配重視',
  },
  {
    id: 'q2',
    axis: 'government',
    label: '政府の大きさ',
    description: '小さな政府と大きな政府、どちらが理想的？',
    left: '小さな政府',
    right: '大きな政府',
  },
  {
    id: 'q3',
    axis: 'society',
    label: '社会価値',
    description: '伝統を重視するか、多様性を重視するか？',
    left: '伝統重視',
    right: '多様性重視',
  },
  {
    id: 'q4',
    axis: 'national',
    label: '国家観',
    description: 'ナショナル重視か国際協調重視か？',
    left: 'ナショナル重視',
    right: '国際協調重視',
  },
  {
    id: 'q5',
    axis: 'reform',
    label: '改革姿勢',
    description: '安定重視か改革重視か？',
    left: '安定重視',
    right: '改革重視',
  },
];

interface SliderValues {
  [key: string]: number;
}

export default function QuickDiagnosisPage() {
  const [step, setStep] = useState<'sliders' | 'questions' | 'freetext' | 'result'>('sliders');
  const [sliders, setSliders] = useState<SliderValues>({
    q1: 0, q2: 0, q3: 0, q4: 0, q5: 0,
  });
  const [policyAnswers, setPolicyAnswers] = useState<SliderValues>({});
  const [freeText, setFreeText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSliderChange = (id: string, value: number) => {
    setSliders(prev => ({ ...prev, [id]: value }));
  };

  const handleNext = () => {
    if (step === 'sliders') setStep('questions');
    else if (step === 'questions') setStep('freetext');
    else if (step === 'freetext') handleSubmitDiagnosis();
  };

  const handleSubmitDiagnosis = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/diagnosis/quick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'quick',
          sliders,
          policyAnswers,
          freeText,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        sessionStorage.setItem('diagnosisResult', JSON.stringify(data));
        window.location.href = '/diagnosis/result';
      }
    } catch (error) {
      console.error('[v0] Diagnosis error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-purple-50 text-slate-900 relative">
      <DiagnosisBackground />

      <header className="border-b border-slate-200/40 backdrop-blur-xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-4xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/diagnosis" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-bold transition-colors">
            <ChevronLeft size={20} />
            戻る
          </Link>
          <div className="font-black text-lg">クイック診断</div>
          <div className="w-20"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-12 relative z-10">
        <div className="space-y-8">
          {/* Progress */}
          <div className="flex gap-2">
            <div className={`h-1 flex-1 rounded-full ${step === 'sliders' || step === 'questions' || step === 'freetext' ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
            <div className={`h-1 flex-1 rounded-full ${step === 'questions' || step === 'freetext' ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
            <div className={`h-1 flex-1 rounded-full ${step === 'freetext' ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
          </div>

          {/* Step: Sliders */}
          {step === 'sliders' && (
            <div className="space-y-8 animate-in fade-in">
              <div className="space-y-2">
                <h2 className="text-3xl font-black">5つの政治軸で自分の立場を診断</h2>
                <p className="text-slate-600">各スライダーを動かして、あなたの政治的立場を示してください</p>
              </div>

              <div className="space-y-8">
                {QUICK_QUESTIONS.map(q => (
                  <div key={q.id} className="bg-white/80 backdrop-blur border-2 border-slate-200 rounded-2xl p-6 space-y-4">
                    <div>
                      <h3 className="font-black text-lg text-slate-900">{q.label}</h3>
                      <p className="text-sm text-slate-600 mt-1">{q.description}</p>
                    </div>

                    <div className="space-y-3">
                      <input
                        type="range"
                        min="-100"
                        max="100"
                        value={sliders[q.id]}
                        onChange={e => handleSliderChange(q.id, parseInt(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-full appearance-none cursor-pointer accent-blue-600"
                      />
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                        <span>{q.left}</span>
                        <span className="text-blue-600">{sliders[q.id]}</span>
                        <span>{q.right}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleNext}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                次へ進む
              </button>
            </div>
          )}

          {/* Step: Questions */}
          {step === 'questions' && (
            <div className="space-y-8 animate-in fade-in">
              <div className="space-y-2">
                <h2 className="text-3xl font-black">政策について質問します</h2>
                <p className="text-slate-600">あなたの考えに近い選択肢を選んでください</p>
              </div>

              <div className="space-y-6">
                {[
                  { label: '消費税について', options: ['上げるべき', '維持する', '下げるべき', '廃止すべき'] },
                  { label: '防衛費について', options: ['増額すべき', '現状維持', '削減すべき'] },
                  { label: '原発について', options: ['推進すべき', '現状維持', '脱原発すべき'] },
                ].map((q, idx) => (
                  <div key={idx} className="bg-white/80 backdrop-blur border-2 border-slate-200 rounded-2xl p-6 space-y-4">
                    <h3 className="font-black text-lg text-slate-900">{q.label}</h3>
                    <div className="flex flex-wrap gap-3">
                      {q.options.map((opt, i) => (
                        <button
                          key={i}
                          onClick={() => setPolicyAnswers(prev => ({ ...prev, [`q${idx}`]: i }))}
                          className={`px-4 py-2 rounded-full font-bold transition-all ${
                            policyAnswers[`q${idx}`] === i
                              ? 'bg-blue-600 text-white'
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

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('sliders')}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl font-bold transition-colors"
                >
                  戻る
                </button>
                <button
                  onClick={handleNext}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  次へ進む
                </button>
              </div>
            </div>
          )}

          {/* Step: Free Text */}
          {step === 'freetext' && (
            <div className="space-y-8 animate-in fade-in">
              <div className="space-y-2">
                <h2 className="text-3xl font-black">あなたの考えをご入力ください</h2>
                <p className="text-slate-600">政治について思っていることを自由に書いてください（任意）</p>
              </div>

              <textarea
                value={freeText}
                onChange={e => setFreeText(e.target.value)}
                placeholder="例）教育への投資を増やすべきだと思う。子どもたちの未来のため、給付型奨学金の充実が必要です..."
                className="w-full h-32 px-6 py-4 bg-white/80 backdrop-blur border-2 border-slate-200 rounded-2xl font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-200 resize-none"
              />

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
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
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
              <Loader size={40} className="animate-spin mx-auto text-blue-600" />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
