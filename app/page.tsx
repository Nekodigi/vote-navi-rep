'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BarChart2, Bell, ChevronRight, ArrowRight, Sparkles, Users, Columns, FileText, MapIcon, CheckCircle2 } from 'lucide-react';

const getFeatureLink = (featureId) => {
  const linkMap = {
    'stance': '/diagnosis',
    'dashboard': '/policies',
    'candidates': '/candidates',
    'raw': '/sources',
    'district': '/district'
  };
  return linkMap[featureId] || '/';
};

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl" />
  </div>
);

export default function Home() {
  const [selectedFeature, setSelectedFeature] = useState(null);

  const features = [
    {
      id: 'stance',
      icon: <BarChart2 className="w-8 h-8" />,
      title: 'AIスタンス診断',
      description: '自然な言葉であなたの政治的価値観を分析。相性の良い政党を提案します。',
      features: ['自然言語処理による深層分析', 'パーソナライズされた政策リコメンド', '匿名性の高いプライベート診断']
    },
    {
      id: 'dashboard',
      icon: <Columns className="w-8 h-8" />,
      title: '政策比較ダッシュボード',
      description: '5つの軸で各党の政策を比較。データで判断する選挙を実現します。',
      features: ['5軸レーダーチャート比較', '政策分野別マッチングランキング', '最新マニフェスト自動更新']
    },
    {
      id: 'candidates',
      icon: <Users className="w-8 h-8" />,
      title: '次世代候補者名鑑',
      description: 'ポスターの枠を超えた、候補者のデジタル活動を網羅的に可視化。',
      features: ['国会発言データベース連携', 'AIによる政策3行要約', 'SNS公式アカウント集約']
    },
    {
      id: 'raw',
      icon: <FileText className="w-8 h-8" />,
      title: '一次情報モード',
      description: 'メディアの要約を通さず、官報や政党原文のみを表示。',
      features: ['マニフェスト原文ビューア', '国会中継タイムスタンプ検索', '用語解説ポップアップ']
    },
    {
      id: 'district',
      icon: <MapIcon className="w-8 h-8" />,
      title: '選挙区自動判定',
      description: 'GPSで位置を判定。あなたの選挙区と投票所を瞬時に表示。',
      features: ['リアルタイムGPS測位', '新旧区割りの自動照合', '期日前投票所への最短ルート検索']
    }
  ];

  const feature = selectedFeature ? features.find(f => f.id === selectedFeature) : null;

  return (
    <div className="min-h-screen text-slate-900 overflow-x-hidden selection:bg-indigo-100">
      <BackgroundDecorative />

      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-80px)] flex items-center justify-center pt-24 pb-12">
        <div className="max-w-4xl mx-auto w-full px-8 text-center space-y-8">
          <div className="space-y-6">
            <p className="text-indigo-600 font-black text-sm uppercase tracking-widest">Vote Navi 2026</p>
            <h1 className="text-6xl lg:text-7xl font-black leading-tight tracking-tighter text-balance">
              Voting With Data,
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-rose-600">
                Not Bias
              </span>
            </h1>
          </div>
          <p className="text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto">
            AIと一次情報で、政治をデータで判断。メディアに頼らず、自分自身で投票を選ぶ。
          </p>
          <div className="flex gap-4 pt-4 justify-center">
            <Link
              href="/diagnosis"
              className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:scale-105 transition-all shadow-xl shadow-indigo-200"
            >
              今すぐ診断する
            </Link>
            <button 
              onClick={() => setSelectedFeature('stance')}
              className="px-10 py-4 bg-white border-2 border-slate-200 text-slate-900 rounded-2xl font-bold text-lg hover:border-indigo-600 hover:text-indigo-600 transition-all"
            >
              詳しく見る
            </button>
          </div>
        </div>
      </section>

      {/* Features Showcase Section */}
      <section className="py-24 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-6xl mx-auto px-8 space-y-24">
          <div className="text-center space-y-4">
            <h2 className="text-6xl font-black text-balance">Vote Naviの5つの機能</h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              AIと一次情報を組み合わせた、次世代の選挙情報プラットフォーム
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.id} className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all cursor-pointer group" onClick={() => setSelectedFeature(f.id)}>
                <div className="w-12 h-12 bg-indigo-600 text-white rounded-xl flex items-center justify-center mb-4">{f.icon}</div>
                <h3 className="text-2xl font-black mb-3">{f.title}</h3>
                <p className="text-slate-600 mb-6">{f.description}</p>
                <button className="inline-flex items-center gap-2 text-indigo-600 font-bold group-hover:gap-4 transition-all">
                  詳しく見る <ChevronRight size={20} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Detail Modal */}
      {selectedFeature && feature && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white/95 backdrop-blur-3xl rounded-[60px] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-white">
            <div className="sticky top-0 bg-white/80 backdrop-blur-3xl border-b border-slate-100 px-8 py-6 flex items-center justify-between rounded-t-[60px]">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-600 text-white rounded-xl flex items-center justify-center">{feature.icon}</div>
                <div>
                  <h3 className="text-2xl font-black">{feature.title}</h3>
                </div>
              </div>
              <button onClick={() => setSelectedFeature(null)} className="text-slate-500 hover:text-slate-700 text-2xl">×</button>
            </div>
            <div className="p-8 space-y-8">
              <p className="text-lg text-slate-700 leading-relaxed">{feature.description}</p>
              <div className="space-y-3">
                <h4 className="font-black text-sm uppercase tracking-widest text-slate-600">特徴</h4>
                {feature.features.map((f, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-indigo-600 mt-1 flex-shrink-0" />
                    <span className="text-slate-700">{f}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-4 pt-4">
                <Link 
                  href={getFeatureLink(feature.id)} 
                  className="flex-1 px-6 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-center hover:scale-105 transition-all"
                  onClick={(e) => {
                    // Ensure link navigation happens properly
                    e.currentTarget.focus();
                  }}
                >
                  この機能を利用する
                </Link>
                <button onClick={() => setSelectedFeature(null)} className="flex-1 px-6 py-4 bg-slate-100 text-slate-900 rounded-2xl font-bold hover:bg-slate-200 transition-all">
                  閉じる
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
