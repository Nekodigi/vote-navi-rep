'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl" />
  </div>
);

export default function PoliciesPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const policyCategories = {
    all: { name: 'すべて' },
    economy: { name: '経済' },
    education: { name: '教育' },
    security: { name: '安全保障' },
    environment: { name: '環境' }
  };

  const examplePolicies = {
    economy: [
      { party: '自由民主党', policy: '消費税率の段階的引き上げ検討', stance: 'やや推進' },
      { party: '日本維新の会', policy: '消費税廃止・別方式への移行', stance: '推進' },
      { party: '立憲民主党', policy: '消費税引き下げ', stance: '推進' }
    ],
    education: [
      { party: '自由民主党', policy: '教育無償化の段階的推進', stance: '部分推進' },
      { party: '日本維新の会', policy: '教育の完全無償化', stance: '強く推進' },
      { party: '立憲民主党', policy: 'こども未来戦略の推進', stance: 'やや推進' }
    ],
    security: [
      { party: '自由民主党', policy: '防衛力強化・自衛隊の基盤強化', stance: '強く推進' },
      { party: '日本維新の会', policy: '防衛費増加容認', stance: 'やや推進' },
      { party: '立憲民主党', policy: '平和的解決優先', stance: 'やや慎重' }
    ],
    environment: [
      { party: '自由民主党', policy: 'カーボンニュートラル2050', stance: 'やや推進' },
      { party: '日本維新の会', policy: '効率的な環境技術投資', stance: 'やや推進' },
      { party: '立憲民主党', policy: 'グリーン成長戦略の加速', stance: '強く推進' }
    ]
  };

  const displayPolicies = selectedCategory === 'all'
    ? Object.values(examplePolicies).flat()
    : examplePolicies[selectedCategory] || [];

  return (
    <div className="min-h-screen text-slate-900 selection:bg-indigo-100 relative">
      <BackgroundDecorative />

      <header className="border-b border-slate-200/40 backdrop-blur-2xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold">
            <ChevronLeft size={20} />
            戻る
          </Link>
          <div className="font-black text-xl">政策比較</div>
          <div className="w-20"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-24">
        <div className="space-y-12">
          <div className="space-y-6">
            <h1 className="text-6xl font-black tracking-tighter">政策を、<br />比較する。</h1>
            <p className="text-slate-400 text-xl font-medium">各政党の政策立場を視覚的に比較。</p>
          </div>

          <div className="flex flex-wrap gap-3">
            {Object.entries(policyCategories).map(([key, category]) => (
              <button
                key={key}
                onClick={() => setSelectedCategory(key)}
                className={`px-6 py-3 rounded-full font-black text-sm uppercase tracking-widest transition-all ${
                  selectedCategory === key
                    ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300'
                    : 'bg-white/70 text-slate-600 hover:bg-white border border-slate-100'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {displayPolicies.map((item, idx) => (
              <div key={idx} className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all">
                <div className="flex items-start justify-between gap-8">
                  <div className="flex-1">
                    <div className="text-sm font-black text-indigo-600 uppercase tracking-widest mb-2">{item.party}</div>
                    <h4 className="text-2xl font-black text-slate-800 mb-4">{item.policy}</h4>
                    <div className="inline-block px-4 py-2 bg-slate-100 rounded-full text-sm font-bold text-slate-700">{item.stance}</div>
                  </div>
                  <ChevronRight className="text-slate-300 flex-shrink-0 mt-2" size={24} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
