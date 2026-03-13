'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, RefreshCw, Loader, ExternalLink, Search } from 'lucide-react';

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl" />
  </div>
);

const POLICY_KEYWORDS: Record<string, { label: string; query: string }> = {
  economy:     { label: '経済',        query: '経済 財政 税' },
  education:   { label: '教育',        query: '教育 学校 子ども' },
  security:    { label: '安全保障',    query: '防衛 安全保障 自衛隊' },
  environment: { label: '環境',        query: '環境 気候変動 脱炭素' },
  social:      { label: '社会保障',    query: '社会保障 年金 医療 介護' },
};

interface Speech {
  speechID: string;
  speaker: string;
  speakerGroup: string;
  nameOfHouse: string;
  nameOfMeeting: string;
  date: string;
  speech: string;
  url: string;
}

interface PartyGroup {
  party: string;
  speeches: Speech[];
  totalCount: number;
}

export default function PoliciesPage() {
  const [selectedCategory, setSelectedCategory] = useState('economy');
  const [loading, setLoading] = useState(false);
  const [speeches, setSpeeches] = useState<Speech[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const fetchPolicySpeeches = useCallback(async (category: string) => {
    setLoading(true);
    setError(null);
    const keyword = POLICY_KEYWORDS[category]?.query || category;

    try {
      const params = new URLSearchParams({ any: keyword, maximumRecords: '20' });
      const res = await fetch(`/api/kokkai/search?${params}`);
      if (!res.ok) throw new Error('データ取得に失敗しました');
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'APIエラー');
      setSpeeches(data.speeches ?? []);
      setTotalCount(data.numberOfRecords ?? 0);
      setLastUpdated(new Date().toLocaleString('ja-JP'));
    } catch (err) {
      setError(err instanceof Error ? err.message : '不明なエラー');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPolicySpeeches(selectedCategory);
  }, [selectedCategory, fetchPolicySpeeches]);

  // 政党ごとにグループ化
  const partyGroups: PartyGroup[] = React.useMemo(() => {
    const map = new Map<string, Speech[]>();
    for (const s of speeches) {
      const party = s.speakerGroup || '無所属・その他';
      if (!map.has(party)) map.set(party, []);
      map.get(party)!.push(s);
    }
    return Array.from(map.entries())
      .map(([party, spList]) => ({ party, speeches: spList.slice(0, 3), totalCount: spList.length }))
      .sort((a, b) => b.totalCount - a.totalCount);
  }, [speeches]);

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
            <p className="text-slate-400 text-xl font-medium">国会での実際の発言から、各政党の政策スタンスを把握する。</p>
          </div>

          {/* データソース情報 */}
          <div className="bg-gradient-to-br from-indigo-50 to-violet-50 rounded-[40px] p-8 border border-indigo-100">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h3 className="text-lg font-black text-slate-800 mb-1">国会会議録 リアルタイムデータ</h3>
                <p className="text-sm text-slate-500">
                  {lastUpdated ? `最終取得：${lastUpdated}` : '国会会議録検索システムAPIから取得'}
                </p>
              </div>
              <button
                onClick={() => fetchPolicySpeeches(selectedCategory)}
                disabled={loading}
                className="flex items-center gap-2 px-5 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:scale-105 disabled:bg-slate-300 disabled:scale-100 transition-all whitespace-nowrap text-sm"
              >
                {loading ? <Loader className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                再取得
              </button>
            </div>
            {totalCount > 0 && (
              <p className="mt-3 text-sm text-slate-600">
                <span className="font-black text-indigo-600">{POLICY_KEYWORDS[selectedCategory]?.label}</span>
                に関する発言：<span className="font-black">{totalCount.toLocaleString()}件</span>（直近1年・上位20件表示）
              </p>
            )}
          </div>

          {/* カテゴリ切替 */}
          <div className="flex flex-wrap gap-3">
            {Object.entries(POLICY_KEYWORDS).map(([key, { label }]) => (
              <button
                key={key}
                onClick={() => setSelectedCategory(key)}
                className={`px-6 py-3 rounded-full font-black text-sm uppercase tracking-widest transition-all ${
                  selectedCategory === key
                    ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300'
                    : 'bg-white/70 text-slate-600 hover:bg-white border border-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* エラー表示 */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-[32px] p-6">
              <p className="text-red-700 font-bold text-center">{error}</p>
            </div>
          )}

          {/* ローディング */}
          {loading && (
            <div className="text-center py-16">
              <Loader className="w-10 h-10 text-indigo-600 animate-spin mx-auto mb-4" />
              <p className="text-slate-500 font-bold">国会発言データを取得中...</p>
            </div>
          )}

          {/* 政党別グループ表示 */}
          {!loading && !error && (
            <>
              {partyGroups.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-slate-500 font-bold">該当する発言が見つかりませんでした。</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {partyGroups.map((group) => (
                    <div key={group.party} className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white">
                      <div className="flex items-center justify-between mb-6">
                        <div>
                          <h3 className="text-xl font-black text-indigo-600">{group.party}</h3>
                          <p className="text-sm text-slate-500 font-bold mt-1">
                            {POLICY_KEYWORDS[selectedCategory]?.label}に関する発言：{group.totalCount}件
                          </p>
                        </div>
                        <Link
                          href={`/sources`}
                          className="text-xs font-black text-indigo-600 hover:underline flex items-center gap-1"
                        >
                          全発言を見る <ChevronRight size={14} />
                        </Link>
                      </div>
                      <div className="space-y-4">
                        {group.speeches.map((speech) => (
                          <a
                            key={speech.speechID}
                            href={speech.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block p-5 bg-slate-50 hover:bg-indigo-50 rounded-[24px] transition-colors group"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2 flex-wrap">
                                  <span className="text-xs font-black text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-200">{speech.nameOfMeeting}</span>
                                  <span className="text-xs text-slate-400 font-bold">{speech.date}</span>
                                </div>
                                <p className="font-black text-slate-800 mb-2 text-sm">{speech.speaker}</p>
                                <p className="text-slate-600 text-sm leading-relaxed line-clamp-2">
                                  {speech.speech?.substring(0, 150)}
                                  {speech.speech?.length > 150 ? '…' : ''}
                                </p>
                              </div>
                              <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 transition-colors flex-shrink-0 mt-1" />
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
