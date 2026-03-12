'use client';

import React from 'react';
import Link from 'next/link';
import { 
  BarChart2, ChevronRight, ArrowRight, Sparkles, Navigation, 
  FileText, Users, Columns, Info
} from 'lucide-react';

const featureCards = [
  {
    id: 'stance',
    title: "AIスタンス診断",
    description: "AIによる分析と公開情報により、個人的な価値観をニュートラルに分析。",
    icon: BarChart2,
    href: '/diagnosis'
  },
  {
    id: 'dashboard',
    title: "政策比較ダッシュボード",
    description: "5つの軸で各党の政策を可視化し、多角的に比較できます。",
    icon: Columns,
    href: '/policies'
  },
  {
    id: 'candidates',
    title: "候補者情報",
    description: "顔と実績、SNS、活動履歴。候補者を一覧から詳細まで。",
    icon: Users,
    href: '/candidates'
  },
  {
    id: 'raw',
    title: "一次情報（Raw Source）モード",
    description: "国会議事録、政党公約、政治資金報告書。バイアスなき情報へ。",
    icon: FileText,
    href: '/sources'
  },
  {
    id: 'district',
    title: "選挙区自動判定システム",
    description: "GPSで今いる場所の選挙区を特定。投票所情報も即座に。",
    icon: Navigation,
    href: '/district'
  }
];

export default function LandingPage() {
  return (
    <div className="min-h-screen text-slate-900 overflow-x-hidden selection:bg-indigo-100 relative">
      {/* Background Decoration */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-40 right-1/4 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-40 left-1/4 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/50 backdrop-blur-2xl border-b border-slate-200/20">
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Sparkles className="text-white" size={24} />
            </div>
            <h1 className="text-2xl font-black">Vote Navi 2026</h1>
          </div>
          <div className="text-sm text-slate-500">AIネイティブ世代の投票ナビゲーター</div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative pt-24">
        {/* Hero Section */}
        <section className="py-24 px-8">
          <div className="max-w-6xl mx-auto text-center space-y-8">
            <h2 className="text-8xl font-black tracking-tighter leading-none">
              選挙を、データで読む。
            </h2>
            <p className="text-2xl text-slate-500 font-medium max-w-3xl mx-auto">
              2026年の衆議院総選挙。複雑な政治の現在地を、信頼できる情報から判断しよう。
            </p>
            <div className="flex items-center justify-center gap-4 text-indigo-600 font-bold text-lg">
              <span>5つのツール</span>
              <ChevronRight size={24} />
              <span>情報武装</span>
              <ChevronRight size={24} />
              <span>投票へ</span>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-24 px-8 bg-gradient-to-b from-transparent to-slate-50">
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="text-center space-y-4">
              <h3 className="text-5xl font-black">5つの機能</h3>
              <p className="text-slate-500 text-lg">複雑な政治を、シンプルに理解するツール</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featureCards.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Link
                    key={feature.id}
                    href={feature.href}
                    className="group bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl hover:border-indigo-200 transition-all"
                  >
                    <div className="space-y-4">
                      <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                        <Icon className="text-indigo-600" size={28} />
                      </div>
                      <h3 className="text-2xl font-black text-slate-800">{feature.title}</h3>
                      <p className="text-slate-600 font-medium leading-relaxed">
                        {feature.description}
                      </p>
                      <div className="flex items-center gap-2 text-indigo-600 font-bold group-hover:gap-3 transition-all">
                        <span>詳しく見る</span>
                        <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Info Section */}
        <section className="py-24 px-8">
          <div className="max-w-6xl mx-auto bg-indigo-50 rounded-[60px] p-12 border border-indigo-100">
            <div className="flex gap-6">
              <Info className="text-indigo-600 flex-shrink-0 mt-1" size={28} />
              <div className="space-y-4">
                <h3 className="text-2xl font-black text-indigo-900">Vote Navi 2026について</h3>
                <p className="text-indigo-800 text-lg leading-relaxed">
                  「Vote Navi 2026」は、AIネイティブ世代のための選挙情報プラットフォームです。
                  複雑な政治を、データと一次情報から読み解く5つのツールを提供します。
                  個人の価値観を尊重しながら、信頼できる情報ソースから判断することで、
                  民主主義参加の質を高めることを目指しています。
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 px-8 text-center text-slate-500 text-sm font-medium">
          <div className="max-w-6xl mx-auto">
            <p>© 2026 Vote Navi. All rights reserved. | 選挙啓発プロジェクト</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
