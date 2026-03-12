'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BarChart2, Users, Columns, FileText, MapIcon, Bell, ChevronRight, X, CheckCircle2 } from 'lucide-react';

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 pointer-events-none">
    <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl"></div>
    <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-rose-100/20 rounded-full blur-3xl"></div>
    <div className="absolute -right-32 top-1/3 w-64 h-64 bg-violet-100/10 rounded-full blur-3xl"></div>
  </div>
);

interface Feature {
  id: string;
  icon: React.ReactNode;
  title: string;
  shortDesc: string;
  fullDescription: string;
  features: string[];
  link: string;
}

const features: Feature[] = [
  {
    id: 'stance',
    icon: <BarChart2 className="w-8 h-8" />,
    title: 'AIスタンス診断',
    shortDesc: '自然な言葉であなたの政治的価値観を診断し、相性の良い政党を提案。',
    fullDescription: '既存の「はい/いいえ」で答える診断とは異なり、あなたの自然な言葉をAIが深く読み取ります。日々のニュースへの感想や、理想の社会像を語るだけで、あなたの深層にある政治的価値観を抽出し、相性の良い政党や候補者を提案します。',
    features: ['自然言語処理による深層分析', 'パーソナライズされた政策リコメンド', '匿名性の高いプライベート診断'],
    link: '/diagnosis'
  },
  {
    id: 'dashboard',
    icon: <Columns className="w-8 h-8" />,
    title: '政策比較ダッシュボード',
    shortDesc: '5軸で各党の政策を比較。データで判断する選挙。',
    fullDescription: '各党の複雑な公約を独自の多次元アルゴリズムで解析。経済、教育、安保、環境、個人の自由といった共通の軸で数値を算出し、マトリックス形式で比較します。主観を排し、純粋な「データ」として各党のスタンスを比較できます。',
    features: ['5軸レーダーチャート比較', '政策分野別マッチングランキング', '時系列での公約変化追跡'],
    link: '/policies'
  },
  {
    id: 'candidates',
    icon: <Users className="w-8 h-8" />,
    title: '次世代候補者名鑑',
    shortDesc: '顔と実績、SNS、活動履歴。候補者を一覧から詳細まで。',
    fullDescription: 'ポスターや選挙公報の枠を超え、候補者のデジタル活動を網羅的に可視化。過去の議会発言、SNSでの発信頻度、主要な支援団体、そしてAIによる活動スタイル分析をワンストップで確認できます。',
    features: ['国会発言データベース連携', 'AIによる政策3行要約', 'SNS公式アカウント集約'],
    link: '/candidates'
  },
  {
    id: 'raw',
    icon: <FileText className="w-8 h-8" />,
    title: '一次情報（Raw Source）モード',
    shortDesc: '公開情報の原文で判断。メディア解釈を排除。',
    fullDescription: '情報のバイアスを極限まで排除するための、上級者向けモードです。メディアによる要約を一切通さず、官報や政党が発行した原文、国会の生中継アーカイブにのみ焦点を当てます。AIは翻訳と用語解説の補助のみを行い、解釈はあなたに委ねられます。',
    features: ['マニフェスト原文ビューア', '国会中継タイムスタンプ検索', '用語解説ポップアップ'],
    link: '/sources'
  },
  {
    id: 'district',
    icon: <MapIcon className="w-8 h-8" />,
    title: '選挙区自動判定システム',
    shortDesc: 'GPSで瞬時に選挙区を特定。投票所もすぐわかる。',
    fullDescription: 'GPSと最新の国土地理院データを組み合わせ、あなたが今立っている場所がどの選挙区に属するかを瞬時に判定します。区割りの変更や、複雑な「飛び地」にも完全対応。判定後は、その選挙区の候補者一覧へダイレクトにアクセス可能です。',
    features: ['リアルタイムGPS測位', '新旧区割りの自動照合', '期日前投票所への最短ルート検索'],
    link: '/district'
  }
];

export default function Home() {
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);

  const feature = selectedFeature ? features.find(f => f.id === selectedFeature) : null;

  return (
    <div className="min-h-screen text-slate-900 overflow-x-hidden selection:bg-indigo-100">
      <BackgroundDecorative />

      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-80px)] flex items-center pt-24 pb-12">
        <div className="max-w-6xl mx-auto w-full px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <p className="text-indigo-600 font-black text-sm uppercase tracking-widest">Vote Navi 2026</p>
              <h1 className="text-7xl lg:text-8xl font-black leading-tight tracking-tighter text-balance">
                あなたの投票を、
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-rose-600">
                  自分たちの手で
                </span>
              </h1>
            </div>
            <p className="text-xl text-slate-600 leading-relaxed max-w-lg">
              AIと一次情報で、政治をデータで判断。メディアに頼らず、自分自身で選挙を選ぶ。
            </p>
            <div className="flex gap-4 pt-4">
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
          <div className="hidden lg:block">
            <img src="/hero-ai.jpg" alt="AI election analysis" className="w-full rounded-3xl shadow-2xl" />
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

          {/* Feature 1 - Diagnosis */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                  <BarChart2 className="w-6 h-6" />
                </div>
                <h3 className="text-3xl font-black">AIスタンス診断</h3>
              </div>
              <p className="text-lg text-slate-600 leading-relaxed">
                自然な言葉であなたの政治的価値観を分析。メディアの解釈を通さず、あなた自身の深層にある価値観から、相性の良い政党を提案します。
              </p>
              <div className="space-y-3">
                {features[0].features.map((f, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                    </div>
                    <span className="text-slate-700 font-medium">{f}</span>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => setSelectedFeature('stance')}
                className="inline-flex items-center gap-2 text-indigo-600 font-bold text-lg hover:gap-4 transition-all group"
              >
                詳しく見る <ChevronRight className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-2xl">
              <img src="/feature-diagnosis.jpg" alt="AI診断機能" className="w-full h-80 object-cover" />
            </div>
          </div>

          {/* Feature 2 - Policies */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center lg:order-last">
            <div className="rounded-3xl overflow-hidden shadow-2xl order-first lg:order-last">
              <div className="bg-gradient-to-br from-indigo-50 to-violet-50 h-80 flex items-center justify-center">
                <div className="text-center">
                  <Columns className="w-20 h-20 text-indigo-600 mx-auto mb-4 opacity-50" />
                  <p className="text-slate-600 font-semibold">政策比較イメージ</p>
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                  <Columns className="w-6 h-6" />
                </div>
                <h3 className="text-3xl font-black">政策比較ダッシュボード</h3>
              </div>
              <p className="text-lg text-slate-600 leading-relaxed">
                5つの軸（経済、教育、安保、環境、自由）で各政党の政策を数値化。データで判断する選挙を実現します。
              </p>
              <div className="space-y-3">
                {features[1].features.map((f, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                    </div>
                    <span className="text-slate-700 font-medium">{f}</span>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => setSelectedFeature('dashboard')}
                className="inline-flex items-center gap-2 text-indigo-600 font-bold text-lg hover:gap-4 transition-all group"
              >
                詳しく見る <ChevronRight className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Feature 3 - Candidates */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-3xl font-black">次世代候補者名鑑</h3>
              </div>
              <p className="text-lg text-slate-600 leading-relaxed">
                ポスターや選挙公報の枠を超えた、候補者のデジタル活動を網羅的に可視化。国会発言、SNS発信、支援団体まで一つの画面に。
              </p>
              <div className="space-y-3">
                {features[2].features.map((f, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                    </div>
                    <span className="text-slate-700 font-medium">{f}</span>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => setSelectedFeature('candidates')}
                className="inline-flex items-center gap-2 text-indigo-600 font-bold text-lg hover:gap-4 transition-all group"
              >
                詳しく見る <ChevronRight className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-2xl">
              <div className="bg-gradient-to-br from-rose-50 to-indigo-50 h-80 flex items-center justify-center">
                <div className="text-center">
                  <Users className="w-20 h-20 text-rose-600 mx-auto mb-4 opacity-50" />
                  <p className="text-slate-600 font-semibold">候補者情報イメージ</p>
                </div>
              </div>
            </div>
          </div>

          {/* Feature 4 - Primary Source */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center lg:order-last">
            <div className="rounded-3xl overflow-hidden shadow-2xl order-first lg:order-last">
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 h-80 flex items-center justify-center">
                <div className="text-center">
                  <FileText className="w-20 h-20 text-amber-600 mx-auto mb-4 opacity-50" />
                  <p className="text-slate-600 font-semibold">一次情報イメージ</p>
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="text-3xl font-black">一次情報モード</h3>
              </div>
              <p className="text-lg text-slate-600 leading-relaxed">
                メディアの要約を一切通さず、官報や政党が発行した原文、国会の生中継アーカイブにのみ焦点を当てたモード。
              </p>
              <div className="space-y-3">
                {features[3].features.map((f, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                    </div>
                    <span className="text-slate-700 font-medium">{f}</span>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => setSelectedFeature('raw')}
                className="inline-flex items-center gap-2 text-indigo-600 font-bold text-lg hover:gap-4 transition-all group"
              >
                詳しく見る <ChevronRight className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Feature 5 - District */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                  <MapIcon className="w-6 h-6" />
                </div>
                <h3 className="text-3xl font-black">選挙区自動判定システム</h3>
              </div>
              <p className="text-lg text-slate-600 leading-relaxed">
                GPSと国土地理院データを組み合わせ、あなたの位置を瞬時に判定。複雑な区割りや飛び地にも完全対応。
              </p>
              <div className="space-y-3">
                {features[4].features.map((f, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                    </div>
                    <span className="text-slate-700 font-medium">{f}</span>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => setSelectedFeature('district')}
                className="inline-flex items-center gap-2 text-indigo-600 font-bold text-lg hover:gap-4 transition-all group"
              >
                詳しく見る <ChevronRight className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-2xl">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 h-80 flex items-center justify-center">
                <div className="text-center">
                  <MapIcon className="w-20 h-20 text-green-600 mx-auto mb-4 opacity-50" />
                  <p className="text-slate-600 font-semibold">選挙区判定イメージ</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modal */}
      {feature && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-8"
          onClick={() => setSelectedFeature(null)}
        >
          <div
            className="bg-white rounded-4xl p-12 max-w-2xl w-full shadow-2xl animate-in fade-in-50 zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                {feature.icon}
              </div>
              <h2 className="text-3xl font-black">{feature.title}</h2>
            </div>

            <p className="text-lg text-slate-600 leading-relaxed mb-8">{feature.fullDescription}</p>

            <div className="mb-8">
              <h3 className="text-sm font-black text-slate-400 mb-4 uppercase tracking-widest">主な特徴</h3>
              <div className="space-y-3">
                {feature.features.map((f, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <ChevronRight className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-700 font-medium">{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <Link
                href={feature.link}
                className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-center hover:scale-[1.02] transition-all"
              >
                この機能を利用する
              </Link>
              <button
                onClick={() => setSelectedFeature(null)}
                className="px-8 py-4 bg-slate-100 text-slate-700 rounded-2xl font-black hover:bg-slate-200 transition-all"
              >
                閉じる
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="relative">
        {/* Header */}
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/70 border-b border-slate-200/50">
          <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center text-white font-black">
                V
              </div>
              <span className="font-black text-xl">Vote Navi 2026</span>
            </div>
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <Bell size={24} className="text-slate-400" />
            </button>
          </div>
        </header>

        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-8 py-24">
          <div className="space-y-6 mb-16">
            <h1 className="text-7xl md:text-8xl font-black tracking-tighter leading-none text-slate-900">
              投票を、<br />
              <span className="bg-gradient-to-r from-indigo-600 to-rose-600 bg-clip-text text-transparent">
                アップデートする。
              </span>
            </h1>
            <p className="text-2xl text-slate-500 font-medium max-w-2xl leading-relaxed">
              公報や報道番組をスクロールする時代は終わり。
              <br />
              AIと一次情報で、自分たちの手で、政治を選ぶ。
            </p>
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat) => (
              <button
                key={feat.id}
                onClick={() => setSelectedFeature(feat.id)}
                className="group bg-white/60 backdrop-blur-3xl rounded-3xl p-8 border border-white/50 hover:border-indigo-200 hover:shadow-2xl transition-all text-left"
              >
                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-4 group-hover:scale-110 transition-transform">
                  {feat.icon}
                </div>
                <h3 className="text-2xl font-black mb-3 group-hover:text-indigo-600 transition-colors">
                  {feat.title}
                </h3>
                <p className="text-slate-600 font-medium leading-relaxed mb-6">
                  {feat.shortDesc}
                </p>
                <div className="flex items-center gap-2 text-indigo-600 font-bold group-hover:gap-3 transition-all">
                  詳しく見る
                  <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="max-w-6xl mx-auto px-8 py-24">
          <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white rounded-[40px] p-16">
            <h2 className="text-5xl font-black mb-6 max-w-2xl">
              民主主義を、<br />
              アップグレード。
            </h2>
            <p className="text-lg opacity-90 mb-12 max-w-xl leading-relaxed">
              2026年、日本の選挙は変わります。
              <br />
              Vote Naviは、あなたの投票をより正確に、より自由に、より力強くします。
            </p>
            <Link
              href="/diagnosis"
              className="inline-block px-12 py-6 bg-white text-indigo-600 rounded-2xl font-black text-xl hover:scale-105 transition-all shadow-xl"
            >
              今すぐ診断を試す
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-200/50 bg-slate-50/50">
          <div className="max-w-6xl mx-auto px-8 py-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
              <div>
                <h3 className="font-black mb-4">Vote Navi</h3>
                <p className="text-sm text-slate-500">AIと一次情報で、自分たちの手で、政治を選ぶ。</p>
              </div>
              <div>
                <h4 className="font-black text-sm mb-4">機能</h4>
                <ul className="space-y-2 text-sm text-slate-600">
                  {features.map((f) => (
                    <li key={f.id}>
                      <button onClick={() => setSelectedFeature(f.id)} className="hover:text-indigo-600 transition-colors">
                        {f.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-black text-sm mb-4">情報</h4>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li><a href="#" className="hover:text-indigo-600">利用規約</a></li>
                  <li><a href="#" className="hover:text-indigo-600">プライバシーポリシー</a></li>
                  <li><a href="#" className="hover:text-indigo-600">お問い合わせ</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-black text-sm mb-4">フォロー</h4>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li><a href="#" className="hover:text-indigo-600">Twitter</a></li>
                  <li><a href="#" className="hover:text-indigo-600">Facebook</a></li>
                  <li><a href="#" className="hover:text-indigo-600">Instagram</a></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-slate-200 pt-8 text-center text-sm text-slate-500">
              <p>&copy; 2026 Vote Navi. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
