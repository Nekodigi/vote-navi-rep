'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BarChart2, Users, FileText, MapIcon, ChevronRight } from 'lucide-react';

export default function Home() {
  const [selectedFeature, setSelectedFeature] = useState(null);

  const features = [
    {
      id: 'diagnosis',
      icon: BarChart2,
      title: 'AIスタンス診断',
      description: '自然な言葉からあなたの政治的価値観を分析'
    },
    {
      id: 'policies',
      icon: BarChart2,
      title: '政策比較ダッシュボード',
      description: '5つの軸で各党の政策を比較'
    },
    {
      id: 'candidates',
      icon: Users,
      title: '次世代候補者名鑑',
      description: 'デジタル時代の候補者情報を一覧表示'
    },
    {
      id: 'sources',
      icon: FileText,
      title: '一次情報モード',
      description: 'メディアを通さない公式情報を確認'
    },
    {
      id: 'district',
      icon: MapIcon,
      title: '選挙区自動判定',
      description: '位置情報から選挙区を自動判定'
    }
  ];

  const featureDetails = {
    diagnosis: {
      title: 'AIスタンス診断',
      description: '既存の「はい/いいえ」で答える診断とは異なり、あなたの自然な言葉をAIが深く読み取ります。日々のニュースへの感想や、理想の社会像を語るだけで、あなたの深層にある政治的価値観を抽出し、相性の良い政党や候補者を提案します。',
      features: ['自然言語処理による深層分析', 'パーソナライズされた政策リコメンド', '匿名性の高いプライベート診断']
    },
    policies: {
      title: '政策比較ダッシュボード',
      description: '各党の複雑な公約を独自の多次元アルゴリズムで解析。経済、教育、安保、環境、個人の自由といった共通の軸で数値を算出し、マトリックス形式で比較します。主観を排し、純粋な「データ」として各党のスタンスを比較できます。',
      features: ['5軸レーダーチャート比較', '政策分野別マッチングランキング', '時系列での公約変化追跡']
    },
    candidates: {
      title: '次世代候補者名鑑',
      description: 'ポスターや選挙公報の枠を超え、候補者のデジタル活動を網羅的に可視化。過去の議会発言、SNSでの発信頻度、主要な支援団体、そしてAIによる活動スタイル分析をワンストップで確認できます。',
      features: ['国会発言データベース連携', 'AIによる政策3行要約', 'SNS公式アカウント集約']
    },
    sources: {
      title: '一次情報モード',
      description: '情報のバイアスを極限まで排除するための、上級者向けモードです。メディアによる要約を一切通さず、官報や政党が発行した原文、国会の生中継アーカイブにのみ焦点を当てます。AIは翻訳と用語解説の補助のみを行い、解釈はあなたに委ねられます。',
      features: ['マニフェスト原文ビューア', '国会中継タイムスタンプ検索', '用語解説ポップアップ']
    },
    district: {
      title: '選挙区自動判定システム',
      description: 'GPSと最新の国土地理院データを組み合わせ、あなたが今立っている場所がどの選挙区に属するかを瞬時に判定します。区割りの変更や、複雑な「飛び地」にも完全対応。判定後は、その選挙区の候補者一覧へダイレクトにアクセス可能です。',
      features: ['リアルタイムGPS測位', '新旧区割りの自動照合', '期日前投票所への最短ルート検索']
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <section className="min-h-screen flex items-center justify-center py-24 px-8">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <p className="text-indigo-600 font-bold text-sm uppercase tracking-widest">Vote Navi 2026</p>
            <h1 className="text-6xl lg:text-7xl font-black leading-tight tracking-tighter">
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
          <div className="flex gap-4 justify-center pt-4">
            <Link href="/diagnosis" className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:scale-105 transition-all shadow-xl shadow-indigo-200">
              今すぐ診断する
            </Link>
            <button onClick={() => setSelectedFeature('diagnosis')} className="px-10 py-4 bg-white border-2 border-slate-200 text-slate-900 rounded-2xl font-bold text-lg hover:border-indigo-600 transition-all">
              詳しく見る
            </button>
          </div>
        </div>
      </section>

      <section className="py-24 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-6xl mx-auto px-8 space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-5xl font-black">Vote Naviの5つの機能</h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              AIと一次情報を組み合わせた、次世代の選挙情報プラットフォーム
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <button
                  key={feature.id}
                  onClick={() => setSelectedFeature(feature.id)}
                  className="bg-white rounded-3xl p-6 border border-slate-200 hover:shadow-lg hover:border-indigo-300 transition-all text-left space-y-4 group"
                >
                  <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center group-hover:bg-indigo-600 transition-all">
                    <Icon className="w-6 h-6 text-indigo-600 group-hover:text-white transition-all" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{feature.title}</h3>
                  <p className="text-sm text-slate-600">{feature.description}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {selectedFeature && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-8 z-50">
          <div className="bg-white rounded-4xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-12 space-y-6">
            <button
              onClick={() => setSelectedFeature(null)}
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-900"
            >
              ✕
            </button>
            
            <div>
              <h2 className="text-3xl font-black mb-4">{featureDetails[selectedFeature]?.title}</h2>
              <p className="text-slate-700 leading-relaxed mb-6">{featureDetails[selectedFeature]?.description}</p>
              
              <div className="space-y-3 mb-8">
                {featureDetails[selectedFeature]?.features.map((feature, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-indigo-600 font-bold text-sm">✓</span>
                    </div>
                    <span className="text-slate-700 font-medium">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-4">
                <Link
                  href={`/${selectedFeature}`}
                  className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-center hover:scale-105 transition-all"
                >
                  この機能を利用する
                </Link>
                <button
                  onClick={() => setSelectedFeature(null)}
                  className="flex-1 py-4 bg-slate-100 text-slate-900 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                >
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
