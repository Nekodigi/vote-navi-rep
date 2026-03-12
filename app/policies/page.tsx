'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, RefreshCw, Loader } from 'lucide-react';
import { useRealtimeData } from '@/lib/hooks/useRealtimeData';

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl" />
  </div>
);

// マニフェスト取得関数（Google Search API模擬）
const fetchManifestsFromSerper = async (parties) => {
  const manifestData = {};
  
  for (const party of parties) {
    try {
      // 実際の実装では Serper.dev API を使用
      // const response = await fetch('/api/search-manifesto', {
      //   method: 'POST',
      //   body: JSON.stringify({ query: `2025 ${party} 公約 マニフェスト` })
      // })
      
      // デモ用モックデータ
      await new Promise(r => setTimeout(r, 800));
      
      manifestData[party] = {
        party,
        officialUrl: `https://example.com/${party}/manifesto2025`,
        summary: generateAISummary(party),
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      console.log('[v0] Manifest fetch error:', error);
    }
  }
  
  return manifestData;
};

// AI要約生成関数
const generateAISummary = (party) => {
  const summaries = {
    '自由民主党': '経済成長を最優先に、岸田政権の「新しい資本主義」を継続。防衛費を段階的に増加させ、国防力を強化。少子化対策にも注力し、教育無償化を推進。消費税については慎重姿勢を保ちながら、財政健全化を図る。',
    '日本維新の会': '規制撤廃と行財政改革を徹底。消費税廃止を掲げ、民間活力を重視した経済政策を実施。大阪モデルのような地域主導の改革を全国に展開。防衛力強化にも積極的で、現実的な外交・安全保障政策を推進。',
    '立憲民主党': '格差是正と社会保障充実を重視。消費税引き下げと賃金向上を同時に実現する経済政策。気候変動対策への投資を強化し、グリーン産業の育成に注力。医療・介護の人員確保と処遇改善を優先課題とする。'
  };
  
  return summaries[party] || '政策情報を取得中...';
};

export default function PoliciesPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateProgress, setUpdateProgress] = useState(0);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [manifestData, setManifestData] = useState({});

  // Supabase リアルタイムデータ取得
  const { data: partiesData, loading: loadingParties } = useRealtimeData<any>('parties');
  const { data: policiesData, loading: loadingPolicies } = useRealtimeData<any>('party_policy_stances');

  const handleUpdateManifestos = async () => {
    setIsUpdating(true);
    setUpdateProgress(0);
    
    if (partiesData && partiesData.length > 0) {
      for (let i = 0; i < partiesData.length; i++) {
        setUpdateProgress(Math.round(((i + 1) / partiesData.length) * 100));
        await new Promise(r => setTimeout(r, 600));
      }
    }
    
    const data = await fetchManifestsFromSerper(partiesData);
    setManifestData(data);
    setLastUpdated(new Date().toLocaleString('ja-JP'));
    setIsUpdating(false);
  };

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

          {/* Manifest Update Section */}
          <div className="bg-gradient-to-br from-indigo-50 to-violet-50 rounded-[40px] p-8 border border-indigo-100">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-black text-slate-800 mb-2">最新マニフェストデータ</h3>
                {lastUpdated ? (
                  <p className="text-sm text-slate-600">最終更新：{lastUpdated}</p>
                ) : (
                  <p className="text-sm text-slate-500">「マニフェストを更新」ボタンをクリックして、公式URLからAIで要約したデータを取得できます。</p>
                )}
              </div>
              <button
                onClick={handleUpdateManifestos}
                disabled={isUpdating}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:scale-105 disabled:bg-slate-300 disabled:scale-100 transition-all whitespace-nowrap"
              >
                {isUpdating ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    更新中... {updateProgress}%
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    マニフェストを更新
                  </>
                )}
              </button>
            </div>
          </div>

          {/* AI Summary Display */}
          {Object.keys(manifestData).length > 0 && (
            <div className="space-y-4">
              <h3 className="text-2xl font-black text-slate-800">AIによる政策要約</h3>
              <div className="grid grid-cols-1 gap-4">
                {Object.entries(manifestData).map(([party, data]) => (
                  <div key={party} className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all">
                    <div className="mb-4">
                      <h4 className="text-xl font-black text-indigo-600 mb-2">{party}</h4>
                      <a href={data.officialUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-600 hover:underline flex items-center gap-1">
                        公式マニフェスト <ChevronRight size={16} />
                      </a>
                    </div>
                    <p className="text-slate-700 leading-relaxed">{data.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Supabase データ表示 */}
          {partiesData && partiesData.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-2xl font-black text-slate-800">リアルタイム政党データ</h3>
              <div className="grid grid-cols-1 gap-4">
                {partiesData.map((party) => (
                  <div key={party.id} className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {party.logo_url && (
                          <img src={party.logo_url} alt={party.name} className="w-12 h-12 rounded-full" />
                        )}
                        <div>
                          <h4 className="text-xl font-black text-slate-800">{party.name}</h4>
                          {party.official_website && (
                            <a href={party.official_website} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-600 hover:underline">
                              公式サイト
                            </a>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">更新: {new Date(party.updated_at).toLocaleDateString('ja-JP')}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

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
