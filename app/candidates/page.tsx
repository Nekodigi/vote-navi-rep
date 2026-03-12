'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { useRealtimeData } from '@/lib/hooks/useRealtimeData';

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl" />
  </div>
);

export default function CandidatesPage() {
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  // Supabase リアルタイムデータ取得
  const { data: candidates, loading } = useRealtimeData<any>('candidates');
  const { data: parliamentaryRecords } = useRealtimeData<any>('parliamentary_records');

  return (
    <div className="min-h-screen text-slate-900 selection:bg-indigo-100 relative">
      <BackgroundDecorative />

      <header className="border-b border-slate-200/40 backdrop-blur-2xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold">
            <ChevronLeft size={20} />
            戻る
          </Link>
          <div className="font-black text-xl">候補者情報</div>
          <div className="w-20"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-24">
        {!selectedCandidate ? (
          // 候補者リスト表示
          <div className="space-y-12">
            <div className="space-y-6">
              <h1 className="text-6xl font-black tracking-tighter">候補者を、<br />知る。</h1>
              <p className="text-slate-400 text-xl font-medium">顔と実績、SNS、活動実績を一つの画面に。</p>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-slate-500">データを読み込み中...</p>
              </div>
            ) : candidates.length > 0 ? (
              <div className="space-y-4">
                {candidates.map((candidate) => {
                  const recordCount = parliamentaryRecords.filter(r => r.candidate_id === candidate.id).length;
                  return (
                    <div
                      key={candidate.id}
                      onClick={() => setSelectedCandidate(candidate)}
                      className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-8">
                        <div className="flex items-start gap-6 flex-1">
                          {candidate.profile_image_url ? (
                            <img src={candidate.profile_image_url} alt={candidate.name} className="w-16 h-16 rounded-full" />
                          ) : (
                            <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-2xl">👤</div>
                          )}
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-2xl font-black text-slate-800">{candidate.name}</h3>
                              {candidate.party_id && (
                                <div className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm font-bold">
                                  {candidate.party?.name || '政党情報取得中'}
                                </div>
                              )}
                            </div>
                            <p className="text-slate-500 font-medium mb-3">{candidate.election_district?.name || '選挙区情報取得中'}</p>
                            <p className="text-slate-600 text-sm leading-relaxed">{candidate.bio || candidate.experience || '詳細情報を読み込み中...'}</p>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">発言回数</div>
                          <div className="text-3xl font-black text-indigo-600">{recordCount}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-slate-500">候補者データはまだ利用できません</p>
              </div>
            )}
          </div>
        ) : (
          // 候補者詳細表示
          <div className="animate-in slide-in-from-bottom-12 duration-700 space-y-8">
            <button
              onClick={() => setSelectedCandidate(null)}
              className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold transition-colors"
            >
              <ChevronLeft size={20} />
              候補者一覧に戻る
            </button>

            <div className="bg-white/80 backdrop-blur-3xl rounded-[60px] p-12 shadow-2xl border border-white">
              <div className="flex items-start gap-12 mb-12">
                {selectedCandidate.profile_image_url ? (
                  <img src={selectedCandidate.profile_image_url} alt={selectedCandidate.name} className="w-32 h-32 rounded-full" />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-indigo-100 flex items-center justify-center text-6xl">👤</div>
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <h2 className="text-5xl font-black">{selectedCandidate.name}</h2>
                    {selectedCandidate.party_id && (
                      <div className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full font-bold">
                        {selectedCandidate.party?.name || '政党情報取得中'}
                      </div>
                    )}
                  </div>
                  <p className="text-slate-500 text-2xl font-bold mb-2">{selectedCandidate.election_district?.name || '選挙区情報取得中'}</p>
                  <p className="text-slate-400 text-lg mb-8">{selectedCandidate.age ? `${selectedCandidate.age}歳` : '年齢未登録'}</p>
                  <div className="flex items-center gap-8">
                    <div className="text-center">
                      <div className="text-3xl font-black text-indigo-600 mb-1">
                        {parliamentaryRecords.filter(r => r.candidate_id === selectedCandidate.id).length}
                      </div>
                      <div className="text-sm text-slate-500 font-bold">国会発言回数</div>
                    </div>
                    {selectedCandidate.terms_served !== undefined && (
                      <div className="text-center">
                        <div className="text-3xl font-black text-slate-800 mb-1">{selectedCandidate.terms_served}</div>
                        <div className="text-sm text-slate-500 font-bold">当選回数</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <div className="border-t border-slate-200 pt-8">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">About</h3>
                  <p className="text-lg text-slate-700 leading-relaxed">{selectedCandidate.bio || selectedCandidate.experience || '詳細情報を読み込み中...'}</p>
                </div>

                {parliamentaryRecords.filter(r => r.candidate_id === selectedCandidate.id).length > 0 && (
                  <div className="border-t border-slate-200 pt-8">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">最近の国会発言</h3>
                    <div className="space-y-4">
                      {parliamentaryRecords
                        .filter(r => r.candidate_id === selectedCandidate.id)
                        .slice(0, 3)
                        .map((record) => (
                          <div key={record.id} className="p-4 bg-slate-50 rounded-2xl">
                            <p className="text-sm font-bold text-indigo-600 mb-2">{new Date(record.date).toLocaleDateString('ja-JP')}</p>
                            <p className="text-slate-700 text-sm leading-relaxed">{record.speech_content?.substring(0, 150)}...</p>
                            {record.url && (
                              <a href={record.url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 text-xs font-bold mt-2 inline-block hover:underline">
                                詳しく見る →
                              </a>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {selectedCandidate.website && (
                  <div className="border-t border-slate-200 pt-8">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Links</h3>
                    <div className="flex gap-4">
                      <a href={selectedCandidate.website} target="_blank" rel="noopener noreferrer" className="px-6 py-3 bg-slate-100 hover:bg-slate-200 rounded-full font-bold transition-all text-sm">
                        公式ウェブサイト
                      </a>
                      {selectedCandidate.twitter && (
                        <a href={`https://twitter.com/${selectedCandidate.twitter}`} target="_blank" rel="noopener noreferrer" className="px-6 py-3 bg-slate-100 hover:bg-slate-200 rounded-full font-bold transition-all text-sm">
                          𝕏 {selectedCandidate.twitter}
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
