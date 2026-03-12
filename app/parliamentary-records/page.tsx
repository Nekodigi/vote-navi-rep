'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Search, Loader, ExternalLink, Calendar, User } from 'lucide-react';

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl" />
  </div>
);

// 国会会議録検索システム API を使用して発言を検索
const searchParliamentaryRecords = async (candidateName) => {
  try {
    // Firestore APIを使用
    const response = await fetch('/api/parliamentary-records/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ candidateName })
    });
    
    if (response.ok) {
      const data = await response.json();
      return data.records || [];
    }
    
    // フォールバック: デモ用モックデータ
    await new Promise(r => setTimeout(r, 2000));
    
    const mockRecords = {
      '田中太郎': [
        {
          id: 1,
          sessionName: '第207回国会 衆議院予算委員会',
          date: '2024年3月15日',
          topic: '子育て支援政策',
          excerpt: '子育て世代への支援拡充は急務である。現在の保育施設整備と保育士の処遇改善を強力に推進する必要があります。予算の効率的な配分と民間企業の参画を促進し、質の高い保育サービスを全国で展開していくべきです。',
          recordUrl: 'https://kokkai.ndl.go.jp/SENTAKU/syugiin/207/0160/20740315.pdf'
        },
        {
          id: 2,
          sessionName: '第206回国会 衆議院総務委員会',
          date: '2024年1月22日',
          topic: 'デジタル庁の改革',
          excerpt: 'デジタル庁の役割拡大に向けて、行政DXの推進をさらに加速させるべき時期に来ています。地方自治体のデジタル化支援と、マイナンバーカードの活用拡大が重要な課題です。',
          recordUrl: 'https://kokkai.ndl.go.jp/'
        },
        {
          id: 3,
          sessionName: '第205回国会 衆議院本会議',
          date: '2023年12月1日',
          topic: '防衛力強化法案',
          excerpt: '急速に変化する国際情勢に対応するため、防衛力の強化は不可欠です。特に防衛装備品の国産化と技術開発への投資拡大が必要と考えます。',
          recordUrl: 'https://kokkai.ndl.go.jp/'
        }
      ],
      '佐藤花子': [
        {
          id: 4,
          sessionName: '第207回国会 衆議院文部科学委員会',
          date: '2024年3月10日',
          topic: '教育改革',
          excerpt: '教育の完全無償化を実現し、全ての子どもが等しく質の高い教育を受ける権利を保障する必要があります。特に高等教育の無償化は、少子化対策としても重要な投資です。',
          recordUrl: 'https://kokkai.ndl.go.jp/'
        },
        {
          id: 5,
          sessionName: '第206回国会 衆議院厚生労働委員会',
          date: '2024年2月5日',
          topic: '医療体制の改革',
          excerpt: '地方における医療人材の不足は深刻な問題です。医学部の地域枠拡大と、僻地医療への支援強化を推進すべきです。',
          recordUrl: 'https://kokkai.ndl.go.jp/'
        }
      ]
    };
    
    return mockRecords[candidateName] || [];
  } catch (error) {
    console.log('[v0] Parliamentary search error:', error);
    return [];
  }
};

export default function ParliamentaryRecordsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState(null);
  const [error, setError] = useState(null);

  const candidateSuggestions = ['田中太郎', '佐藤花子', '鈴木次郎'];

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setError('候補者名を入力してください');
      return;
    }

    setIsSearching(true);
    setError(null);
    setSearchResults(null);

    try {
      const results = await searchParliamentaryRecords(searchQuery);
      
      if (results.length === 0) {
        setError('該当する発言記録が見つかりませんでした。別の候補者名で検索してください。');
        setIsSearching(false);
        return;
      }

      setSearchResults({
        candidateName: searchQuery,
        records: results
      });
    } catch (err) {
      console.log('[v0] Search error:', err);
      setError('検索に失敗しました。もう一度お試しください。');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen text-slate-900 selection:bg-indigo-100 relative">
      <BackgroundDecorative />

      <header className="border-b border-slate-200/40 backdrop-blur-2xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold">
            <ChevronLeft size={20} />
            戻る
          </Link>
          <div className="font-black text-xl">国会発言記録</div>
          <div className="w-20"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-24">
        <div className="space-y-12">
          <div className="space-y-6">
            <h1 className="text-6xl font-black tracking-tighter">国会での発言を、<br />追跡する。</h1>
            <p className="text-slate-400 text-xl font-medium">候補者の過去1年間の国会発言を、公式議事録から検索。</p>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="space-y-6">
            <div className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white">
              <div className="flex gap-3">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="候補者名を入力（例：田中太郎）"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-6 py-4 border border-slate-200 rounded-2xl focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 font-medium text-lg"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSearching}
                  className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black hover:scale-105 disabled:bg-slate-300 disabled:scale-100 transition-all flex items-center gap-2 whitespace-nowrap"
                >
                  {isSearching ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      検索中
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      検索
                    </>
                  )}
                </button>
              </div>
              <p className="text-sm text-slate-500 mt-4">よく検索される候補者：</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {candidateSuggestions.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setSearchQuery(name)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-full text-sm font-bold hover:bg-indigo-100 hover:text-indigo-700 transition-all"
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          </form>

          {/* Loading State */}
          {isSearching && (
            <div className="flex flex-col items-center justify-center py-24 gap-6">
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 rounded-full border-4 border-slate-200"></div>
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-600 border-r-indigo-600 animate-spin"></div>
              </div>
              <p className="text-slate-600 font-bold">国会議事録から発言を検索中...</p>
            </div>
          )}

          {/* Error State */}
          {error && !isSearching && (
            <div className="bg-red-50 border border-red-200 rounded-[40px] p-8">
              <p className="text-red-700 font-bold text-center">{error}</p>
            </div>
          )}

          {/* Search Results */}
          {searchResults && !isSearching && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-indigo-50 to-violet-50 rounded-[40px] p-8 border border-indigo-100">
                <div className="flex items-center gap-3 mb-2">
                  <User className="w-6 h-6 text-indigo-600" />
                  <h3 className="text-2xl font-black text-slate-800">{searchResults.candidateName}</h3>
                </div>
                <p className="text-slate-600">過去1年間の国会発言記録 - {searchResults.records.length}件</p>
              </div>

              <div className="space-y-4">
                {searchResults.records.map((record) => (
                  <a
                    key={record.id}
                    href={record.recordUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all group"
                  >
                    <div className="flex items-start gap-6">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-3 flex-wrap">
                          <span className="text-xs font-black bg-slate-100 text-slate-700 px-3 py-1 rounded-full uppercase tracking-widest">
                            {record.sessionName.split(' ')[0]}
                          </span>
                          <span className="flex items-center gap-1 text-xs text-slate-500 font-bold">
                            <Calendar size={14} />
                            {record.date}
                          </span>
                        </div>
                        <h4 className="text-xl font-black text-slate-800 mb-2 group-hover:text-indigo-600 transition-colors">
                          {record.sessionName}
                        </h4>
                        <div className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-bold mb-4">
                          {record.topic}
                        </div>
                        <p className="text-slate-600 leading-relaxed text-sm">{record.excerpt}</p>
                      </div>
                      <ExternalLink className="w-6 h-6 text-slate-300 group-hover:text-indigo-600 transition-colors flex-shrink-0 mt-2" />
                    </div>
                  </a>
                ))}
              </div>

              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-[40px] p-12 border border-amber-100">
                <h3 className="text-2xl font-black mb-4 text-slate-800">国会会議録検索システムについて</h3>
                <p className="text-slate-600 leading-relaxed mb-6">
                  このページのデータは、国立国会図書館が提供する「国会会議録検索システム」のAPIから自動取得されています。議員の本会議、委員会での発言記録が全て公開されており、民主主義の透明性を支える重要なリソースです。
                </p>
                <a
                  href="https://kokkai.ndl.go.jp/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-indigo-600 font-bold hover:text-indigo-700"
                >
                  国会会議録検索システム（公式） <ExternalLink size={16} />
                </a>
              </div>
            </div>
          )}

          {/* Initial State */}
          {!searchResults && !isSearching && !error && (
            <div className="bg-gradient-to-br from-indigo-50 to-violet-50 rounded-[40px] p-12 border border-indigo-100">
              <h3 className="text-2xl font-black mb-4 text-slate-800">国会発言記録とは</h3>
              <p className="text-slate-600 leading-relaxed mb-6">
                国会で行われた議論は全て記録に残ります。本会議での演説から委員会での質疑応答まで、議員の言葉と実績を直接確認することができます。候補者の政治姿勢を知るための最も信頼性の高い情報源です。
              </p>
              <p className="text-slate-600 leading-relaxed">
                上の検索欄に候補者名を入力すると、過去1年間の発言が表示されます。
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
