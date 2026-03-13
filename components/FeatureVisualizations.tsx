'use client'

import React from 'react'

// AI診断スコア表現コンポーネント - テキスト付き詳細版
export const PolicyComparisonVisualization = () => (
  <div className="relative w-full aspect-video bg-gradient-to-br from-indigo-50 via-purple-50 to-violet-50 rounded-3xl p-12 overflow-hidden shadow-xl">
    {/* 動的グラデーション背景 */}
    <div className="absolute inset-0 opacity-40">
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-indigo-400 to-purple-400 rounded-full blur-3xl animate-pulse" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-violet-400 to-indigo-400 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }} />
    </div>

    {/* コンテンツ */}
    <div className="relative z-10 h-full flex flex-col items-center justify-center">
      <div className="text-center space-y-6 max-w-md">
        {/* タイトル */}
        <div className="space-y-2">
          <h4 className="text-2xl font-black bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">5軸政策比較</h4>
          <p className="text-sm text-slate-600">経済 • 教育 • 安保 • 環境 • 自由</p>
        </div>

        {/* スコアバー表現 */}
        <div className="space-y-3 text-left">
          {[
            { label: '経済政策', value: 72, color: 'from-indigo-500 to-indigo-600' },
            { label: '教育政策', value: 85, color: 'from-purple-500 to-purple-600' },
            { label: '安全保障', value: 65, color: 'from-violet-500 to-violet-600' },
          ].map((item, i) => (
            <div key={i} className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-700">{item.label}</span>
                <span className="text-indigo-600">{item.value}%</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className={`h-full bg-gradient-to-r ${item.color}`} style={{ width: `${item.value}%` }} />
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="pt-4">
          <button className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-full font-bold text-sm hover:shadow-lg hover:scale-105 transition-all">
            詳細を見る
          </button>
        </div>
      </div>
    </div>
  </div>
)

// 候補者情報表現 - テキスト付き詳細版
export const CandidateProfileVisualization = () => (
  <div className="relative w-full aspect-video bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 rounded-3xl p-12 overflow-hidden shadow-xl">
    {/* 動的背景 */}
    <div className="absolute inset-0 opacity-30">
      <div className="absolute top-1/2 -right-20 w-80 h-80 bg-gradient-to-br from-emerald-400 to-teal-400 rounded-full blur-3xl animate-bounce" />
      <div className="absolute top-1/2 -left-20 w-80 h-80 bg-gradient-to-tr from-cyan-400 to-emerald-400 rounded-full blur-3xl animate-bounce" style={{ animationDelay: '0.5s' }} />
    </div>

    {/* コンテンツ */}
    <div className="relative z-10 h-full flex items-center">
      <div className="flex-1 space-y-6">
        <div className="space-y-2">
          <h4 className="text-2xl font-black bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">候補者情報</h4>
          <p className="text-sm text-slate-600">国会発言回数でランキング</p>
        </div>

        {/* 候補者リスト表現 */}
        <div className="space-y-3">
          {[
            { name: '田中太郎', party: '自由民主党', speeches: 42 },
            { name: '山田花子', party: '立憲民主党', speeches: 38 },
            { name: '佐藤次郎', party: '日本維新の会', speeches: 35 },
          ].map((candidate, i) => (
            <div key={i} className="flex items-center gap-3 p-3 bg-white/60 backdrop-blur rounded-lg border border-emerald-100 hover:bg-white/80 transition-all cursor-pointer group">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold text-sm">
                {candidate.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-900 text-sm truncate">{candidate.name}</p>
                <p className="text-xs text-slate-600 truncate">{candidate.party}</p>
              </div>
              <div className="text-right">
                <p className="font-black text-emerald-600 text-sm">{candidate.speeches}回</p>
                <p className="text-xs text-slate-500">発言</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
)

// 一次情報モード表現 - テキスト付き詳細版
export const SourcesVisualization = () => (
  <div className="relative w-full aspect-video bg-gradient-to-br from-orange-50 via-yellow-50 to-amber-50 rounded-3xl p-12 overflow-hidden shadow-xl">
    {/* 動的背景 */}
    <div className="absolute inset-0 opacity-35">
      <div className="absolute -top-32 right-1/4 w-96 h-96 bg-gradient-to-br from-orange-400 to-yellow-400 rounded-full blur-3xl animate-pulse" />
      <div className="absolute -bottom-32 left-1/4 w-96 h-96 bg-gradient-to-tr from-amber-400 to-orange-400 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.2s' }} />
    </div>

    {/* コンテンツ */}
    <div className="relative z-10 h-full flex items-center justify-center">
      <div className="w-full max-w-md space-y-4">
        <div className="space-y-2 mb-6">
          <h4 className="text-2xl font-black bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">一次情報モード</h4>
          <p className="text-sm text-slate-600">官報・国会生中継の原文</p>
        </div>

        {/* ドキュメント表現 */}
        {[
          { title: '国会会議録', date: '2026/03/12', status: '新' },
          { title: '官報掲載事項', date: '2026/03/11', status: '更' },
          { title: '生中継アーカイブ', date: '2026/03/10', status: '配' },
        ].map((doc, i) => (
          <div key={i} className="p-4 bg-white/70 backdrop-blur rounded-xl border-l-4 border-orange-500 hover:bg-white transition-all cursor-pointer group">
            <div className="flex items-center justify-between mb-2">
              <h5 className="font-bold text-slate-900">{doc.title}</h5>
              <span className={`px-2 py-1 text-xs font-bold rounded text-white ${i === 0 ? 'bg-red-500' : 'bg-orange-500'}`}>
                {doc.status}
              </span>
            </div>
            <p className="text-xs text-slate-600">{doc.date}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
)

// 選挙区判定表現 - テキスト付き詳細版
export const DistrictVisualization = () => (
  <div className="relative w-full aspect-video bg-gradient-to-br from-rose-50 via-pink-50 to-fuchsia-50 rounded-3xl p-12 overflow-hidden shadow-xl">
    {/* 動的背景 */}
    <div className="absolute inset-0 opacity-25">
      <div className="absolute top-1/2 right-1/3 w-96 h-96 bg-gradient-to-br from-rose-400 to-pink-400 rounded-full blur-3xl animate-spin" style={{ animationDuration: '8s' }} />
      <div className="absolute top-1/2 left-1/3 w-96 h-96 bg-gradient-to-tr from-fuchsia-400 to-rose-400 rounded-full blur-3xl animate-spin" style={{ animationDuration: '10s', animationDirection: 'reverse' }} />
    </div>

    {/* コンテンツ */}
    <div className="relative z-10 h-full flex items-center justify-center">
      <div className="text-center space-y-6 max-w-md">
        <div className="space-y-2">
          <h4 className="text-2xl font-black bg-gradient-to-r from-rose-600 to-fuchsia-600 bg-clip-text text-transparent">選挙区自動判定</h4>
          <p className="text-sm text-slate-600">現在地から選挙区を特定</p>
        </div>

        {/* GPS/マップ表現 */}
        <div className="w-64 h-64 mx-auto relative">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            {/* 同心円 */}
            {[80, 60, 40].map((r, i) => (
              <circle key={i} cx="100" cy="100" r={r} fill="none" stroke="#f43f5e" opacity={0.2 + i * 0.1} strokeWidth="2" />
            ))}
            {/* アニメーション円 */}
            <circle cx="100" cy="100" r="50" fill="none" stroke="#f43f5e" opacity="0.4" strokeWidth="2" className="animate-pulse" />
            {/* 中心マーカー */}
            <circle cx="100" cy="100" r="8" fill="#f43f5e" />
          </svg>
          {/* 選挙区表示 */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <div className="text-4xl mb-2">📍</div>
              <p className="font-black text-rose-600">東京都第1区</p>
              <p className="text-xs text-slate-600 mt-2">あなたの選挙区</p>
            </div>
          </div>
        </div>

        {/* 候補者表示 */}
        <div className="text-left bg-white/60 backdrop-blur rounded-lg p-3 space-y-2">
          <p className="text-xs font-bold text-slate-600 uppercase">対象候補者</p>
          <div className="flex gap-2">
            {['田中', '山田', '佐藤'].map((name, i) => (
              <div key={i} className="flex-1 py-2 px-3 bg-gradient-to-r from-rose-400 to-pink-400 rounded text-white font-bold text-xs text-center">
                {name}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
)

// 5軸レーダーチャート表示コンポーネント - 政治的スタンスを視覚化
export const RadarChartVisualization = ({ vector, label }: { vector?: Record<string, number>, label?: string }) => {
  const userVector = vector || { economy: 0, government: 0, society: 0, national: 0, reform: 0 };
  const axes = ['economy', 'government', 'society', 'national', 'reform'];
  const labels = ['経済', '政府規模', '社会', '国家観', '改革'];
  
  // Normalize values to 0-100 for visualization (-1 to 1 -> 0 to 100)
  // Vector is in range -1 to 1, convert to 0-100 and clamp
  const normalizedValues = axes.map(axis => {
    const val = userVector[axis] || 0;
    // Clamp to -1 to 1 range to prevent overflow
    const clamped = Math.max(-1, Math.min(1, val));
    // Convert -1 to 1 -> 0 to 100
    const normalized = (clamped + 1) / 2 * 100;
    // Round to 1 decimal place
    return Math.round(normalized * 10) / 10;
  });

  const points = axes.map((_, i) => {
    const angle = (i / axes.length) * Math.PI * 2 - Math.PI / 2;
    const radius = 70 + (normalizedValues[i] / 100) * 50;
    const x = 150 + radius * Math.cos(angle);
    const y = 150 + radius * Math.sin(angle);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="w-full space-y-4">
      {label && <h3 className="text-lg font-black text-slate-900">{label}</h3>}
      <div className="relative w-full aspect-square max-w-md mx-auto">
        <svg viewBox="0 0 300 300" className="w-full h-full">
          {/* Background circles */}
          {[20, 40, 60, 80, 100].map((pct, i) => {
            const radius = 70 + (pct / 100) * 50;
            return (
              <circle
                key={`circle-${i}`}
                cx="150"
                cy="150"
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="1"
              />
            );
          })}

          {/* Axes lines */}
          {axes.map((_, i) => {
            const angle = (i / axes.length) * Math.PI * 2 - Math.PI / 2;
            const x = 150 + 120 * Math.cos(angle);
            const y = 150 + 120 * Math.sin(angle);
            return (
              <line
                key={`axis-${i}`}
                x1="150"
                y1="150"
                x2={x}
                y2={y}
                stroke="#cbd5e1"
                strokeWidth="1"
                strokeDasharray="2,2"
              />
            );
          })}

          {/* Data polygon */}
          <polygon
            points={points}
            fill="#6366f1"
            fillOpacity="0.2"
            stroke="#6366f1"
            strokeWidth="2"
          />

          {/* Data points */}
          {axes.map((_, i) => {
            const angle = (i / axes.length) * Math.PI * 2 - Math.PI / 2;
            const radius = 70 + (normalizedValues[i] / 100) * 50;
            const x = 150 + radius * Math.cos(angle);
            const y = 150 + radius * Math.sin(angle);
            return (
              <circle
                key={`point-${i}`}
                cx={x}
                cy={y}
                r="4"
                fill="#6366f1"
              />
            );
          })}

          {/* Labels */}
          {axes.map((_, i) => {
            const angle = (i / axes.length) * Math.PI * 2 - Math.PI / 2;
            const x = 150 + 145 * Math.cos(angle);
            const y = 150 + 145 * Math.sin(angle);
            return (
              <text
                key={`label-${i}`}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="text-xs font-bold fill-slate-700"
              >
                {labels[i]}
              </text>
            );
          })}
        </svg>
      </div>

      {/* Values legend */}
      <div className="grid grid-cols-2 gap-2 text-sm">
        {labels.map((lbl, i) => (
          <div key={i} className="flex items-center justify-between p-2 bg-slate-50 rounded">
            <span className="font-medium text-slate-700">{lbl}</span>
            <span className="font-black text-indigo-600">{normalizedValues[i]}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
