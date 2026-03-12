'use client';

import React, { useState, useEffect } from 'react';
import { 
  BarChart2, ChevronRight, Sparkles, MapIcon, Calendar, FileText,
  Users, Columns, Navigation, ExternalLink, Info, Check, AlertCircle
} from 'lucide-react';

// BackgroundDecorative Component
const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl" />
  </div>
);

export default function VoteNavi() {
  const [activeTab, setActiveTab] = useState('landing');
  const [userInput, setUserInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState(null);

  const parties = [
    {
      id: "ldp",
      name: "自由民主党",
      scores: { economy: 6, education: 5, security: 9, environment: 6, freedom: 4 }
    },
    {
      id: "jip",
      name: "日本維新の会",
      scores: { economy: 9, education: 10, security: 8, environment: 5, freedom: 7 }
    },
    {
      id: "cdp",
      name: "立憲民主党",
      scores: { economy: 4, education: 8, security: 3, environment: 9, freedom: 8 }
    }
  ];

  // Mock diagnosis function without AI for demo
  const handleDiagnosis = async () => {
    if (!userInput.trim()) return;
    setIsAnalyzing(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock user scores based on keywords
    const mockScores = {
      economy: Math.floor(Math.random() * 10) + 1,
      education: Math.floor(Math.random() * 10) + 1,
      security: Math.floor(Math.random() * 10) + 1,
      environment: Math.floor(Math.random() * 10) + 1,
      freedom: Math.floor(Math.random() * 10) + 1
    };
    
    const scoredParties = parties.map(party => {
      let dist = 0;
      Object.keys(mockScores).forEach(k => dist += Math.pow(mockScores[k] - (party.scores[k] || 5), 2));
      const matchRate = Math.max(0, Math.min(100, Math.round((1 - Math.sqrt(dist) / Math.sqrt(81 * 5)) * 100)));
      return { ...party, matchRate };
    }).sort((a, b) => b.matchRate - a.matchRate);

    setDiagnosisResult({ userScores: mockScores, scoredParties });
    setIsAnalyzing(false);
  };

  // Diagnosis Page
  if (activeTab === 'diagnosis') {
    return (
      <div className="flex min-h-screen text-slate-900 selection:bg-indigo-100 relative">
        <BackgroundDecorative />
        
        {/* Sidebar */}
        <aside className="w-24 border-r border-slate-200/40 flex flex-col items-center py-12 fixed h-full z-50 bg-white/50 backdrop-blur-2xl">
          <button onClick={() => setActiveTab('landing')} className="w-12 h-12 bg-indigo-600 rounded-2xl text-white flex items-center justify-center mb-12 hover:rotate-12 transition-transform shadow-lg shadow-indigo-200">
            <Sparkles size={24} />
          </button>
          <div className="space-y-8">
            <button onClick={() => setActiveTab('diagnosis')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'diagnosis' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <BarChart2 size={24} />
            </button>
            <button onClick={() => setActiveTab('policies')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'policies' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <Columns size={24} />
            </button>
            <button onClick={() => setActiveTab('candidates')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'candidates' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <Users size={24} />
            </button>
            <button onClick={() => setActiveTab('primary-source')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'primary-source' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <FileText size={24} />
            </button>
            <button onClick={() => setActiveTab('district')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'district' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <MapIcon size={24} />
            </button>
          </div>
        </aside>

        <main className="flex-1 ml-24 relative p-12 lg:p-24">
          <div className="max-w-5xl mx-auto">
            <div className="space-y-12">
              <div className="space-y-6">
                <h2 className="text-8xl font-black tracking-tighter leading-none text-slate-800">スタンスを、<br />診断する。</h2>
                <p className="text-slate-400 text-2xl font-medium italic pl-2 border-l-4 border-indigo-500/20">あなたの政治的価値観を分析。最適な政党が見つかる。</p>
              </div>

              {!diagnosisResult ? (
                <div className="space-y-8">
                  <div className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-12 shadow-lg border border-white">
                    <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-4">You</label>
                    <textarea
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      placeholder="あなたの政治的関心や価値観について教えてください。例：『教育と環境問題を重視しています。消費税は低い方が良いと思います。』"
                      className="w-full h-40 p-6 bg-slate-50 border-2 border-slate-200 rounded-[24px] font-bold text-slate-700 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all resize-none"
                    />
                    <button
                      onClick={handleDiagnosis}
                      disabled={isAnalyzing || !userInput.trim()}
                      className="mt-8 w-full py-6 bg-indigo-600 text-white rounded-[32px] font-black text-xl hover:scale-105 disabled:bg-slate-300 transition-all shadow-lg"
                    >
                      {isAnalyzing ? '分析中...' : '診断を開始'}
                    </button>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-[40px] p-8">
                    <div className="flex gap-4">
                      <AlertCircle className="text-blue-600 flex-shrink-0" size={24} />
                      <p className="text-blue-700 font-bold">デモモード: AIによる自動分析機能です。実際のアルゴリズムを使用する場合は、Google Cloud認証情報を設定してください。</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="animate-in slide-in-from-bottom-12 duration-700 space-y-8">
                  <button
                    onClick={() => setDiagnosisResult(null)}
                    className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold transition-colors"
                  >
                    <ChevronRight className="rotate-180" size={20} />
                    もう一度診断する
                  </button>

                  <div className="space-y-4">
                    {diagnosisResult.scoredParties.map((party) => (
                      <div key={party.id} className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all group">
                        <div className="flex items-center justify-between gap-8">
                          <div className="flex-1">
                            <h3 className="text-2xl font-black text-slate-800 mb-2">{party.name}</h3>
                            <div className="w-full bg-slate-200 rounded-full h-3">
                              <div
                                className="bg-indigo-600 h-3 rounded-full transition-all"
                                style={{ width: `${party.matchRate}%` }}
                              />
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-black text-slate-400 uppercase tracking-widest">Match</div>
                            <div className="text-4xl font-black text-indigo-600">{party.matchRate}%</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Policies Page
  if (activeTab === 'policies') {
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
      <div className="flex min-h-screen text-slate-900 selection:bg-indigo-100 relative">
        <BackgroundDecorative />
        
        <aside className="w-24 border-r border-slate-200/40 flex flex-col items-center py-12 fixed h-full z-50 bg-white/50 backdrop-blur-2xl">
          <button onClick={() => setActiveTab('landing')} className="w-12 h-12 bg-indigo-600 rounded-2xl text-white flex items-center justify-center mb-12 hover:rotate-12 transition-transform shadow-lg shadow-indigo-200">
            <Sparkles size={24} />
          </button>
          <div className="space-y-8">
            <button onClick={() => setActiveTab('diagnosis')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'diagnosis' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <BarChart2 size={24} />
            </button>
            <button onClick={() => setActiveTab('policies')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'policies' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <Columns size={24} />
            </button>
            <button onClick={() => setActiveTab('candidates')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'candidates' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <Users size={24} />
            </button>
            <button onClick={() => setActiveTab('primary-source')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'primary-source' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <FileText size={24} />
            </button>
            <button onClick={() => setActiveTab('district')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'district' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <MapIcon size={24} />
            </button>
          </div>
        </aside>

        <main className="flex-1 ml-24 relative p-12 lg:p-24">
          <div className="max-w-5xl mx-auto">
            <div className="space-y-12">
              <div className="space-y-6">
                <h2 className="text-8xl font-black tracking-tighter leading-none text-slate-800">政策を、<br />比較する。</h2>
                <p className="text-slate-400 text-2xl font-medium italic pl-2 border-l-4 border-indigo-500/20">各政党の政策立場を視覚的に比較。</p>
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
                      <ChevronRight className="text-slate-300" size={28} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Candidates Page
  if (activeTab === 'candidates') {
    const [selectedCandidate, setSelectedCandidate] = useState(null);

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
      <div className="flex min-h-screen text-slate-900 selection:bg-indigo-100 relative">
        <BackgroundDecorative />
        
        <aside className="w-24 border-r border-slate-200/40 flex flex-col items-center py-12 fixed h-full z-50 bg-white/50 backdrop-blur-2xl">
          <button onClick={() => setActiveTab('landing')} className="w-12 h-12 bg-indigo-600 rounded-2xl text-white flex items-center justify-center mb-12 hover:rotate-12 transition-transform shadow-lg shadow-indigo-200">
            <Sparkles size={24} />
          </button>
          <div className="space-y-8">
            <button onClick={() => setActiveTab('diagnosis')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'diagnosis' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <BarChart2 size={24} />
            </button>
            <button onClick={() => setActiveTab('policies')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'policies' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <Columns size={24} />
            </button>
            <button onClick={() => setActiveTab('candidates')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'candidates' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <Users size={24} />
            </button>
            <button onClick={() => setActiveTab('primary-source')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'primary-source' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <FileText size={24} />
            </button>
            <button onClick={() => setActiveTab('district')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'district' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <MapIcon size={24} />
            </button>
          </div>
        </aside>

        <main className="flex-1 ml-24 relative p-12 lg:p-24">
          <div className="max-w-5xl mx-auto">
            {!selectedCandidate ? (
              <div className="space-y-12">
                <div className="space-y-6">
                  <h2 className="text-8xl font-black tracking-tighter leading-none text-slate-800">候補者を、<br />知る。</h2>
                  <p className="text-slate-400 text-2xl font-medium italic pl-2 border-l-4 border-indigo-500/20">顔と実績、SNS、活動実績を一つの画面に。</p>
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
                            <p className="text-slate-500 font-medium mb-4">{candidate.district}</p>
                            <p className="text-slate-600 text-sm">{candidate.biography}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-black text-slate-400 uppercase">Match</div>
                          <div className="text-4xl font-black text-indigo-600">{candidate.matchRate}%</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-12">
                <button
                  onClick={() => setSelectedCandidate(null)}
                  className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold"
                >
                  <ChevronRight className="rotate-180" size={20} />
                  候補者一覧に戻る
                </button>

                <div className="bg-white/80 backdrop-blur-3xl rounded-[60px] p-12 shadow-2xl border border-white">
                  <div className="flex items-start gap-12 mb-12">
                    <div className="text-9xl">{selectedCandidate.photo}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-4">
                        <h2 className="text-5xl font-black">{selectedCandidate.name}</h2>
                        <div className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full font-bold">{selectedCandidate.party}</div>
                      </div>
                      <p className="text-slate-500 text-2xl font-bold mb-8">{selectedCandidate.district}</p>
                      <div className="flex items-center gap-8">
                        <div className="text-center">
                          <div className="text-3xl font-black text-indigo-600">{selectedCandidate.matchRate}%</div>
                          <div className="text-sm text-slate-500 font-bold">相性度</div>
                        </div>
                        <div className="text-center">
                          <div className="text-3xl font-black text-slate-800">{selectedCandidate.parliamentarySessions}</div>
                          <div className="text-sm text-slate-500 font-bold">国会発言回数</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="border-t border-slate-200 pt-8">
                      <h3 className="text-xl font-black mb-4 uppercase tracking-widest text-xs text-slate-400">About</h3>
                      <p className="text-lg text-slate-700">{selectedCandidate.biography}</p>
                    </div>

                    <div className="border-t border-slate-200 pt-8">
                      <h3 className="text-xl font-black mb-4 uppercase tracking-widest text-xs text-slate-400">Activity</h3>
                      <p className="text-lg text-slate-700">{selectedCandidate.activitySummary}</p>
                    </div>

                    <div className="border-t border-slate-200 pt-8">
                      <h3 className="text-xl font-black mb-4 uppercase tracking-widest text-xs text-slate-400">Main Policies</h3>
                      <div className="flex flex-wrap gap-3">
                        {selectedCandidate.mainPolicies.map((policy, idx) => (
                          <div key={idx} className="px-5 py-3 bg-indigo-50 text-indigo-700 rounded-full font-bold">
                            {policy}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  // Primary Source Mode
  if (activeTab === 'primary-source') {
    const mockSources = [
      {
        id: 1,
        type: '国会議事録',
        date: '2024年3月15日',
        title: '子育て支援政策に関する一般質問',
        speaker: '田中太郎（自由民主党）',
        excerpt: '子育て世代への支援拡充は急務である。現在の施策では不十分であり...',
        link: 'https://kokkai.ndl.go.jp/'
      },
      {
        id: 2,
        type: '党政策文書',
        date: '2024年3月10日',
        title: '日本維新の会 2024年選挙公約',
        speaker: '日本維新の会',
        excerpt: '教育投資の大幅な拡充。我が党は教育の完全無償化と...',
        link: '#'
      },
      {
        id: 3,
        type: '政治資金報告',
        date: '2024年2月28日',
        title: '令和5年分 政治資金収支報告書',
        speaker: '鈴木次郎（立憲民主党）',
        excerpt: '政治資金収支報告書。透明性を重視し、全ての寄付を公開...',
        link: 'https://www.soumu.go.jp/senkyo/seiji_s/index.html'
      },
      {
        id: 4,
        type: '選挙公約',
        date: '2024年3月5日',
        title: '環境・気候変動対策の強化',
        speaker: '立憲民主党',
        excerpt: 'カーボンニュートラル実現に向けた取り組みを加速化...',
        link: '#'
      }
    ];

    return (
      <div className="flex min-h-screen text-slate-900 selection:bg-indigo-100 relative">
        <BackgroundDecorative />
        
        <aside className="w-24 border-r border-slate-200/40 flex flex-col items-center py-12 fixed h-full z-50 bg-white/50 backdrop-blur-2xl">
          <button onClick={() => setActiveTab('landing')} className="w-12 h-12 bg-indigo-600 rounded-2xl text-white flex items-center justify-center mb-12 hover:rotate-12 transition-transform shadow-lg shadow-indigo-200">
            <Sparkles size={24} />
          </button>
          <div className="space-y-8">
            <button onClick={() => setActiveTab('diagnosis')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'diagnosis' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <BarChart2 size={24} />
            </button>
            <button onClick={() => setActiveTab('policies')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'policies' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <Columns size={24} />
            </button>
            <button onClick={() => setActiveTab('candidates')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'candidates' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <Users size={24} />
            </button>
            <button onClick={() => setActiveTab('primary-source')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'primary-source' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <FileText size={24} />
            </button>
            <button onClick={() => setActiveTab('district')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'district' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <MapIcon size={24} />
            </button>
          </div>
        </aside>

        <main className="flex-1 ml-24 relative p-12 lg:p-24">
          <div className="max-w-5xl mx-auto">
            <div className="space-y-12">
              <div className="space-y-6">
                <h2 className="text-8xl font-black tracking-tighter leading-none text-slate-800">一次情報を、<br />読む。</h2>
                <p className="text-slate-400 text-2xl font-medium italic pl-2 border-l-4 border-indigo-500/20">国会議事録、政党公約、政治資金報告書。事実から判断しよう。</p>
              </div>

              <div className="space-y-4">
                {mockSources.map((source) => (
                  <a
                    key={source.id}
                    href={source.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all"
                  >
                    <div className="flex items-start gap-6">
                      <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 flex-shrink-0">
                        <FileText size={28} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <span className="text-xs font-black bg-slate-100 text-slate-700 px-3 py-1 rounded-full uppercase">{source.type}</span>
                          <span className="text-xs text-slate-400 font-bold">{source.date}</span>
                        </div>
                        <h3 className="text-xl font-black text-slate-800 mb-3 hover:text-indigo-600 transition-colors">
                          {source.title}
                        </h3>
                        <p className="text-slate-500 font-medium mb-4">{source.speaker}</p>
                        <p className="text-slate-600 line-clamp-2">{source.excerpt}</p>
                      </div>
                      <ExternalLink className="w-6 h-6 text-slate-300 flex-shrink-0 mt-2" />
                    </div>
                  </a>
                ))}
              </div>

              <div className="bg-gradient-to-br from-indigo-50 to-violet-50 rounded-[40px] p-12 border border-indigo-100">
                <h3 className="text-2xl font-black mb-4">情報源について</h3>
                <p className="text-slate-600 mb-6">
                  このセクションでは、公開されている一次情報へのリンクを提供しています。自分自身で情報を確認し、判断することが民主主義の基本です。
                </p>
                <div className="flex items-center gap-2 text-indigo-600 font-bold">
                  <Info size={20} />
                  <span>提供元のサイトで全文をご確認ください</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // District Detection Page
  if (activeTab === 'district') {
    const [locationData, setLocationData] = useState(null);
    const [isDetecting, setIsDetecting] = useState(false);

    const mockDistrictData = {
      'tokyo-1': {
        district: '東京都第1区',
        prefecture: '東京都',
        cities: ['千代田区', '中央区', '港区'],
        candidates: 3,
        competitiveness: '激戦区',
        votingPlaces: [
          { name: '千代田区役所', address: '千代田区九段南1-2-1', hours: '7:00 - 20:00' },
          { name: '中央区役所', address: '中央区築地1-1-1', hours: '7:00 - 20:00' }
        ]
      }
    };

    const handleLocationDetection = async () => {
      setIsDetecting(true);
      try {
        if (!navigator.geolocation) {
          alert('お使いのブラウザは位置情報に対応していません。');
          setIsDetecting(false);
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (position) => {
            setLocationData({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              address: '東京都千代田区永田町',
              district: 'tokyo-1'
            });
            setIsDetecting(false);
          },
          (err) => {
            alert('位置情報へのアクセスを許可してください。');
            setIsDetecting(false);
          }
        );
      } catch (err) {
        alert('位置情報の取得に失敗しました。');
        setIsDetecting(false);
      }
    };

    const districtInfo = locationData && mockDistrictData[locationData.district];

    return (
      <div className="flex min-h-screen text-slate-900 selection:bg-indigo-100 relative">
        <BackgroundDecorative />
        
        <aside className="w-24 border-r border-slate-200/40 flex flex-col items-center py-12 fixed h-full z-50 bg-white/50 backdrop-blur-2xl">
          <button onClick={() => setActiveTab('landing')} className="w-12 h-12 bg-indigo-600 rounded-2xl text-white flex items-center justify-center mb-12 hover:rotate-12 transition-transform shadow-lg shadow-indigo-200">
            <Sparkles size={24} />
          </button>
          <div className="space-y-8">
            <button onClick={() => setActiveTab('district')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'district' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <MapIcon size={24} />
            </button>
          </div>
        </aside>

        <main className="flex-1 ml-24 relative p-12 lg:p-24">
          <div className="max-w-5xl mx-auto">
            {!locationData ? (
              <div className="space-y-12 flex flex-col items-center justify-center min-h-screen">
                <div className="text-center space-y-6 max-w-2xl">
                  <h2 className="text-8xl font-black tracking-tighter leading-none text-slate-800">選挙区を、<br />判定する。</h2>
                  <p className="text-slate-400 text-2xl font-medium">位置情報から、あなたの選挙区と投票所をミリ単位で特定。</p>
                </div>

                <div className="relative group">
                  <div className="absolute -inset-2 bg-gradient-to-r from-indigo-500 to-rose-500 rounded-[64px] blur-2xl opacity-10 group-hover:opacity-20 transition-opacity"></div>
                  <div className="relative bg-white/70 backdrop-blur-3xl rounded-[60px] shadow-2xl p-12 border border-white">
                    <div className="flex flex-col items-center gap-8">
                      <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center">
                        <Navigation className={`text-indigo-600 ${isDetecting ? 'animate-spin' : ''}`} size={40} />
                      </div>
                      <button
                        onClick={handleLocationDetection}
                        disabled={isDetecting}
                        className="px-16 py-6 bg-indigo-600 text-white rounded-[32px] font-black text-2xl hover:scale-105 disabled:bg-slate-300 transition-all"
                      >
                        {isDetecting ? '検出中...' : '位置情報を共有'}
                      </button>
                      <p className="text-slate-400 font-bold text-sm">
                        プライバシーが保護されます。
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-12">
                <button
                  onClick={() => setLocationData(null)}
                  className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold"
                >
                  <ChevronRight className="rotate-180" size={20} />
                  位置情報を再取得
                </button>

                <div className="space-y-8">
                  <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white rounded-[60px] p-12 shadow-2xl">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                        <MapIcon size={32} />
                      </div>
                      <div>
                        <p className="text-indigo-200 text-sm uppercase font-black">Your District</p>
                        <h2 className="text-5xl font-black">{districtInfo?.district}</h2>
                      </div>
                    </div>
                    <p className="text-lg text-indigo-100">{locationData?.address}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white">
                      <h3 className="text-xs font-black text-slate-400 mb-4 uppercase">Coverage Area</h3>
                      <div className="space-y-3">
                        {districtInfo?.cities.map((city, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                            <span className="font-bold text-slate-700">{city}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white">
                      <h3 className="text-xs font-black text-slate-400 mb-4 uppercase">Election Info</h3>
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm text-slate-500 font-bold mb-1">候補者数</p>
                          <p className="text-3xl font-black text-slate-800">{districtInfo?.candidates}名</p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-500 font-bold mb-1">激戦度</p>
                          <p className="inline-block px-4 py-2 bg-rose-100 text-rose-700 rounded-full font-black">{districtInfo?.competitiveness}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/80 backdrop-blur-3xl rounded-[60px] p-12 shadow-2xl border border-white">
                    <h3 className="text-2xl font-black mb-8">投票所</h3>
                    <div className="space-y-6">
                      {districtInfo?.votingPlaces.map((place, idx) => (
                        <div key={idx} className="border-b border-slate-100 pb-6 last:border-0">
                          <h4 className="text-xl font-black text-slate-800 mb-3">{place.name}</h4>
                          <p className="text-slate-600 font-bold mb-2">{place.address}</p>
                          <div className="flex items-center gap-2 text-indigo-600 font-bold">
                            <Calendar size={18} />
                            <span>{place.hours}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button onClick={() => setActiveTab('candidates')} className="w-full py-8 bg-indigo-600 text-white rounded-[40px] font-black text-2xl hover:scale-105 shadow-2xl shadow-indigo-300 transition-all">
                    この選挙区の候補者を見る
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  // Landing Page
  return (
    <div className="min-h-screen text-slate-900 overflow-x-hidden selection:bg-indigo-100 relative">
      <BackgroundDecorative />
      
      <div className="max-w-6xl mx-auto px-6 lg:px-12">
        <header className="flex items-center justify-between py-8 sticky top-0 z-40 bg-white/50 backdrop-blur-2xl rounded-full px-8 my-4">
          <button onClick={() => setActiveTab('landing')} className="text-2xl font-black text-indigo-600 hover:scale-110 transition-transform">
            Vote Navi
          </button>
          <nav className="hidden md:flex gap-8">
            <button onClick={() => setActiveTab('diagnosis')} className="font-bold text-slate-600 hover:text-indigo-600 transition-colors">診断</button>
            <button onClick={() => setActiveTab('policies')} className="font-bold text-slate-600 hover:text-indigo-600 transition-colors">政策</button>
            <button onClick={() => setActiveTab('candidates')} className="font-bold text-slate-600 hover:text-indigo-600 transition-colors">候補者</button>
            <button onClick={() => setActiveTab('primary-source')} className="font-bold text-slate-600 hover:text-indigo-600 transition-colors">情報</button>
            <button onClick={() => setActiveTab('district')} className="font-bold text-slate-600 hover:text-indigo-600 transition-colors">選挙区</button>
          </nav>
        </header>

        <section className="py-24 space-y-12">
          <div className="space-y-8 text-center">
            <h1 className="text-8xl lg:text-9xl font-black tracking-tighter leading-none text-slate-900">
              民主主義を、<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
                シンプルに。
              </span>
            </h1>
            <p className="text-2xl text-slate-600 font-bold max-w-3xl mx-auto">
              選挙はあなたの「声」です。投票に必要なすべての情報を、ここに集約しました。
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: 'スタンス診断', description: 'AIが政治的価値観を分析', action: 'diagnosis', icon: '📊' },
              { title: '政策比較', description: '各政党の方針を視覚化', action: 'policies', icon: '⚖️' },
              { title: '候補者情報', description: '地区の候補者をチェック', action: 'candidates', icon: '👥' },
              { title: '一次情報', description: '公式資料を直接確認', action: 'primary-source', icon: '📄' },
              { title: '選挙区検索', description: '投票所をミリ単位で特定', action: 'district', icon: '📍' },
            ].map((feature, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab(feature.action)}
                className="group bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl hover:scale-105 transition-all text-left"
              >
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-2xl font-black text-slate-800 mb-2">{feature.title}</h3>
                <p className="text-slate-600 font-bold mb-6">{feature.description}</p>
                <div className="flex items-center gap-2 text-indigo-600 font-bold group-hover:gap-4 transition-all">
                  <span>はじめる</span>
                  <ChevronRight size={20} />
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="py-24 space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-6xl font-black tracking-tighter text-slate-900">
              なぜ Vote Navi なのか
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: '事実から判断', desc: 'AIによる分析と公開情報により、個人的な価値観をニュートラルに分析。' },
              { title: 'プライバシー重視', desc: '位置情報や診断結果は安全に管理され、ターゲティング広告には使用されません。' },
              { title: '若い世代のために', desc: '政治系SNSで踊らされない。自分の頭で考え、判断するための情報提供プラットフォーム。' },
            ].map((item, idx) => (
              <div key={idx} className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mb-6">
                  <Check className="text-indigo-600" size={24} />
                </div>
                <h3 className="text-2xl font-black text-slate-800 mb-4">{item.title}</h3>
                <p className="text-slate-600 font-medium leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="border-t border-slate-200 py-12 text-center text-slate-500">
          <p className="font-bold">Vote Navi 2026 © Your Democratic Voice</p>
        </footer>
      </div>
    </div>
  );
}
