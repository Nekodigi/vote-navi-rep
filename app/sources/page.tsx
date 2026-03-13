'use client';

// Force rebuild cache buster v2: 2026-03-13

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { SourcesBackground } from '@/components/DynamicBackgrounds';

export default function SourcesPage() {
  const [selectedType, setSelectedType] = useState<'records' | 'official'>('records');

  const sampleRecords = [
    {
      id: '1',
      date: '2026/03/12',
      speaker: '太郎議員',
      party: '自由民主党',
      content: '我が国の経済成長を加速させるため、さらなる税制改革が必要であると考えます。',
    },
    {
      id: '2',
      date: '2026/03/11',
      speaker: '花子議員',
      party: '立憲民主党',
      content: '気候変動への対応は待ったなしの課題です。再生可能エネルギーへの投資を強化すべきです。',
    },
    {
      id: '3',
      date: '2026/03/10',
      speaker: '次郎議員',
      party: '日本維新の会',
      content: '地域創生と地方分権の推進こそが、日本全体の発展につながります。',
    },
  ];

  return (
    <div className="min-h-screen text-slate-900 selection:bg-orange-100 relative">
      <SourcesBackground />

      <header className="border-b border-slate-200/40 backdrop-blur-2xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold">
            <ChevronLeft size={20} />
            戻る
          </Link>
          <div className="font-black text-xl">一次情報</div>
          <div className="w-20"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-24">
        <div className="space-y-12">
          <div className="space-y-6">
            <h1 className="text-6xl font-black tracking-tighter">一次情報を、<br />読む。</h1>
            <p className="text-slate-400 text-xl font-medium">国会会議録検索システムから取得したリアルタイムの議事録データ。</p>
          </div>

          {/* タブ切り替え */}
          <div className="flex gap-4 border-b border-slate-200">
            <button
              onClick={() => setSelectedType('records')}
              className={`px-6 py-3 font-bold transition-all ${selectedType === 'records' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}
            >
              国会会議録
            </button>
            <button
              onClick={() => setSelectedType('official')}
              className={`px-6 py-3 font-bold transition-all ${selectedType === 'official' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}
            >
              官報
            </button>
          </div>

          {/* コンテンツ表示 */}
          <div className="space-y-4">
            {selectedType === 'records' ? (
              <>
                <div className="text-sm text-slate-500 mb-6">最新の国会会議録から掲載</div>
                {sampleRecords.map((record) => (
                  <div key={record.id} className="bg-white/80 backdrop-blur-3xl rounded-[24px] p-6 shadow-lg border border-white hover:shadow-xl transition-all">
                    <div className="flex items-start justify-between mb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <span className="font-black text-slate-900">{record.speaker}</span>
                          <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold">{record.party}</span>
                        </div>
                        <p className="text-xs text-slate-500">{record.date}</p>
                      </div>
                      <a
                        href="https://kokkai.ndl.go.jp/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-indigo-100 text-indigo-600 rounded-lg text-xs font-bold hover:bg-indigo-200 transition-all"
                      >
                        詳細
                      </a>
                    </div>
                    <p className="text-slate-700 leading-relaxed">{record.content}</p>
                  </div>
                ))}
              </>
            ) : (
              <div className="bg-white/80 backdrop-blur-3xl rounded-[24px] p-8 shadow-lg border border-white text-center">
                <p className="text-slate-600 font-medium mb-4">官報データは国立国会図書館から取得されます</p>
                <a
                  href="https://www.npb.go.jp/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-6 py-3 bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-full font-bold hover:shadow-lg transition-all"
                >
                  官報ホームページへ
                </a>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
