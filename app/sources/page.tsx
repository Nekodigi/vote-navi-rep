'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, FileText, ExternalLink, Info, Search, Loader, RefreshCw } from 'lucide-react';

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl" />
  </div>
);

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

export default function SourcesPage() {
  const [speeches, setSpeeches] = useState<Speech[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [totalCount, setTotalCount] = useState(0);

  const fetchSpeeches = useCallback(async (query?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ maximumRecords: '20' });
      if (query) params.set('any', query);

      const response = await fetch(`/api/kokkai/search?${params}`);
      if (!response.ok) throw new Error('データの取得に失敗しました');
      const data = await response.json();

      if (!data.success) throw new Error(data.error || 'APIエラー');
      setSpeeches(data.speeches ?? []);
      setTotalCount(data.numberOfRecords ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : '不明なエラーが発生しました');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSpeeches();
  }, [fetchSpeeches]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(inputValue);
    fetchSpeeches(inputValue || undefined);
  };

  const handleReset = () => {
    setInputValue('');
    setSearchQuery('');
    fetchSpeeches();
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
          <div className="font-black text-xl">一次情報</div>
          <div className="w-20"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-24">
        <div className="space-y-12">
          <div className="space-y-6">
            <h1 className="text-6xl font-black tracking-tighter">一次情報を、<br />読む。</h1>
            <p className="text-slate-400 text-xl font-medium">国会会議録検索システムから取得したリアルタイムの議事録データ。</p>
          </div>

          {/* 検索フォーム */}
          <form onSubmit={handleSearch} className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white">
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-4">キーワード検索</label>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="例：少子化、防衛、教育、エネルギー..."
                  className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:border-indigo-500 font-medium text-slate-700"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black hover:scale-105 disabled:bg-slate-300 disabled:scale-100 transition-all"
              >
                {loading ? <Loader className="w-4 h-4 animate-spin" /> : '検索'}
              </button>
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-3 bg-slate-100 hover:bg-slate-200 rounded-2xl font-bold text-slate-600 transition-all"
                >
                  <RefreshCw size={16} />
                </button>
              )}
            </div>
            {totalCount > 0 && (
              <p className="mt-3 text-sm text-slate-500 font-medium">
                {searchQuery ? `「${searchQuery}」の検索結果：` : '直近の国会発言：'}
                <span className="font-black text-indigo-600">{totalCount.toLocaleString()}件</span>（上位20件を表示）
              </p>
            )}
          </form>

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
              <p className="text-slate-500 font-bold">国会会議録を取得中...</p>
            </div>
          )}

          {/* 議事録リスト */}
          {!loading && !error && (
            <>
              {speeches.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-slate-500 font-bold">該当する議事録が見つかりませんでした。</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {speeches.map((speech) => (
                    <a
                      key={speech.speechID}
                      href={speech.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all group"
                    >
                      <div className="flex items-start gap-6">
                        <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 flex-shrink-0">
                          <FileText size={28} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2 flex-wrap">
                            <span className="text-xs font-black bg-slate-100 text-slate-700 px-3 py-1 rounded-full uppercase tracking-widest">
                              {speech.nameOfHouse}
                            </span>
                            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                              {speech.nameOfMeeting}
                            </span>
                            <span className="text-xs text-slate-400 font-bold">{speech.date}</span>
                          </div>
                          <h3 className="text-lg font-black text-slate-800 mb-2 group-hover:text-indigo-600 transition-colors">
                            {speech.speaker}
                            {speech.speakerGroup && (
                              <span className="ml-2 text-sm font-bold text-slate-500">（{speech.speakerGroup}）</span>
                            )}
                          </h3>
                          <p className="text-slate-600 line-clamp-3 leading-relaxed text-sm">
                            {speech.speech?.substring(0, 200)}
                            {speech.speech?.length > 200 ? '…' : ''}
                          </p>
                        </div>
                        <ExternalLink className="w-6 h-6 text-slate-300 group-hover:text-indigo-600 transition-colors flex-shrink-0 mt-2" />
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </>
          )}

          <div className="bg-gradient-to-br from-indigo-50 to-violet-50 rounded-[40px] p-12 border border-indigo-100">
            <h3 className="text-2xl font-black mb-4">情報源について</h3>
            <p className="text-slate-600 leading-relaxed mb-6">
              このセクションのデータは、国立国会図書館が提供する「国会会議録検索システムAPI」からリアルタイムで取得しています。APIキー不要の公開データです。各議事録の全文は国立国会図書館のサイトで確認できます。
            </p>
            <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm">
              <Info size={20} />
              <span>データ提供：国立国会図書館 国会会議録検索システム（kokkai.ndl.go.jp）</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
