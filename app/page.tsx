'use client';

import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously, signInWithCustomToken } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { 
  BarChart2, Bell, ChevronRight, ArrowRight, Sparkles, Navigation, 
  Activity, Fingerprint, Loader2, Menu, X, FileText,
  Eye, Users, Columns, MousePointer2, CheckCircle2, 
  ShieldCheck, Map as MapIcon, Calendar, Search, ExternalLink, Info
} from 'lucide-react';

// Firebase configuration - will be initialized in useEffect
let app;
let auth;
let db;

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyBSXot0R8EVkQ11tKS7vK952lw2v0McVqM",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "jissen-program02.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "jissen-program02",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "jissen-program02.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "364385597506",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:364385597506:web:a0ab33cd5b2a134a4e95db",
};

// Party Data
const initialParties = [
  {
    id: "ldp",
    name: "自由民主党",
    scores: { economy: 6, education: 5, security: 9, environment: 6, freedom: 4 },
    policy_summary: "自衛隊明記の改憲推進、段階的な教育無償化、賃上げ重視の成長戦略。"
  },
  {
    id: "jip",
    name: "日本維新の会",
    scores: { economy: 9, education: 10, security: 8, environment: 5, freedom: 7 },
    policy_summary: "教育の完全無償化を最優先。規制緩和と徹底した行財政改革を主張。"
  },
  {
    id: "cdp",
    name: "立憲民主党",
    scores: { economy: 4, education: 8, security: 3, environment: 9, freedom: 8 },
    policy_summary: "人への投資を重視。多様性を認め合う社会と、まっとうな政治の実現。"
  }
];

// Feature Detailed Data for Modals
const featureDetails = {
  district: {
    title: "選挙区自動判定システム",
    fullDescription: "GPSと最新の国土地理院データを組み合わせ、あなたが今立っている場所がどの選挙区に属するかを瞬時に判定します。区割りの変更や、複雑な『飛び地』にも完全対応。判定後は、その選挙区の候補者一覧へダイレクトにアクセス可能です。",
    features: ["リアルタイムGPS測位", "新旧区割りの自動照合", "期日前投票所への最短ルート検索"]
  },
  candidates: {
    title: "次世代候補者名鑑",
    fullDescription: "ポスターや選挙公報の枠を超え、候補者のデジタル活動を網羅的に可視化。過去の議会発言、SNSでの発信頻度、主要な支援団体、そしてAIによる活動スタイル分析をワンストップで確認できます。",
    features: ["国会発言データベース連携", "AIによる政策3行要約", "SNS公式アカウント集約"]
  },
  raw: {
    title: "一次情報（Raw Source）モード",
    fullDescription: "情報のバイアスを極限まで排除するための、上級者向けモードです。メディアによる要約を一切通さず、官報や政党が発行した原文、国会の生中継アーカイブにのみ焦点を当てます。AIは翻訳と用語解説の補助のみを行い、解釈はあなたに委ねられます。",
    features: ["マニフェスト原文ビューア", "国会中継タイムスタンプ検索", "用語解説ポップアップ"]
  },
  dashboard: {
    title: "政策比較ダッシュボード",
    fullDescription: "各党の複雑な公約を独自の多次元アルゴリズムで解析。経済、教育、安保、環境、個人の自由といった共通の軸で数値を算出し、マトリックス形式で比較します。主観を排し、純粋な『データ』として各党のスタンスを比較できます。",
    features: ["5軸レーダーチャート比較", "政策分野別マッチングランキング", "時系列での公約変化追跡"]
  },
  stance: {
    title: "AIスタンス診断（Value Fingerprint）",
    fullDescription: "既存の『はい/いいえ』で答える診断とは異なり、あなたの自然な言葉をAIが深く読み取ります。日々のニュースへの感想や、理想の社会像を語るだけで、あなたの深層にある政治的価値観を抽出し、相性の良い政党や候補者を提案します。",
    features: ["自然言語処理による深層分析", "パーソナライズされた政策リコメンド", "匿名性の高いプライベート診断"]
  },
  reminder: {
    title: "スマート投票リマインダー",
    fullDescription: "投票日を忘れることはもうありません。お住まいの地域の投票日、期日前投票の開始、空いている時間帯の予測、そして投票に行くことで社会がどう変わるかのシミュレーションをパーソナライズして配信。一票の価値を最大化します。",
    features: ["混雑予測カレンダー", "激戦区アラート通知", "投票完了スタンプ（記念デジタルアート）"]
  }
};

const App = () => {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('landing');
  const [selectedFeature, setSelectedFeature] = useState(null); // For Modal
  const [userInput, setUserInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState(null);
  const [parties, setParties] = useState(initialParties);

  useEffect(() => {
    const initFirebaseAndAuth = async () => {
      try {
        // Initialize Firebase only once
        if (!app) {
          app = initializeApp(firebaseConfig);
          auth = getAuth(app);
          db = getFirestore(app);
        }

        // Initialize auth
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) { console.error("Auth Error:", error); }
    };
    initFirebaseAndAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  const handleDiagnosis = async () => {
    if (!userInput.trim()) return;
    setIsAnalyzing(true);
    
    try {
      const response = await fetch('/api/diagnosis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userInput })
      });
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }
      
      const { userScores } = await response.json();
      
      const scoredParties = parties.map(party => {
        let dist = 0;
        Object.keys(userScores).forEach(k => dist += Math.pow(userScores[k] - (party.scores[k] || 5), 2));
        const matchRate = Math.max(0, Math.min(100, Math.round((1 - Math.sqrt(dist) / Math.sqrt(81 * 5)) * 100)));
        return { ...party, matchRate };
      }).sort((a, b) => b.matchRate - a.matchRate);

      setDiagnosisResult({ userScores, scoredParties });
      setIsAnalyzing(false);
    } catch (error) {
      console.error('Diagnosis error:', error);
      setIsAnalyzing(false);
      alert('診断に失敗しました。もう一度お試しください。');
    }
  };

  // -------------------------------------------------------------------------
  // Feature Detailed Modal
  // -------------------------------------------------------------------------
  const FeatureModal = () => {
    if (!selectedFeature) return null;
    const detail = featureDetails[selectedFeature];
    
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xl" onClick={() => setSelectedFeature(null)}></div>
        <div className="relative w-full max-w-2xl bg-white rounded-[48px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
          <div className="p-12 space-y-8">
            <div className="flex justify-between items-start">
               <div className="space-y-2">
                 <div className="inline-block px-3 py-1 bg-indigo-100 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest">Detail View</div>
                 <h4 className="text-4xl font-black tracking-tighter text-slate-900">{detail.title}</h4>
               </div>
               <button onClick={() => setSelectedFeature(null)} className="p-4 hover:bg-slate-100 rounded-full transition-colors"><X /></button>
            </div>
            
            <p className="text-xl text-slate-500 font-medium leading-relaxed">
              {detail.fullDescription}
            </p>

            <div className="space-y-4">
              <div className="text-xs font-black text-slate-300 uppercase tracking-widest flex items-center gap-2">
                <CheckCircle2 size={14} className="text-indigo-600" /> Key Features
              </div>
              <div className="grid grid-cols-1 gap-3">
                {detail.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100 font-bold text-slate-700">
                    <span className="w-6 h-6 bg-white rounded-lg flex items-center justify-center text-indigo-600 text-xs shadow-sm">{i+1}</span>
                    {f}
                  </div>
                ))}
              </div>
            </div>

            <button 
              onClick={() => {
                setSelectedFeature(null);
                if (selectedFeature === 'stance') setActiveTab('diagnosis');
              }}
              className="w-full py-6 bg-indigo-600 text-white rounded-3xl font-black text-xl hover:scale-[1.02] transition-all shadow-xl shadow-indigo-200"
            >
              {selectedFeature === 'stance' ? '診断を試してみる' : 'この機能を利用する'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const FeatureShowcase = ({ id, badge, title, subtitle, description, visual, buttonText, reverse = false }) => (
    <div className={`flex flex-col ${reverse ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-12 lg:gap-24 py-24 border-b border-slate-100 last:border-0`}>
      <div className="flex-1 space-y-8 animate-in fade-in slide-in-from-bottom duration-700">
        <div className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest italic">
          {badge}
        </div>
        <div className="space-y-4">
          <h3 className="text-5xl lg:text-6xl font-black tracking-tighter leading-none">{title}</h3>
          <p className="text-xl font-bold text-indigo-600 italic">{subtitle}</p>
        </div>
        <p className="text-slate-500 text-xl leading-relaxed font-medium max-w-xl">
          {description}
        </p>
        <button 
          onClick={() => setSelectedFeature(id)}
          className="group flex items-center gap-3 bg-white border-2 border-slate-900 px-8 py-4 rounded-full font-black text-lg hover:bg-slate-900 hover:text-white transition-all"
        >
          {buttonText || "詳しく見る"} <ArrowRight className="group-hover:translate-x-2 transition-transform" />
        </button>
      </div>
      <div className="flex-1 w-full max-w-2xl aspect-[1.2/1] relative">
        <div className="absolute inset-0 bg-indigo-500/5 blur-[100px] -z-10"></div>
        {visual}
      </div>
    </div>
  );

  const BackgroundDecorative = () => (
    <div className="fixed inset-0 -z-50 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-white"></div>
      <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_80%_20%,_rgba(99,102,241,0.05)_0%,_rgba(255,255,255,0)_50%)]"></div>
      <div className="absolute bottom-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_80%,_rgba(244,63,94,0.05)_0%,_rgba(255,255,255,0)_50%)]"></div>
    </div>
  );

  // -------------------------------------------------------------------------
  // Feature HUB Page (Full Space Usage)
  // -------------------------------------------------------------------------
  if (activeTab === 'onboarding') {
    return (
      <div className="min-h-screen text-slate-900 bg-white selection:bg-indigo-100 relative">
        <BackgroundDecorative />
        <FeatureModal />
        
        {/* Navigation Bar */}
        <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2" onClick={() => setActiveTab('landing')} style={{cursor: 'pointer'}}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white"><Sparkles size={18} /></div>
            <span className="font-black text-xl tracking-tighter uppercase italic">Vote Navi 2026</span>
          </div>
          <button onClick={() => setActiveTab('landing')} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={24} /></button>
        </nav>

        <div className="max-w-7xl mx-auto px-6 pt-32 pb-64">
          <header className="mb-32 space-y-6">
             <div className="inline-block px-4 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-black tracking-widest uppercase">Feature Catalog</div>
             <h2 className="text-[10vw] font-black tracking-tighter leading-[0.85] text-slate-900">
                A NEW<br />STANDARD.
             </h2>
             <p className="text-2xl text-slate-400 font-bold max-w-2xl leading-relaxed italic">
                政治を「遠いもの」から「自分事」へ。AIとデータが実現する、次世代の選挙体験。
             </p>
          </header>

          <div className="space-y-12">
            <FeatureShowcase 
              id="district"
              badge="01. Auto Mapping"
              title="選挙区判定"
              subtitle="迷うことなく、あなたの街の政治へ。"
              description="位置情報から現在の選挙区をミリ単位で特定。飛び地の多い選挙区でも、AIが正確にマッピングします。最寄りの期日前投票所へのルート案内も完備。"
              visual={
                <div className="w-full h-full bg-slate-900 rounded-[60px] p-8 shadow-2xl relative overflow-hidden flex flex-col">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 blur-3xl rounded-full"></div>
                  <div className="flex justify-between items-start mb-8">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white"><MapIcon size={24} /></div>
                      <div>
                        <div className="text-[10px] text-indigo-400 font-black tracking-widest uppercase">Location Detected</div>
                        <div className="text-lg font-black text-white">東京都千代田区永田町</div>
                      </div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl text-white text-[10px] font-bold">Signal: Strong</div>
                  </div>
                  <div className="flex-1 bg-slate-800/50 rounded-[40px] border border-white/10 p-6 flex flex-col justify-center items-center relative">
                    <div className="absolute w-32 h-32 border-2 border-indigo-500/30 rounded-full animate-ping"></div>
                    <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-[0_0_30px_rgba(79,70,229,0.5)] z-10"><Navigation size={32} /></div>
                    <div className="mt-8 text-center space-y-2">
                      <div className="text-indigo-400 font-black text-sm uppercase">Matching District...</div>
                      <div className="text-white text-3xl font-black tracking-tighter">東京 第1区</div>
                    </div>
                  </div>
                </div>
              }
            />

            <FeatureShowcase 
              id="candidates"
              badge="02. Candidates Hub"
              title="候補者一覧"
              subtitle="顔と実績、SNSを一つの画面に集約。"
              description="ポスターだけでは分からない、候補者の「今」を知る。過去の国会での発言回数や、SNSでの主要な主張、AIによる活動実績の3行要約を提供します。"
              reverse={true}
              visual={
                <div className="w-full h-full bg-white rounded-[60px] p-8 shadow-2xl border border-slate-100 flex flex-col gap-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="font-black text-xl uppercase tracking-tighter">Candidates (3)</div>
                    <Search size={20} className="text-slate-300" />
                  </div>
                  {[1, 2].map((i) => (
                    <div key={i} className={`p-6 rounded-[32px] border ${i === 1 ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-100 bg-white'} flex gap-6 items-center hover:scale-[1.02] transition-all`}>
                      <div className="w-20 h-20 bg-slate-200 rounded-2xl overflow-hidden relative">
                         <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent"></div>
                         <Users className="absolute bottom-2 right-2 text-white/50" size={16} />
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="h-5 w-32 bg-slate-900 rounded"></div>
                          <div className="px-3 py-1 bg-slate-100 rounded-full text-[8px] font-black uppercase">現職</div>
                        </div>
                        <div className="h-3 w-20 bg-indigo-400 rounded"></div>
                        <div className="space-y-1 pt-2">
                          <div className="h-2 w-full bg-slate-200 rounded"></div>
                          <div className="h-2 w-2/3 bg-slate-100 rounded"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="mt-auto text-center font-black text-[10px] text-indigo-600 uppercase tracking-widest animate-pulse">Scroll for more details</div>
                </div>
              }
            />

            <FeatureShowcase 
              id="raw"
              badge="03. Raw Source Mode"
              title="一次情報モード"
              subtitle="解釈を捨て、事実を読み解く。"
              description="マスコミのフィルターを排し、候補者の生の声と公約原文のみを表示。AIは「解説」ではなく、長大な議事録の「抽出」のみを行い、判断の主体をユーザーに戻します。"
              visual={
                <div className="w-full h-full bg-emerald-950 rounded-[60px] p-10 shadow-2xl relative overflow-hidden">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="px-4 py-2 bg-emerald-500 rounded-xl text-emerald-950 font-black text-xs uppercase italic tracking-widest">Raw Source Enabled</div>
                    <Eye size={20} className="text-emerald-400" />
                  </div>
                  <div className="space-y-6 font-mono">
                    <div className="space-y-3">
                      <div className="flex gap-4">
                        <span className="text-emerald-500/50">[00:42:15]</span>
                        <div className="h-3 flex-1 bg-emerald-500/20 rounded"></div>
                      </div>
                      <div className="flex gap-4">
                        <span className="text-emerald-500/50">[00:42:20]</span>
                        <div className="h-3 w-[85%] bg-emerald-500/40 rounded"></div>
                      </div>
                    </div>
                    <div className="p-6 bg-emerald-900/30 rounded-3xl border border-emerald-500/20 space-y-4">
                      <div className="flex items-center gap-2">
                         <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                         <div className="text-[10px] text-emerald-400 font-bold uppercase">Official Manifesto Extract</div>
                      </div>
                      <div className="h-3 w-full bg-white/10 rounded"></div>
                      <div className="h-3 w-3/4 bg-white/10 rounded"></div>
                    </div>
                  </div>
                </div>
              }
            />

            <FeatureShowcase 
              id="dashboard"
              badge="04. Policy Comparison"
              title="政策ダッシュボード"
              subtitle="複雑な公約を、一目瞭然のスコアに。"
              description="各党が掲げる政策を、「経済」「福祉」「環境」など共通の指標で数値化。主観を廃したデータドリブンな比較が可能になります。"
              reverse={true}
              visual={
                <div className="w-full h-full bg-white rounded-[60px] p-8 shadow-2xl border border-slate-100 flex flex-col">
                  <div className="flex justify-between items-center mb-10">
                    <h4 className="font-black text-2xl tracking-tighter">Policy Comparison</h4>
                    <div className="flex gap-2">
                      <div className="w-3 h-3 bg-indigo-600 rounded-full"></div>
                      <div className="w-3 h-3 bg-rose-400 rounded-full"></div>
                      <div className="w-3 h-3 bg-emerald-400 rounded-full"></div>
                    </div>
                  </div>
                  <div className="flex-1 space-y-8">
                    {['Economy', 'Defense', 'Education'].map((item, idx) => (
                      <div key={item} className="space-y-3">
                        <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">{item}</div>
                        <div className="grid grid-cols-3 gap-4 h-12">
                          <div className={`rounded-xl bg-indigo-600 transition-all duration-1000`} style={{ width: `${80-idx*15}%` }}></div>
                          <div className={`rounded-xl bg-rose-400 transition-all duration-1000`} style={{ width: `${40+idx*20}%` }}></div>
                          <div className={`rounded-xl bg-emerald-400 transition-all duration-1000`} style={{ width: `${60+idx*10}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              }
            />

            <FeatureShowcase 
              id="stance"
              badge="05. Stance Diagnosis"
              title="スタンス診断"
              subtitle="あなたの「本音」を、AIが可視化する。"
              description="ニュースに対する率直な感想や、理想の社会像を語るだけで、あなたの政治的な立ち位置を多次元的に分析。最も相性の良い政党をリコメンドします。"
              visual={
                <div className="w-full h-full bg-indigo-600 rounded-[60px] p-10 shadow-2xl flex flex-col justify-between text-white relative overflow-hidden">
                  <div className="absolute -top-24 -right-24 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
                  <div className="space-y-6">
                    <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center text-indigo-600 shadow-xl"><Fingerprint size={32} /></div>
                    <h4 className="text-3xl font-black tracking-tighter leading-none">Diagnostic Analysis</h4>
                    <div className="h-1 w-20 bg-white/40 rounded-full"></div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-xl rounded-[40px] p-8 border border-white/20">
                    <div className="flex justify-between items-center mb-6">
                      <span className="text-[10px] font-black uppercase tracking-widest">Value Radar</span>
                      <Activity size={16} className="text-indigo-200" />
                    </div>
                    <div className="flex items-center justify-center py-4">
                      <div className="w-32 h-32 border-2 border-white/20 rounded-full flex items-center justify-center relative">
                         <div className="absolute inset-2 border border-white/40 rounded-full animate-pulse"></div>
                         <div className="w-4 h-4 bg-white rounded-full shadow-[0_0_20px_white]"></div>
                         <div className="absolute top-0 text-[8px] font-black uppercase">Conservative</div>
                         <div className="absolute bottom-0 text-[8px] font-black uppercase">Liberal</div>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setSelectedFeature('stance')} className="w-full py-5 bg-white text-indigo-600 rounded-3xl font-black text-lg shadow-xl hover:scale-105 transition-all">診断を開始する</button>
                </div>
              }
            />

            <FeatureShowcase 
              id="reminder"
              badge="06. Smart Reminder"
              title="投票日通知"
              subtitle="一票を、忘れない仕組み。"
              description="投票日当日だけでなく、期日前投票の開始や、あなたの居住地で「一票が重くなる」激戦区情報などをパーソナライズして通知。民主主義をあなたの習慣にします。"
              reverse={true}
              visual={
                <div className="w-full h-full bg-rose-50 rounded-[60px] p-10 shadow-2xl border border-rose-100 flex flex-col items-center justify-center text-center">
                  <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-xl border border-rose-100 mb-8 relative">
                    <Bell size={48} className="text-rose-500 animate-bounce" />
                    <div className="absolute -top-2 -right-2 w-10 h-10 bg-rose-600 rounded-full border-4 border-rose-50 flex items-center justify-center text-white font-black text-xs">!</div>
                  </div>
                  <div className="space-y-4">
                    <div className="text-rose-950 text-4xl font-black tracking-tighter italic">VOTE IN 3 DAYS</div>
                    <p className="text-rose-600/70 font-bold max-w-xs">
                       期日前投票がスタートしました。<br />最寄りの「千代田区役所」は夜20時まで。
                    </p>
                  </div>
                </div>
              }
            />
          </div>

          <div className="mt-64 text-center space-y-12">
             <div className="h-20 w-px bg-slate-200 mx-auto"></div>
             <h3 className="text-5xl font-black tracking-tighter">準備はできましたか？</h3>
             <button onClick={() => setActiveTab('diagnosis')} className="px-16 py-8 bg-indigo-600 text-white rounded-full font-black text-2xl hover:scale-110 shadow-2xl shadow-indigo-200 transition-all">今すぐ体験する</button>
          </div>
        </div>
      </div>
    );
  }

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
            <button onClick={() => setActiveTab('onboarding')} className="p-4 rounded-2xl text-slate-400 hover:text-indigo-600 transition-all bg-white/80 border border-transparent hover:border-indigo-100 shadow-md">
              <Menu size={24} />
            </button>
            <button onClick={() => setActiveTab('diagnosis')} className={`p-4 rounded-2xl transition-all border ${activeTab === 'diagnosis' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-300 border-indigo-600' : 'text-slate-400 bg-white/80 border-transparent hover:border-slate-200'}`}>
              <BarChart2 size={24} />
            </button>
          </div>
        </aside>

        <main className="flex-1 ml-24 relative p-12 lg:p-24">
           <div className="max-w-5xl mx-auto">
              {!diagnosisResult ? (
                 <div className="space-y-16">
                    <div className="space-y-6">
                       <h2 className="text-8xl font-black tracking-tighter leading-none text-slate-800">本音を、<br />AIで分析。</h2>
                       <p className="text-slate-400 text-2xl font-medium italic pl-2 border-l-4 border-indigo-500/20">「こうなってほしい」という思いを、自由に。</p>
                    </div>

                    <div className="relative group">
                       <div className="absolute -inset-2 bg-gradient-to-r from-indigo-500 to-rose-500 rounded-[64px] blur-2xl opacity-10 group-hover:opacity-20 transition-opacity"></div>
                       <div className="relative bg-white/70 backdrop-blur-3xl rounded-[60px] shadow-2xl p-12 border border-white">
                       <textarea 
                          className="w-full h-80 text-3xl font-bold bg-transparent outline-none placeholder:text-slate-200 resize-none leading-relaxed text-slate-700"
                          placeholder="例：もっと子育て世代への支援を増やしてほしい..."
                          value={userInput}
                          onChange={(e) => setUserInput(e.target.value)}
                       />
                       <div className="flex justify-between items-center mt-12">
                          <div className="flex items-center gap-3 opacity-40">
                             <ShieldCheck size={20} />
                             <span className="text-[10px] font-black uppercase tracking-widest">Privacy Protected AI</span>
                          </div>
                          <button 
                             onClick={handleDiagnosis}
                             disabled={isAnalyzing || !userInput.trim()}
                             className="px-20 py-7 bg-indigo-600 text-white rounded-[32px] font-black text-2xl flex items-center gap-4 hover:scale-105 active:scale-95 disabled:bg-slate-200 shadow-2xl shadow-indigo-300"
                          >
                             {isAnalyzing ? <Loader2 className="animate-spin" size={32} /> : <Fingerprint size={32} />}
                             {isAnalyzing ? "ANALYZING..." : "解析を実行"}
                          </button>
                       </div>
                       </div>
                    </div>
                 </div>
              ) : (
                 <div className="space-y-12 animate-in slide-in-from-bottom-12 duration-700">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                       <div className="lg:col-span-2 bg-white/80 backdrop-blur-3xl rounded-[60px] p-12 shadow-2xl border border-white">
                          <h3 className="text-xs font-black text-slate-400 mb-10 uppercase tracking-[0.4em] flex items-center gap-2">
                             <Activity size={16} /> Analysis Report
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-12">
                             {Object.entries(diagnosisResult.userScores).map(([key, val]) => (
                                <div key={key}>
                                   <div className="flex justify-between text-[11px] font-black mb-4 text-slate-400 uppercase tracking-widest">
                                      <span>{key}</span>
                                      <span className="text-indigo-600">{val}/10</span>
                                   </div>
                                   <div className="h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-50">
                                      <div className="h-full bg-indigo-500 rounded-full transition-all duration-1000" style={{ width: `${val * 10}%` }}></div>
                                   </div>
                                </div>
                             ))}
                          </div>
                       </div>

                       <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white rounded-[60px] p-12 flex flex-col justify-between shadow-2xl">
                          <div>
                             <span className="text-[11px] font-black uppercase tracking-widest opacity-60">Best Match</span>
                             <div className="text-[100px] font-black my-4 tracking-tighter leading-none">{diagnosisResult.scoredParties[0].matchRate}<span className="text-3xl opacity-40">%</span></div>
                             <div className="text-3xl font-black mb-8 tracking-tight">{diagnosisResult.scoredParties[0].name}</div>
                          </div>
                          <p className="text-lg font-medium opacity-90 italic border-t border-white/20 pt-8">「{diagnosisResult.scoredParties[0].policy_summary}」</p>
                       </div>
                    </div>

                    <div className="bg-white/80 backdrop-blur-3xl rounded-[60px] p-12 shadow-2xl border border-white">
                       <h3 className="text-xs font-black text-slate-400 mb-10 uppercase tracking-[0.4em]">Party Match Ranking</h3>
                       <div className="space-y-6">
                          {diagnosisResult.scoredParties.map((p, i) => (
                             <div key={p.id} className="flex items-center gap-12 p-10 bg-white/50 rounded-[48px] hover:bg-white hover:shadow-2xl transition-all group border border-transparent hover:border-indigo-100">
                                <div className="text-7xl font-black text-slate-100 italic transition-colors group-hover:text-indigo-200">{i + 1}</div>
                                <div className="flex-1">
                                   <div className="flex justify-between items-end mb-5">
                                      <span className="text-3xl font-black text-slate-800">{p.name}</span>
                                      <span className="font-black text-3xl text-indigo-600">{p.matchRate}%</span>
                                   </div>
                                   <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                                      <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${p.matchRate}%` }}></div>
                                   </div>
                                </div>
                             </div>
                          ))}
                       </div>
                       <button onClick={() => {setDiagnosisResult(null); setUserInput('');}} className="mt-16 w-full text-slate-400 font-black hover:text-indigo-600 transition-all uppercase tracking-widest text-sm flex items-center justify-center gap-4 py-8 rounded-[40px] border border-transparent hover:border-indigo-100">
                          <ArrowRight className="rotate-180" size={20} /> Reset & Start New Analysis
                       </button>
                    </div>
                 </div>
              )}
           </div>
        </main>
      </div>
    );
  }

  // Policy Comparison Page
  if (activeTab === 'policies') {
    const [selectedCategory, setSelectedCategory] = React.useState('all');
    
    const policyCategories = {
      all: { name: 'すべて', color: 'bg-slate-100' },
      economy: { name: '経済', color: 'bg-blue-100' },
      education: { name: '教育', color: 'bg-green-100' },
      security: { name: '安全保障', color: 'bg-red-100' },
      environment: { name: '環境', color: 'bg-emerald-100' }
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
          </div>
        </aside>

        <main className="flex-1 ml-24 relative p-12 lg:p-24">
          <div className="max-w-5xl mx-auto">
            <div className="space-y-12">
              <div className="space-y-6">
                <h2 className="text-8xl font-black tracking-tighter leading-none text-slate-800">政策を、<br />比較する。</h2>
                <p className="text-slate-400 text-2xl font-medium italic pl-2 border-l-4 border-indigo-500/20">各政党の政策立場を視覚的に比較。あなたと相性の良い政党が見つかる。</p>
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
                  <div key={idx} className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all group">
                    <div className="flex items-start justify-between gap-8">
                      <div className="flex-1">
                        <div className="text-sm font-black text-indigo-600 uppercase tracking-widest mb-2">{item.party}</div>
                        <h4 className="text-2xl font-black text-slate-800 mb-4">{item.policy}</h4>
                        <div className="inline-block px-4 py-2 bg-slate-100 rounded-full text-sm font-bold text-slate-700">{item.stance}</div>
                      </div>
                      <ChevronRight className="text-slate-300 group-hover:text-indigo-600 transition-colors" size={28} />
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
    const [selectedCandidate, setSelectedCandidate] = React.useState(null);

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
        activitySummary: '医療・福祉分野での国会発言が多く、特に高齢者医療制度の改革を推進。党内では文教部会の幹部として教育政策に携わっている。'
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
        activitySummary: '新進気鋭の政治家として、既得権益の打破と教育政策改革で注目を集めている。SNSでの発信も積極的で、若い有権者からの支持が厚い。'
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
        activitySummary: '環境問題と労働政策での専門家として知られ、国会での質問も多い。労働組合との連携も強く、勤労者層からの支持基盤がある。'
      }
    ];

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
                      className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all cursor-pointer group"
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
                            <p className="text-slate-600 text-sm leading-relaxed max-w-md">{candidate.biography}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-black text-slate-400 uppercase tracking-widest mb-2">Match</div>
                          <div className="text-4xl font-black text-indigo-600">{candidate.matchRate}<span className="text-xl opacity-40">%</span></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-12 animate-in slide-in-from-bottom-12 duration-700">
                <button
                  onClick={() => setSelectedCandidate(null)}
                  className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold transition-colors"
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
                        <div className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full font-bold text-lg">{selectedCandidate.party}</div>
                      </div>
                      <p className="text-slate-500 text-2xl font-bold mb-2">{selectedCandidate.district}</p>
                      <p className="text-slate-400 text-lg mb-8">{selectedCandidate.age}歳 • 衆議院議員（{Math.floor(selectedCandidate.parliamentarySessions / 50)}期）</p>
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
                      <h3 className="text-xl font-black mb-4 uppercase tracking-widest text-xs text-slate-400">About</h3>
                      <p className="text-lg text-slate-700 leading-relaxed">{selectedCandidate.biography}</p>
                    </div>

                    <div className="border-t border-slate-200 pt-8">
                      <h3 className="text-xl font-black mb-4 uppercase tracking-widest text-xs text-slate-400">Activity Summary</h3>
                      <p className="text-lg text-slate-700 leading-relaxed">{selectedCandidate.activitySummary}</p>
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

                    <div className="border-t border-slate-200 pt-8">
                      <h3 className="text-xl font-black mb-4 uppercase tracking-widest text-xs text-slate-400">Social Media</h3>
                      <div className="flex gap-4">
                        <a href="#" className="flex items-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 rounded-full font-bold transition-all">
                          𝕏 {selectedCandidate.socialMedia.twitter}
                        </a>
                        <a href="#" className="flex items-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 rounded-full font-bold transition-all">
                          f {selectedCandidate.socialMedia.facebook}
                        </a>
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
    const [selectedSource, setSelectedSource] = React.useState(null);

    const mockSources = [
      {
        id: 1,
        type: '国会議事録',
        date: '2024年3月15日',
        title: '子育て支援政策に関する一般質問',
        speaker: '田中太郎（自由民主党）',
        excerpt: '〇田中太郎議員 子育て世代への支援拡充は急務である。現在の施策では不十分であり、以下の点について大臣の見解を求める...',
        link: 'https://kokkai.ndl.go.jp/',
        icon: FileText
      },
      {
        id: 2,
        type: '党政策文書',
        date: '2024年3月10日',
        title: '日本維新の会 2024年選挙公約',
        speaker: '日本維新の会',
        excerpt: '教育投資の大幅な拡充。我が党は教育の完全無償化と、デジタル教育への投資を公約する...',
        link: '#',
        icon: Eye
      },
      {
        id: 3,
        type: '政治資金報告',
        date: '2024年2月28日',
        title: '令和5年分 政治資金収支報告書',
        speaker: '鈴木次郎（立憲民主党）',
        excerpt: '政治資金収支報告書。透明性を重視し、全ての寄付を公開しております...',
        link: 'https://www.soumu.go.jp/senkyo/seiji_s/index.html',
        icon: FileText
      },
      {
        id: 4,
        type: '選挙公約',
        date: '2024年3月5日',
        title: '環境・気候変動対策の強化',
        speaker: '立憲民主党',
        excerpt: 'カーボンニュートラル実現に向けた取り組みを加速化。2030年までに温室効果ガスを46%削減...',
        link: '#',
        icon: FileText
      }
    ];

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
                          <p className="text-slate-500 font-medium mb-4">{source.speaker}</p>
                          <p className="text-slate-600 line-clamp-2 leading-relaxed">{source.excerpt}</p>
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
    const [locationData, setLocationData] = React.useState(null);
    const [isDetecting, setIsDetecting] = React.useState(false);
    const [error, setError] = React.useState(null);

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
      setError(null);
      try {
        if (!navigator.geolocation) {
          setError('お使いのブラウザは位置情報に対応していません。');
          setIsDetecting(false);
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            // Mock district detection based on coordinates
            setLocationData({
              latitude,
              longitude,
              address: '東京都千代田区永田町',
              district: 'tokyo-1'
            });
            setIsDetecting(false);
          },
          (err) => {
            setError('位置情報へのアクセスを許可してください。');
            setIsDetecting(false);
          }
        );
      } catch (err) {
        setError('位置情報の取得に失敗しました。');
        setIsDetecting(false);
      }
    };

    const districtInfo = locationData && mockDistrictData[locationData.district];

    return (
      <div className="flex min-h-screen text-slate-900 selection:bg-indigo-100 relative">
        <BackgroundDecorative />
        
        {/* Sidebar */}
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
                  <button
                    onClick={handleLocationDetection}
                    disabled={isDetecting}
                    className="relative bg-white/70 backdrop-blur-3xl rounded-[60px] shadow-2xl p-12 border border-white hover:shadow-2xl transition-all"
                  >
                    <div className="flex flex-col items-center gap-8">
                      <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center">
                        <Navigation className={`text-indigo-600 ${isDetecting ? 'animate-spin' : ''}`} size={40} />
                      </div>
                      <button
                        onClick={handleLocationDetection}
                        disabled={isDetecting}
                        className="px-16 py-6 bg-indigo-600 text-white rounded-[32px] font-black text-2xl hover:scale-105 disabled:bg-slate-300 transition-all"
                      >
                        {isDetecting ? '検��中...' : '位置情報を共有'}
                      </button>
                      <p className="text-slate-400 font-bold text-sm">
                        プライバシーが保護されます。<br />
                        位置情報は診断・投票所検索にのみ使用されます。
                      </p>
                    </div>
                  </button>
                </div>

                {error && (
                  <div className="w-full max-w-2xl bg-red-50 border border-red-200 rounded-[40px] p-8">
                    <p className="text-red-700 font-bold text-center">{error}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-12 animate-in slide-in-from-bottom-12 duration-700">
                <button
                  onClick={() => {
                    setLocationData(null);
                    setError(null);
                  }}
                  className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold transition-colors"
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
                        <p className="text-indigo-200 text-sm uppercase tracking-widest font-black">Your District</p>
                        <h2 className="text-5xl font-black tracking-tighter">{districtInfo?.district}</h2>
                      </div>
                    </div>
                    <p className="text-lg text-indigo-100 opacity-90">{locationData?.address}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white">
                      <h3 className="text-xs font-black text-slate-400 mb-4 uppercase tracking-[0.4em]">Coverage Area</h3>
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
                      <h3 className="text-xs font-black text-slate-400 mb-4 uppercase tracking-[0.4em]">Election Info</h3>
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

  // Landing Page Default
  return (
    <div className="min-h-screen text-slate-900 overflow-x-hidden selection:bg-indigo-100 relative">
      <BackgroundDecorative />

      <section className="h-screen flex flex-col items-center justify-center p-6 text-center relative z-10">
        <nav className="absolute top-0 w-full p-8 flex justify-between items-center max-w-7xl">
          <div className="flex items-center gap-2" onClick={() => setActiveTab('landing')} style={{cursor: 'pointer'}}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg"><Sparkles size={18} /></div>
            <span className="font-black text-xl tracking-tighter uppercase italic">Vote Navi 2026</span>
          </div>
          <button onClick={() => setActiveTab('onboarding')} className="bg-slate-900 text-white px-6 py-2.5 rounded-full font-bold text-sm hover:scale-105 transition-all shadow-xl">メニューへ</button>
        </nav>

        <h1 className="text-[12vw] font-black tracking-tighter leading-[0.8] mb-8 animate-in fade-in slide-in-from-bottom duration-1000">
          DEMOCRACY<br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-rose-500 italic">UPGRADED.</span>
        </h1>
        <p className="text-slate-500 font-medium text-lg mb-12 max-w-lg bg-white/30 backdrop-blur-sm px-6 py-2 rounded-full inline-block border border-white/50">
          AIとデータが導き出す、透明で納得感のある一票。
        </p>
        <div className="flex flex-col items-center gap-6">
          <button 
            onClick={() => setActiveTab('onboarding')}
            className="px-20 py-8 bg-indigo-600 text-white rounded-full font-black text-2xl hover:scale-110 active:scale-95 transition-all shadow-2xl shadow-indigo-400/40"
          >
            START
          </button>
          <div className="flex items-center gap-2 text-slate-400 font-bold animate-bounce text-sm uppercase tracking-widest mt-8">
            <span>EXPLORE FEATURES</span>
            <ChevronRight className="rotate-90" size={16} />
          </div>
        </div>
      </section>
    </div>
  );
};

export default App;
