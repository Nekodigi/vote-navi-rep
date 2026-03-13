'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronLeft, Zap, Heart, Clock, Brain } from 'lucide-react';
import { DiagnosisBackground } from '@/components/DynamicBackgrounds';

export default function DiagnosisSelectionPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-purple-50 text-slate-900 relative">
      <DiagnosisBackground />

      {/* Header */}
      <header className="border-b border-slate-200/40 backdrop-blur-xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-bold transition-colors">
            <ChevronLeft size={20} />
            戻る
          </Link>
          <div className="font-black text-lg">AI診断を選択</div>
          <div className="w-20"></div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-4xl mx-auto px-8 py-16 relative z-10">
        <div className="space-y-12">
          {/* Hero */}
          <div className="space-y-4 text-center">
            <h1 className="text-5xl font-black leading-tight">
              あなたの政治的価値観を<br />
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">わかりやすく診断</span>
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              選挙を控えた今、自分がどの政党と相性が良いのかを知ることが大切です。
            </p>
          </div>

          {/* Two Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Quick Diagnosis */}
            <Link href="/diagnosis/quick">
              <div className="h-full bg-white/80 backdrop-blur border-2 border-slate-200 rounded-3xl p-8 hover:shadow-xl hover:border-blue-400 transition-all cursor-pointer group">
                <div className="space-y-6 h-full flex flex-col">
                  {/* Icon */}
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Zap size={32} className="text-blue-600" />
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <h2 className="text-2xl font-black text-slate-900 mb-2">クイック診断</h2>
                    <p className="text-slate-600 leading-relaxed">
                      政治に詳しい方向け。スライダーと政策質問で素早く診断します。
                    </p>
                  </div>

                  {/* Details */}
                  <div className="flex items-center gap-4 pt-6 border-t border-slate-200">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Clock size={18} />
                      <span className="text-sm font-bold">1～2分</span>
                    </div>
                    <div className="flex-1 text-right">
                      <span className="text-xs font-black text-blue-600 uppercase tracking-widest">始める</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>

            {/* Life-based Diagnosis */}
            <Link href="/diagnosis/simple">
              <div className="h-full bg-white/80 backdrop-blur border-2 border-slate-200 rounded-3xl p-8 hover:shadow-xl hover:border-purple-400 transition-all cursor-pointer group">
                <div className="space-y-6 h-full flex flex-col">
                  {/* Icon */}
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Heart size={32} className="text-purple-600" />
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <h2 className="text-2xl font-black text-slate-900 mb-2">生活感覚診断</h2>
                    <p className="text-slate-600 leading-relaxed">
                      政治初心者向け。日常生活からあなたの価値観を発見します。
                    </p>
                  </div>

                  {/* Details */}
                  <div className="flex items-center gap-4 pt-6 border-t border-slate-200">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Clock size={18} />
                      <span className="text-sm font-bold">2～3分</span>
                    </div>
                    <div className="flex-1 text-right">
                      <span className="text-xs font-black text-purple-600 uppercase tracking-widest">始める</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </div>

          {/* Info */}
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200 rounded-2xl p-8 space-y-4">
            <p className="font-bold text-slate-900 flex items-center gap-2">
              <Brain size={20} /> 2つの診断の違い
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900">クイック診断</h4>
                <ul className="text-sm text-slate-700 space-y-1">
                  <li>✓ 政治軸スライダー</li>
                  <li>✓ 政策を直接質問</li>
                  <li>✓ 自由記述で価値観入力</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900">生活感覚診断</h4>
                <ul className="text-sm text-slate-700 space-y-1">
                  <li>✓ 日常生活の質問</li>
                  <li>✓ 感覚的なスライダー</li>
                  <li>✓ AI が価値観に変換</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
