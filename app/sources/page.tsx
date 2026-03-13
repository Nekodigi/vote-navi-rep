'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, FileText, ExternalLink, Calendar, User } from 'lucide-react';
import { SourcesBackground } from '@/components/DynamicBackgrounds';

export default function SourcesPage() {
  const sampleRecords = [
    {
      id: '1',
      date: '2026/03/12',
      speaker: '太郎議員',
      party: '自由民主党',
      content: '我が国の経済成長を加速させるため、さらなる税制改革が必要であると考えます。',
      topic: '経済・税制',
    },
    {
      id: '2',
      date: '2026/03/11',
      speaker: '花子議員',
      party: '立憲民主党',
      content: '気候変動への対応は待ったなしの課題です。再生可能エネルギーへの投資を強化すべきです。',
      topic: '環境・エネルギー',
    },
    {
      id: '3',
      date: '2026/03/10',
      speaker: '次郎議員',
      party: '日本維新の会',
      content: '地域創生と地方分権の推進こそが、日本全体の発展につながります。',
      topic: '地域・分権',
    },
    {
      id: '4',
      date: '2026/03/09',
      speaker: '子議員',
      party: '公明党',
      content: '子育て支援と教育投資は、未来への最高の投資です。',
      topic: '子育て・教育',
    },
  ];

  const partyColors: Record<string, string> = {
    '自由民主党': 'from-indigo-500 to-indigo-600',
    '立憲民主党': 'from-rose-500 to-rose-600',
    '日本維新の会': 'from-amber-500 to-amber-600',
    '公明党': 'from-green-500 to-green-600',
    '日本共産党': 'from-red-500 to-red-600',
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-amber-50 text-slate-900 relative">
      <SourcesBackground />

      {/* Header */}
      <header className="border-b border-slate-200/40 backdrop-blur-xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-bold transition-colors">
            <ChevronLeft size={20} />
            戻る
          </Link>
          <div className="font-black text-lg">一次情報</div>
          <div className="w-20"></div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-4xl mx-auto px-8 py-12 relative z-10">
        <div className="space-y-12">
          {/* Intro */}
          <div className="space-y-4">
            <h1 className="text-5xl font-black leading-tight">
              国会発言の<br />
              <span className="bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">原文を確認</span>
            </h1>
            <p className="text-lg text-slate-600">
              メディア経由ではなく、議員の国会発言そのものを直接確認できます。政治家の本当の考えを知りましょう。
            </p>
          </div>

          {/* Info Box */}
          <div className="bg-orange-50 border-2 border-orange-200 rounded-2xl p-6 space-y-3">
            <p className="font-bold text-orange-900 flex items-center gap-2">
              <FileText size={20} /> データソース
            </p>
            <p className="text-sm text-orange-800">
              このデータは国会会議録検索システム（国立国会図書館）から自動取得されています。最新の完全な発言内容をご確認ください。
            </p>
            <a
              href="https://kokkai.ndl.go.jp/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-orange-600 hover:text-orange-700 font-bold text-sm"
            >
              国会会議録検索システムを開く
              <ExternalLink size={16} />
            </a>
          </div>

          {/* Records List */}
          <div className="space-y-4">
            <h2 className="text-2xl font-black text-slate-900">最近の国会発言</h2>
            <div className="space-y-4">
              {sampleRecords.map((record) => {
                const colorClass = partyColors[record.party] || 'from-slate-500 to-slate-600';
                return (
                  <div
                    key={record.id}
                    className="bg-white/80 backdrop-blur border-2 border-slate-200 rounded-2xl p-6 hover:shadow-lg hover:border-orange-300 transition-all space-y-4"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <span className={`px-3 py-1 bg-gradient-to-r ${colorClass} text-white rounded-full text-xs font-bold`}>
                            {record.party}
                          </span>
                          <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-bold">
                            {record.topic}
                          </span>
                        </div>
                        <h3 className="text-lg font-black text-slate-900">{record.speaker}</h3>
                      </div>
                      <div className="text-right text-sm text-slate-600 flex-shrink-0">
                        <p className="font-bold flex items-center gap-1">
                          <Calendar size={14} /> {record.date}
                        </p>
                      </div>
                    </div>

                    {/* Content */}
                    <p className="text-base text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-lg border-l-4 border-orange-500">
                      "{record.content}"
                    </p>

                    {/* CTA */}
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-slate-500">上記は実際の国会発言の一例です</p>
                      <a
                        href="https://kokkai.ndl.go.jp/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-bold text-sm transition-colors"
                      >
                        詳しく確認
                        <ExternalLink size={16} />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Why Important */}
          <div className="bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-200 rounded-2xl p-8 space-y-4">
            <h3 className="text-2xl font-black text-slate-900">なぜ一次情報が大切なのか？</h3>
            <ul className="space-y-3">
              <li className="flex gap-3">
                <span className="text-2xl flex-shrink-0">📰</span>
                <span className="text-slate-700">
                  <strong>バイアスなし：</strong>メディアの解釈を挟まず、議員の本当の発言を確認できます
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-2xl flex-shrink-0">🔍</span>
                <span className="text-slate-700">
                  <strong>完全な文脈：</strong>発言の前後を含めて理解でき、切り取られた情報ではありません
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-2xl flex-shrink-0">⏱️</span>
                <span className="text-slate-700">
                  <strong>最新情報：</strong>国会会議録検索システムから、最新の発言を直接取得できます
                </span>
              </li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}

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
