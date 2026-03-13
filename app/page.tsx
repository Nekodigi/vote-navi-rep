'use client';

// Force rebuild - cache bust hydration fix v7: 2026-03-13

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { BarChart2, Users, FileText, MapIcon, ChevronRight, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { DataSyncDashboard } from '@/components/DataSyncDashboard';
import { ParliamentaryRecordsList } from '@/components/ParliamentaryRecordsList';
import { PolicyComparisonVisualization, CandidateProfileVisualization, SourcesVisualization, DistrictVisualization } from '@/components/FeatureVisualizations';

export default function Home() {
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [summaries, setSummaries] = useState<Record<string, string>>({});
  const [syncStatus, setSyncStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  React.useEffect(() => {
    // 長文テキストをAIで要約
    const generateSummaries = async () => {
      const longTexts: Record<string, string> = {
        diagnosis: '「はい」「いいえ」では測れない、あなたの本当の価値観を発見します。日々のニュースへの感想や、理想の社会像を自由に語るだけで、AIが深層にある政治的価値観を抽出。相性の良い政党や候補者を提案します。',
        policies: '複雑な公約を、わかりやすくデータ化。経済、教育、安保、環境、個人の自由という5つの軸で各党を数値化し、レーダーチャートで比較。主観を排除した「データドリブン」な選挙判断を実現します。',
        candidates: 'ポスターや選挙公報の枠を超え、候補者のデジタル活動を網羅的に可視化。過去の議会発言、SNSでの発信頻度、主要な支援団体、そしてAIによる活動スタイル分析をワンストップで確認できます。',
        sources: '情報のバイアスを極限まで排除するための、上級者向けモード。メディアによる要約を一切通さず、官報や政党が発行した原文、国会の生中継アーカイブにのみ焦点。AIは翻訳と用語解説の補助のみを行います。',
        district: 'GPSと最新の国土地理院データを組み合わせ、あなたが今立っている場所がどの選挙区に属するかを瞬時に判定。区割りの変更や、複雑な「飛び地」にも完全対応します。'
      }

      try {
        const summaryResults: Record<string, string> = {}
        for (const [key, text] of Object.entries(longTexts)) {
          const response = await fetch('/api/summarize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, maxLength: 60 })
          })
          const data = await response.json()
          if (data.success) {
            summaryResults[key] = data.summary
          } else {
            summaryResults[key] = text.substring(0, 60) + '...'
          }
        }
        setSummaries(summaryResults)
      } catch (error) {
        console.error('[v0] Summary generation error:', error)
      }
    }

    generateSummaries()
  }, [])

  const handleSyncData = async () => {
    setSyncStatus('loading')
    try {
      const response = await fetch('/api/kokkai/search?maximumRecords=50')
      const data = await response.json()
      if (data.success) {
        setSyncStatus('success')
        setTimeout(() => setSyncStatus('idle'), 3000)
      } else {
        setSyncStatus('error')
      }
    } catch (error) {
      console.error('[v0] Sync error:', error)
      setSyncStatus('error')
    }
  }

  const features = [
    {
      id: 'diagnosis',
      icon: BarChart2,
      title: 'AIスタンス診断',
      description: '自然な言葉からあなたの政治的価値観を分析'
    },
    {
      id: 'policies',
      icon: BarChart2,
      title: '政策比較ダッシュボード',
      description: '5つの軸で各党の政策を比較'
    },
    {
      id: 'candidates',
      icon: Users,
      title: '次世代候補者名鑑',
      description: 'デジタル時代の候補者情報を一覧表示'
    },
    {
      id: 'sources',
      icon: FileText,
      title: '一次情報モード',
      description: 'メディアを通さない公式情報を確認'
    },
    {
      id: 'district',
      icon: MapIcon,
      title: '選挙区自動判定',
      description: '位置情報から選挙区を自動判定'
    }
  ];

  const featureDetails = {
    diagnosis: {
      title: 'AI診断',
      description: 'あなたの価値観を分析',
      features: ['自然言語分析', 'パーソナライズ提案', 'プライベート診断']
    },
    policies: {
      title: '政策比較',
      description: '5軸で各党を比較',
      features: ['レーダーチャート', 'ランキング', '変化追跡']
    },
    candidates: {
      title: '候補者名鑑',
      description: '候補者情報を集約',
      features: ['発言DB', '要約', 'SNS集約']
    },
    sources: {
      title: '一次情報',
      description: '公式情報をダイレクト提供',
      features: ['マニフェスト', '中継', '用語解説']
    },
    district: {
      title: '選挙区判定',
      description: 'GPS判定で候補者確認',
      features: ['GPS測位', '区割り照合', 'ルート検索']
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-indigo-50/30 to-white text-slate-900">
      {/* 動的背景エレメント */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-gradient-to-br from-indigo-300/20 to-purple-300/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/3 left-1/3 w-96 h-96 bg-gradient-to-tr from-violet-300/20 to-indigo-300/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }} />
      </div>

      <section className="min-h-screen flex items-center justify-center py-24 px-8 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <p className="text-indigo-600 font-bold text-sm uppercase tracking-widest">Vote Navi 2026</p>
            <h1 className="text-6xl lg:text-7xl font-black leading-tight tracking-tighter">
              Voting With Data,
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-rose-600">
                Not Bias
              </span>
            </h1>
          </div>
          <p className="text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto">
            AIと一次情報で、政治をデータで判断。メディアに頼らず、自分自身で投票を選ぶ。
          </p>
          <div className="flex gap-4 justify-center pt-4">
            <Link href="/diagnosis" className="px-10 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-2xl font-bold text-lg hover:shadow-2xl hover:shadow-indigo-400 hover:scale-105 transition-all">
              今すぐ診断する
            </Link>
            <button onClick={() => setSelectedFeature('diagnosis')} className="px-10 py-4 bg-gradient-to-r from-white to-slate-50 border-2 border-slate-300 text-slate-900 rounded-2xl font-bold text-lg hover:border-indigo-500 hover:bg-indigo-50/50 transition-all">
              詳しく見る
            </button>
          </div>
        </div>
      </section>

      <section className="py-32 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-8 space-y-24">
          <div className="text-center space-y-6">
            <h2 className="text-6xl font-black leading-tight">Vote Naviの5つの機能</h2>
            <p className="text-2xl text-slate-600 max-w-3xl mx-auto">
              AIと一次情報を組み合わせた、次世代の選挙情報プラットフォーム
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <button
                  key={feature.id}
                  onClick={() => setSelectedFeature(feature.id)}
                  className="bg-gradient-to-br from-white to-slate-50/50 rounded-3xl p-8 border border-slate-200/60 hover:shadow-2xl hover:border-indigo-400 hover:from-indigo-50/50 transition-all text-left space-y-6 group h-full flex flex-col"
                >
                  <div className="w-14 h-14 bg-indigo-100 rounded-xl flex items-center justify-center group-hover:bg-indigo-600 transition-all">
                    <Icon className="w-7 h-7 text-indigo-600 group-hover:text-white transition-all" />
                  </div>
                  <div className="space-y-3 flex-1" suppressHydrationWarning>
                    <h3 className="text-lg font-black text-slate-900">{feature.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{feature.description}</p>
                  </div>
                  <div className="text-indigo-600 font-bold text-sm flex items-center gap-2 group-hover:gap-3 transition-all">
                    詳しく見る <ChevronRight size={16} />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-32 py-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div className="space-y-8 order-2 lg:order-1">
                <div className="space-y-4">
                  <p className="text-indigo-600 font-black text-sm uppercase tracking-widest">1 / 5</p>
                  <h3 className="text-4xl font-black leading-tight">AIスタンス診断</h3>
                  <p className="text-xl text-slate-600 leading-relaxed" suppressHydrationWarning>
                    {summaries.diagnosis || '価値観を分析してあなたに最適な政党を提案します。'}
                  </p>
                </div>
                <ul className="space-y-4">
                  <li className="flex items-start gap-4">
                    <span className="text-2xl font-black text-indigo-600 flex-shrink-0">✓</span>
                    <span className="text-lg text-slate-700">自然言語分析</span>
                  </li>
                  <li className="flex items-start gap-4">
                    <span className="text-2xl font-black text-indigo-600 flex-shrink-0">✓</span>
                    <span className="text-lg text-slate-700">パーソナライズ提案</span>
                  </li>
                  <li className="flex items-start gap-4">
                    <span className="text-2xl font-black text-indigo-600 flex-shrink-0">✓</span>
                    <span className="text-lg text-slate-700">プライベート診断</span>
                  </li>
                </ul>
              </div>
              <div className="order-1 lg:order-2">
                <div className="w-full rounded-3xl shadow-2xl overflow-hidden">
                  {/* AIスタンス診断ビジュアル */}
                  <div className="relative w-full aspect-video bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-12 flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 opacity-30">
                      <div className="absolute -top-10 -right-10 w-96 h-96 bg-indigo-300 rounded-full blur-3xl animate-pulse" />
                      <div className="absolute -bottom-10 -left-10 w-96 h-96 bg-purple-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
                    </div>
                    <div className="relative z-10 text-center space-y-4">
                      <div className="text-6xl font-black text-indigo-600">📊</div>
                      <p className="text-xl font-bold text-indigo-900">あなたの価値観を分析中...</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div className="space-y-8">
                <div className="space-y-4">
                  <p className="text-indigo-600 font-black text-sm uppercase tracking-widest">2 / 5</p>
                  <h3 className="text-4xl font-black leading-tight">政策比較ダッシュボード</h3>
                  <p className="text-xl text-slate-600 leading-relaxed" suppressHydrationWarning>
                    {summaries.policies || '5つの軸で各党の政策を比較できます。'}
                  </p>
                </div>
                <ul className="space-y-4">
                  <li className="flex items-start gap-4">
                    <span className="text-2xl font-black text-indigo-600 flex-shrink-0">✓</span>
                    <span className="text-lg text-slate-700">5軸レーダーチャート</span>
                  </li>
                  <li className="flex items-start gap-4">
                    <span className="text-2xl font-black text-indigo-600 flex-shrink-0">✓</span>
                    <span className="text-lg text-slate-700">政策ランキング</span>
                  </li>
                  <li className="flex items-start gap-4">
                    <span className="text-2xl font-black text-indigo-600 flex-shrink-0">✓</span>
                    <span className="text-lg text-slate-700">時系列追跡</span>
                  </li>
                </ul>
              </div>
              <div>
                <PolicyComparisonVisualization />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div className="space-y-8 order-2 lg:order-1">
                <div className="space-y-4">
                  <p className="text-indigo-600 font-black text-sm uppercase tracking-widest">3 / 5</p>
                  <h3 className="text-4xl font-black leading-tight">次世代候補者名鑑</h3>
                  <p className="text-xl text-slate-600 leading-relaxed">候補者の情報をワンストップで確認。議会発言、SNS、支援団体を集約表示します。</p>
                </div>
                <ul className="space-y-4" suppressHydrationWarning>
                  <li className="flex items-start gap-4">
                    <span className="text-2xl font-black text-indigo-600 flex-shrink-0">✓</span>
                    <span className="text-lg text-slate-700">国会発言DB</span>
                  </li>
                  <li className="flex items-start gap-4">
                    <span className="text-2xl font-black text-indigo-600 flex-shrink-0">✓</span>
                    <span className="text-lg text-slate-700">政策要約</span>
                  </li>
                  <li className="flex items-start gap-4">
                    <span className="text-2xl font-black text-indigo-600 flex-shrink-0">✓</span>
                    <span className="text-lg text-slate-700">SNS集約</span>
                  </li>
                </ul>
              </div>
              <div className="order-1 lg:order-2">
                <CandidateProfileVisualization />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div className="space-y-8">
                <div className="space-y-4">
                  <p className="text-indigo-600 font-black text-sm uppercase tracking-widest">4 / 5</p>
                  <h3 className="text-4xl font-black leading-tight">一次情���モード</h3>
                  <p className="text-xl text-slate-600 leading-relaxed" suppressHydrationWarning>
                    {summaries.sources || '官報や国会生中継など一次情報をダイレクトに提供します。'}
                  </p>
                </div>
                <ul className="space-y-4">
                  <li className="flex items-start gap-4">
                    <span className="text-2xl font-black text-indigo-600 flex-shrink-0">✓</span>
                    <span className="text-lg text-slate-700">官報DB連携</span>
                  </li>
                  <li className="flex items-start gap-4">
                    <span className="text-2xl font-black text-indigo-600 flex-shrink-0">✓</span>
                    <span className="text-lg text-slate-700">生中継アーカイブ</span>
                  </li>
                  <li className="flex items-start gap-4">
                    <span className="text-2xl font-black text-indigo-600 flex-shrink-0">✓</span>
                    <span className="text-lg text-slate-700">用語��説</span>
                  </li>
                </ul>
              </div>
              <div>
                <SourcesVisualization />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div className="space-y-8 order-2 lg:order-1">
                <div className="space-y-4">
                  <p className="text-indigo-600 font-black text-sm uppercase tracking-widest">5 / 5</p>
                  <h3 className="text-4xl font-black leading-tight">選挙区自動判定</h3>
                  <p className="text-xl text-slate-600 leading-relaxed" suppressHydrationWarning>
                    {summaries.district || '位置情報から選挙区を自動判定して候補者情報を表示します。'}
                  </p>
                </div>
                <ul className="space-y-4">
                  <li className="flex items-start gap-4">
                    <span className="text-2xl font-black text-indigo-600 flex-shrink-0">✓</span>
                    <span className="text-lg text-slate-700">GPS測位</span>
                  </li>
                  <li className="flex items-start gap-4">
                    <span className="text-2xl font-black text-indigo-600 flex-shrink-0">✓</span>
                    <span className="text-lg text-slate-700">区割り照合</span>
                  </li>
                  <li className="flex items-start gap-4">
                    <span className="text-2xl font-black text-indigo-600 flex-shrink-0">✓</span>
                    <span className="text-lg text-slate-700">ルート検索</span>
                  </li>
                </ul>
              </div>
              <div className="order-1 lg:order-2">
                <DistrictVisualization />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Data Sync Status Section */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-8">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <h3 className="text-lg font-black text-slate-800">リアルタイムデータ同期</h3>
                <p className="text-sm text-slate-500">外部API連携による選挙情報の自動更新</p>
              </div>
              <button
                onClick={handleSyncData}
                disabled={syncStatus === 'loading'}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                  syncStatus === 'loading'
                    ? 'bg-slate-200 text-slate-600 cursor-wait'
                    : syncStatus === 'success'
                    ? 'bg-green-100 text-green-700'
                    : syncStatus === 'error'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-indigo-600 text-white hover:scale-105'
                }`}
              >
                {syncStatus === 'loading' && <RefreshCw className="w-4 h-4 animate-spin" />}
                {syncStatus === 'success' && <CheckCircle className="w-4 h-4" />}
                {syncStatus === 'error' && <AlertCircle className="w-4 h-4" />}
                {syncStatus === 'idle' && <RefreshCw className="w-4 h-4" />}
                {syncStatus === 'loading' ? 'データ同期中...' : syncStatus === 'success' ? '同期完了' : syncStatus === 'error' ? 'エラー' : 'データを同期'}
              </button>
            </div>
            
            <DataSyncDashboard />
          </div>
        </div>
      </section>

      {/* Parliamentary Records Section */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-8">
          <ParliamentaryRecordsList />
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 relative overflow-hidden">
        {/* 動的背景要素 */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="max-w-4xl mx-auto px-8 relative z-10 text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-5xl lg:text-6xl font-black leading-tight text-white">
              さあ、はじめよう
            </h2>
            <p className="text-xl text-white/90 font-medium">
              あなたの価値観を分析して、最適な候補者を見つけましょう
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Link href="/diagnosis" className="px-12 py-5 bg-white text-indigo-600 rounded-2xl font-black text-lg hover:shadow-2xl hover:scale-105 transition-all">
              今すぐ診断する
            </Link>
            <Link href="/candidates" className="px-12 py-5 bg-white/20 border-2 border-white text-white rounded-2xl font-black text-lg hover:bg-white/30 transition-all backdrop-blur">
              候補者を見る
            </Link>
          </div>

          <p className="text-sm text-white/70 pt-4">
            診断は無料です。個人情報は保存されません。
          </p>
        </div>
      </section>

      {/* Feature Modal */}
      {selectedFeature && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-8 z-50">
          <div className="bg-white rounded-4xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-12 space-y-6">
            <button
              onClick={() => setSelectedFeature(null)}
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-900"
            >
              ✕
            </button>
            
            <div>
              <h2 className="text-3xl font-black mb-4">{featureDetails[selectedFeature]?.title}</h2>
              <p className="text-slate-700 leading-relaxed mb-6">{featureDetails[selectedFeature]?.description}</p>
              
              <div className="space-y-3 mb-8">
                {featureDetails[selectedFeature]?.features.map((feature, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-indigo-600 font-bold text-sm">✓</span>
                    </div>
                    <span className="text-slate-700 font-medium">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-4">
                <Link
                  href={`/${selectedFeature}`}
                  className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-center hover:scale-105 transition-all"
                >
                  この機能を利用する
                </Link>
                <button
                  onClick={() => setSelectedFeature(null)}
                  className="flex-1 py-4 bg-slate-100 text-slate-900 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                >
                  閉じる
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
