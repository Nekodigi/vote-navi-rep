'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Loader } from 'lucide-react';

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl" />
  </div>
);

export default function CandidatesPage() {
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [isLoadingCandidates, setIsLoadingCandidates] = useState(true);

  // Fetch candidates from API on component mount
  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const response = await fetch('/api/candidates/list');
        if (response.ok) {
          const data = await response.json();
          setCandidates(data.candidates || []);
        }
      } catch (error) {
        console.log('[v0] Error fetching candidates:', error);
      } finally {
        setIsLoadingCandidates(false);
      }
    };
    
    fetchCandidates();
  }, []);

  const mockCandidates = [
    {
      id: 1,
      name: '田中太郎',
      party: '自由民主党',
      district: '東京都第1区',
      age: 45,
      photo: '👨‍💼',
      biography: '衆議院議員（3期）。党派を超えた子育て支援の強化に尽力。',
      parliamentarySessions: 156,
      mainPolicies: ['成長戦略の推進', '教育無償化の段階的実施', '防衛力強化'],
      socialMedia: { twitter: 'tanaka_taro', facebook: 'tanaka.taro' },
      matchRate: 72,
      activitySummary: '医療・福祉分野での国会発言が多く、特に高齢者医療制度の改革を推進。'
    },
    {
      id: 2,
      name: '佐藤花子',
      party: '日本維新の会',
      district: '東京都第1区',
      age: 38,
      photo: '👩‍💼',
      biography: '衆議院議員（1期）。規制緩和と教育改革の旗手。',
      parliamentarySessions: 89,
      mainPolicies: ['規制撤廃', '教育の完全無償化', '行財政改革'],
      socialMedia: { twitter: 'sato_hanako', facebook: 'sato.hanako' },
      matchRate: 65,
      activitySummary: '新進気鋭の政治家として、既得権益の打破と教育政策改革で注目を集めている。'
    },
    {
      id: 3,
      name: '鈴木次郎',
      party: '立憲民主党',
      district: '東京都第1区',
      age: 52,
      photo: '👨‍💼',
      biography: '衆議院議員（4期）。人への投資と多様性を重視する政策家。',
      parliamentarySessions: 201,
      mainPolicies: ['人への投資', '気候変動対策', '多様性社会の構築'],
      socialMedia: { twitter: 'suzuki_jiro', facebook: 'suzuki.jiro' },
      matchRate: 58,
      activitySummary: '環境問題と労働政策での専門家として知られている。'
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
          <div className="font-black text-xl">候補者情報</div>
          <div className="w-20"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-24">
        {!selectedCandidate ? (
          <div className="space-y-12">
            <div className="space-y-6">
              <h1 className="text-6xl font-black tracking-tighter">候補者を、<br />知る。</h1>
              <p className="text-slate-400 text-xl font-medium">顔と実績、SNS、活動実績を一つの画面に。</p>
            </div>

            <div className="space-y-4">
              {mockCandidates.map((candidate) => (
                <div
                  key={candidate.id}
                  onClick={() => setSelectedCandidate(candidate)}
                  className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-8">
                    <div className="flex items-start gap-6 flex-1">
                      <div className="text-6xl">{candidate.photo}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-2xl font-black text-slate-800">{candidate.name}</h3>
                          <div className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm font-bold">{candidate.party}</div>
                        </div>
                        <p className="text-slate-500 font-medium mb-3">{candidate.district}</p>
                        <p className="text-slate-600 text-sm leading-relaxed">{candidate.biography}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">Match</div>
                      <div className="text-3xl font-black text-indigo-600">{candidate.matchRate}%</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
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
                <div className="text-9xl flex-shrink-0">{selectedCandidate.photo}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <h2 className="text-5xl font-black">{selectedCandidate.name}</h2>
                    <div className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full font-bold">{selectedCandidate.party}</div>
                  </div>
                  <p className="text-slate-500 text-2xl font-bold mb-2">{selectedCandidate.district}</p>
                  <p className="text-slate-400 text-lg mb-8">{selectedCandidate.age}歳</p>
                  <div className="flex items-center gap-8">
                    <div className="text-center">
                      <div className="text-3xl font-black text-indigo-600 mb-1">{selectedCandidate.matchRate}%</div>
                      <div className="text-sm text-slate-500 font-bold">相性度</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-black text-slate-800 mb-1">{selectedCandidate.parliamentarySessions}</div>
                      <div className="text-sm text-slate-500 font-bold">国会発言回数</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <div className="border-t border-slate-200 pt-8">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">About</h3>
                  <p className="text-lg text-slate-700 leading-relaxed">{selectedCandidate.biography}</p>
                </div>

                <div className="border-t border-slate-200 pt-8">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Activity Summary</h3>
                  <p className="text-lg text-slate-700 leading-relaxed">{selectedCandidate.activitySummary}</p>
                </div>

                <div className="border-t border-slate-200 pt-8">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Main Policies</h3>
                  <div className="flex flex-wrap gap-3">
                    {selectedCandidate.mainPolicies.map((policy, idx) => (
                      <div key={idx} className="px-5 py-3 bg-indigo-50 text-indigo-700 rounded-full font-bold text-sm">
                        {policy}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-8">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Social Media</h3>
                  <div className="flex gap-4">
                    <a href="#" className="px-6 py-3 bg-slate-100 hover:bg-slate-200 rounded-full font-bold transition-all text-sm">
                      𝕏 {selectedCandidate.socialMedia.twitter}
                    </a>
                    <a href="#" className="px-6 py-3 bg-slate-100 hover:bg-slate-200 rounded-full font-bold transition-all text-sm">
                      f {selectedCandidate.socialMedia.facebook}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
