'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronLeft, FileText, Eye, ExternalLink, Info } from 'lucide-react';

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl" />
  </div>
);

export default function SourcesPage() {
  const mockSources = [
    {
      id: 1,
      type: '国会議事録',
      date: '2024年3月15日',
      title: '子育て支援政策に関する一般質問',
      speaker: '田中太郎（自由民主党）',
      excerpt: '子育て世代への支援拡充は急務である。現在の施策では不十分であり...',
      link: 'https://kokkai.ndl.go.jp/',
      icon: FileText
    },
    {
      id: 2,
      type: '党政策文書',
      date: '2024年3月10日',
      title: '日本維新の会 2024年選挙公約',
      speaker: '日本維新の会',
      excerpt: '教育投資の大幅な拡充。我が党は教育の完全無償化と...',
      link: '#',
      icon: Eye
    },
    {
      id: 3,
      type: '政治資金報告',
      date: '2024年2月28日',
      title: '令和5年分 政治資金収支報告書',
      speaker: '鈴木次郎（立憲民主党）',
      excerpt: '政治資金収支報告書。透明性を重視し、全ての寄付を公開...',
      link: 'https://www.soumu.go.jp/senkyo/seiji_s/index.html',
      icon: FileText
    },
    {
      id: 4,
      type: '選挙公約',
      date: '2024年3月5日',
      title: '環境・気候変動対策の強化',
      speaker: '立憲民主党',
      excerpt: 'カーボンニュートラル実現に向けた取り組みを加速化...',
      link: '#',
      icon: FileText
    }
  ];

  return (
    <div className="min-h-screen text-slate-900 selection:bg-indigo-100 relative">
      <BackgroundDecorative />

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
            <p className="text-slate-400 text-xl font-medium">国会議事録、政党公約、政治資金報告書。事実から判断しよう。</p>
          </div>

          <div className="space-y-4">
            {mockSources.map((source) => {
              const IconComponent = source.icon;
              return (
                <a
                  key={source.id}
                  href={source.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all group"
                >
                  <div className="flex items-start gap-6">
                    <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 flex-shrink-0">
                      <IconComponent size={28} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <span className="text-xs font-black bg-slate-100 text-slate-700 px-3 py-1 rounded-full uppercase tracking-widest">{source.type}</span>
                        <span className="text-xs text-slate-400 font-bold">{source.date}</span>
                      </div>
                      <h3 className="text-xl font-black text-slate-800 mb-3 group-hover:text-indigo-600 transition-colors">
                        {source.title}
                      </h3>
                      <p className="text-slate-500 font-medium mb-4 text-sm">{source.speaker}</p>
                      <p className="text-slate-600 line-clamp-2 leading-relaxed text-sm">{source.excerpt}</p>
                    </div>
                    <ExternalLink className="w-6 h-6 text-slate-300 group-hover:text-indigo-600 transition-colors flex-shrink-0 mt-2" />
                  </div>
                </a>
              );
            })}
          </div>

          <div className="bg-gradient-to-br from-indigo-50 to-violet-50 rounded-[40px] p-12 border border-indigo-100">
            <h3 className="text-2xl font-black mb-4">情報源について</h3>
            <p className="text-slate-600 leading-relaxed mb-6">
              このセクションでは、公開されている一次情報へのリンクを提供しています。国会議事録、政党公式サイトの政策文書、政治資金報告書など、信頼性の高い情報源にアクセスできます。自分自身で情報を確認し、判断することが民主主義の基本です。
            </p>
            <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm">
              <Info size={20} />
              <span>提供元のサイトで全文をご確認ください</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
