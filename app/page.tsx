'use client';

import React from 'react';
import Link from 'next/link';
import { BarChart2, Columns, Users, FileText, MapIcon, ChevronRight } from 'lucide-react';

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 pointer-events-none">
    <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl"></div>
    <div className="absolute bottom-0 right-1/3 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl"></div>
    <div className="absolute top-1/2 right-0 w-96 h-96 bg-rose-100/10 rounded-full blur-3xl"></div>
  </div>
);

export default function VoteNavi() {
  return (
    <div className="min-h-screen text-slate-900 overflow-x-hidden selection:bg-indigo-100 relative">
      <BackgroundDecorative />
      
      <header className="border-b border-slate-200/40 backdrop-blur-2xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-6xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-lg">
                V
              </div>
              <div className="font-black text-xl">Vote Navi 2026</div>
            </div>
            <div className="text-sm text-slate-500 font-bold">AI ネイティブ世代向け選挙情報プラットフォーム</div>
          </div>
        </div>
      </header>

      <main className="relative">
        <section className="py-32 px-8">
          <div className="max-w-6xl mx-auto text-center space-y-8">
            <h1 className="text-7xl lg:text-8xl font-black tracking-tighter leading-tight">
              選挙を、<br />
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                自分たちのために。
              </span>
            </h1>
            <p className="text-xl lg:text-2xl text-slate-500 font-medium max-w-3xl mx-auto leading-relaxed">
              AIと公開情報で、政党・候補者を徹底比較。あなたの投票先が見つかる。
            </p>
          </div>
        </section>

        <section className="py-24 px-8">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Link
                href="/diagnosis"
                className="group bg-white/60 backdrop-blur-3xl rounded-[40px] p-12 shadow-lg border border-white/80 hover:shadow-2xl hover:border-indigo-200 transition-all"
              >
                <div className="flex items-start justify-between mb-8">
                  <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                    <BarChart2 size={32} />
                  </div>
                  <ChevronRight className="text-slate-300 group-hover:text-indigo-600 transition-colors" />
                </div>
                <h3 className="text-3xl font-black mb-3">スタンス診断</h3>
                <p className="text-slate-600 font-medium leading-relaxed">
                  あなたの政治的価値観を分析。相性の良い政党が見つかります。
                </p>
              </Link>

              <Link
                href="/policies"
                className="group bg-white/60 backdrop-blur-3xl rounded-[40px] p-12 shadow-lg border border-white/80 hover:shadow-2xl hover:border-indigo-200 transition-all"
              >
                <div className="flex items-start justify-between mb-8">
                  <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                    <Columns size={32} />
                  </div>
                  <ChevronRight className="text-slate-300 group-hover:text-indigo-600 transition-colors" />
                </div>
                <h3 className="text-3xl font-black mb-3">政策比較</h3>
                <p className="text-slate-600 font-medium leading-relaxed">
                  経済、教育、安保、環境。各政党の立場を比較。
                </p>
              </Link>

              <Link
                href="/candidates"
                className="group bg-white/60 backdrop-blur-3xl rounded-[40px] p-12 shadow-lg border border-white/80 hover:shadow-2xl hover:border-indigo-200 transition-all"
              >
                <div className="flex items-start justify-between mb-8">
                  <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center text-green-600 group-hover:scale-110 transition-transform">
                    <Users size={32} />
                  </div>
                  <ChevronRight className="text-slate-300 group-hover:text-indigo-600 transition-colors" />
                </div>
                <h3 className="text-3xl font-black mb-3">候補者情報</h3>
                <p className="text-slate-600 font-medium leading-relaxed">
                  顔と実績、SNS、活動履歴。候補者を一覧から詳細まで。
                </p>
              </Link>

              <Link
                href="/sources"
                className="group bg-white/60 backdrop-blur-3xl rounded-[40px] p-12 shadow-lg border border-white/80 hover:shadow-2xl hover:border-indigo-200 transition-all"
              >
                <div className="flex items-start justify-between mb-8">
                  <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform">
                    <FileText size={32} />
                  </div>
                  <ChevronRight className="text-slate-300 group-hover:text-indigo-600 transition-colors" />
                </div>
                <h3 className="text-3xl font-black mb-3">一次情報</h3>
                <p className="text-slate-600 font-medium leading-relaxed">
                  国会議事録、党公約、政治資金報告書。公開情報で判断。
                </p>
              </Link>

              <Link
                href="/district"
                className="group bg-white/60 backdrop-blur-3xl rounded-[40px] p-12 shadow-lg border border-white/80 hover:shadow-2xl hover:border-indigo-200 transition-all"
              >
                <div className="flex items-start justify-between mb-8">
                  <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform">
                    <MapIcon size={32} />
                  </div>
                  <ChevronRight className="text-slate-300 group-hover:text-indigo-600 transition-colors" />
                </div>
                <h3 className="text-3xl font-black mb-3">選挙区判定</h3>
                <p className="text-slate-600 font-medium leading-relaxed">
                  位置情報から選挙区と投票所を検索。投票場所までナビ。
                </p>
              </Link>
            </div>
          </div>
        </section>

        <section className="py-24 px-8 bg-gradient-to-br from-indigo-50 to-violet-50 rounded-[60px] mx-8 mb-12">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h2 className="text-4xl font-black">Vote Navi 2026 について</h2>
            <div className="grid md:grid-cols-3 gap-8 mt-12">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-black mx-auto">1</div>
                <h3 className="text-xl font-black">ニュートラル</h3>
                <p className="text-slate-600 leading-relaxed">特定の党派に偏らない公開情報のみを使用。</p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-black mx-auto">2</div>
                <h3 className="text-xl font-black">わかりやすく</h3>
                <p className="text-slate-600 leading-relaxed">複雑な政治をビジュアルと会話で理解。</p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-black mx-auto">3</div>
                <h3 className="text-xl font-black">あなたのために</h3>
                <p className="text-slate-600 leading-relaxed">全世代が「判断」できるプラットフォーム。</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/40 py-12 px-8">
        <div className="max-w-6xl mx-auto text-center text-slate-500 text-sm">
          <p>© 2026 Vote Navi. 情報出典：公開情報（国会議事録、政党公約など）</p>
        </div>
      </footer>
    </div>
  );
}
