'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Loader } from 'lucide-react';
import { DiagnosisBackground } from '@/components/DynamicBackgrounds';

type Step = 'questions' | 'sliders' | 'loading';

const LIFESTYLE_QUESTIONS = [
  {
    id: 'q1',
    question: 'あなたが最も大切だと思うのは？',
    options: [
      { text: '個人の自由と権利', value: 0.8 },
      { text: 'みんなのための安定', value: -0.6 },
      { text: 'どちらも大切', value: 0 },
    ],
  },
  {
    id: 'q2',
    question: 'これからの日本社会で重要なことは？',
    options: [
      { text: '伝統や文化を守る', value: -0.7 },
      { text: '新しいことにチャレンジ', value: 0.7 },
      { text: 'バランスが大事', value: 0 },
    ],
  },
  {
    id: 'q3',
    question: 'お金の使い道で大事なのは？',
    options: [
      { text: '使う側の自由に任せる', value: 0.6 },
      { text: 'みんなの福祉に使う', value: -0.6 },
      { text: 'どちらも必要', value: 0 },
    ],
  },
  {
    id: 'q4',
    question: '日本と世界のつながりについて',
    options: [
      { text: '日本が主導すべき', value: -0.5 },
      { text: '世界と協調すべき', value: 0.6 },
      { text: 'そのときどきで判断', value: 0 },
    ],
  },
  {
    id: 'q5',
    question: '気になるニュースをよく見ていますか？',
    options: [
      { text: 'よく見ている', value: 0.3 },
      { text: 'たまに見る', value: 0 },
      { text: 'あまり見ない', value: -0.3 },
    ],
  },
];

export default function LifestyleDiagnosisPage() {
  const [step, setStep] = useState<Step>('questions');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [sliderValues, setSliderValues] = useState({
    economic: 0,
    social: 0,
    change: 0,
  });
  const [loading, setLoading] = useState(false);

  const handleAnswer = (value: number) => {
    const newAnswers = [...answers, value];
    setAnswers(newAnswers);

    if (currentQuestion < LIFESTYLE_QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setStep('sliders');
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/diagnosis/simple', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'simple',
          answers,
          sliderValues,
        }),
      });

      const data = await response.json();
      if (data.success) {
        sessionStorage.setItem('diagnosisResult', JSON.stringify(data));
        window.location.href = '/diagnosis/result';
      }
    } catch (error) {
      console.error('[v0] Diagnosis error:', error);
      setLoading(false);
    }
  };

  const progress = ((currentQuestion + 1) / LIFESTYLE_QUESTIONS.length) * 50 + (step === 'sliders' ? 50 : 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-pink-50 text-slate-900 relative">
      <DiagnosisBackground />

      {/* Header */}
      <header className="border-b border-slate-200/40 backdrop-blur-xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-2xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link
            href="/diagnosis"
            className="flex items-center gap-2 text-rose-600 hover:text-rose-700 font-bold transition-colors"
          >
            <ChevronLeft size={20} />
          </Link>
          <div className="font-black text-sm">生活感覚診断</div>
          <div className="text-xs font-bold text-slate-500">{Math.round(progress)}%</div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="fixed top-20 left-0 right-0 h-1 bg-slate-200 z-30">
        <div
          className="h-full bg-gradient-to-r from-rose-600 to-pink-600 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Main */}
      <main className="max-w-2xl mx-auto px-8 py-16 relative z-10">
        <div className="space-y-8">
          {/* Questions Step */}
          {step === 'questions' && (
            <div className="animate-in fade-in space-y-12">
              <div className="space-y-4">
                <div className="text-sm font-bold text-rose-600 uppercase tracking-widest">
                  質問 {currentQuestion + 1}/{LIFESTYLE_QUESTIONS.length}
                </div>
                <h1 className="text-3xl font-black leading-tight">
                  {LIFESTYLE_QUESTIONS[currentQuestion].question}
                </h1>
              </div>

              <div className="space-y-4">
                {LIFESTYLE_QUESTIONS[currentQuestion].options.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(option.value)}
                    className="w-full p-6 bg-white border-2 border-slate-200 rounded-2xl hover:border-rose-500 hover:shadow-lg transition-all text-left space-y-2 group"
                  >
                    <p className="font-bold text-lg text-slate-900 group-hover:text-rose-600 transition-colors">
                      {option.text}
                    </p>
                    <div className="h-1 bg-slate-200 rounded-full group-hover:bg-rose-200 transition-colors"></div>
                  </button>
                ))}
              </div>

              {/* Progress Visual */}
              <div className="flex gap-1">
                {LIFESTYLE_QUESTIONS.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1 flex-1 rounded-full transition-all ${
                      idx < currentQuestion ? 'bg-rose-600' : idx === currentQuestion ? 'bg-rose-400' : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Sliders Step */}
          {step === 'sliders' && (
            <div className="animate-in fade-in space-y-12">
              <div className="space-y-2">
                <h1 className="text-4xl font-black">3つの軸で感覚を調整</h1>
                <p className="text-slate-600">最後に、3つの軸について直感的に調整してください</p>
              </div>

              <div className="space-y-10">
                {[
                  {
                    key: 'economic',
                    label: '経済的な考え方',
                    left: '配分を重視',
                    right: '自由を重視',
                  },
                  {
                    key: 'social',
                    label: '社会的な価値観',
                    left: '伝統を重視',
                    right: '多様性を重視',
                  },
                  {
                    key: 'change',
                    label: '変化への態度',
                    left: '安定を重視',
                    right: '改革を重視',
                  },
                ].map(slider => (
                  <div key={slider.key} className="bg-white border-2 border-slate-200 rounded-2xl p-6 space-y-4">
                    <div className="space-y-1">
                      <h3 className="text-lg font-black text-slate-900">{slider.label}</h3>
                      <p className="text-sm text-slate-600">直感で選んでください</p>
                    </div>

                    <div className="space-y-3">
                      <input
                        type="range"
                        min="-100"
                        max="100"
                        value={sliderValues[slider.key as keyof typeof sliderValues] * 100}
                        onChange={e =>
                          setSliderValues(prev => ({
                            ...prev,
                            [slider.key]: parseFloat(e.target.value) / 100,
                          }))
                        }
                        className="w-full h-2 bg-slate-200 rounded-full appearance-none cursor-pointer accent-rose-600"
                      />

                      <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                        <span>{slider.left}</span>
                        <span className="bg-rose-100 text-rose-700 px-3 py-1 rounded-full">
                          {Math.round(sliderValues[slider.key as keyof typeof sliderValues] * 100)}
                        </span>
                        <span>{slider.right}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-xl font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <Loader size={20} className="animate-spin" /> : <ChevronRight size={20} />}
                {loading ? '診断中...' : '結果を見る'}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
