// 動的なダッシュボード表現コンポーネント
export const PolicyComparisonVisualization = () => (
  <div className="relative w-full aspect-video bg-gradient-to-br from-indigo-50 via-white to-violet-50 rounded-3xl p-12 overflow-hidden">
    {/* アニメーション背景グラデーション */}
    <div className="absolute inset-0 opacity-30">
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-300 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-violet-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
    </div>

    {/* レーダーチャート表現 */}
    <div className="relative z-10 flex items-center justify-center h-full">
      <svg viewBox="0 0 300 300" className="w-80 h-80">
        {/* 背景グリッド */}
        <circle cx="150" cy="150" r="20" fill="none" stroke="#e0e7ff" strokeWidth="2" />
        <circle cx="150" cy="150" r="60" fill="none" stroke="#e0e7ff" strokeWidth="2" />
        <circle cx="150" cy="150" r="100" fill="none" stroke="#e0e7ff" strokeWidth="2" />

        {/* 軸 */}
        <line x1="150" y1="50" x2="150" y2="250" stroke="#c7d2fe" strokeWidth="1" />
        <line x1="50" y1="150" x2="250" y2="150" stroke="#c7d2fe" strokeWidth="1" />
        <line x1="70" y1="70" x2="230" y2="230" stroke="#c7d2fe" strokeWidth="1" />
        <line x1="230" y1="70" x2="70" y2="230" stroke="#c7d2fe" strokeWidth="1" />

        {/* 政党の比較グラフ（複数）*/}
        <polygon points="150,70 200,110 180,180 120,180 100,110" fill="#4f46e5" opacity="0.3" stroke="#4f46e5" strokeWidth="2" className="animate-pulse" />
        <polygon points="150,85 185,120 175,170 125,170 115,120" fill="#7c3aed" opacity="0.5" stroke="#7c3aed" strokeWidth="2" style={{ animationDelay: '0.5s' }} className="animate-pulse" />
      </svg>
    </div>

    {/* テキストラベル */}
    <div className="absolute bottom-8 left-8 text-sm font-bold text-indigo-600">
      5軸政策比較
    </div>
  </div>
)

// 候補者プロフィール表現
export const CandidateProfileVisualization = () => (
  <div className="relative w-full aspect-video bg-gradient-to-br from-emerald-50 via-white to-teal-50 rounded-3xl p-12 overflow-hidden flex items-center justify-center">
    <div className="absolute inset-0 opacity-20">
      <div className="absolute top-10 right-10 w-72 h-72 bg-emerald-300 rounded-full blur-3xl animate-bounce" />
      <div className="absolute bottom-10 left-10 w-72 h-72 bg-teal-300 rounded-full blur-3xl animate-bounce" style={{ animationDelay: '0.5s' }} />
    </div>

    <div className="relative z-10 space-y-6">
      {/* 複数の候補者カード表現 */}
      <div className="flex gap-4 items-center justify-center">
        {[0, 1, 2].map((i) => (
          <div key={i} className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 shadow-lg flex items-center justify-center text-white font-bold text-2xl transform hover:scale-110 transition-transform" style={{ opacity: 1 - i * 0.15 }}>
            {String.fromCharCode(65 + i)}
          </div>
        ))}
      </div>

      {/* 発言回数チャート */}
      <div className="flex items-end gap-2 justify-center h-16">
        {[60, 85, 45].map((height, i) => (
          <div key={i} className="w-8 bg-gradient-to-t from-indigo-500 to-indigo-300 rounded-t-lg shadow-md" style={{ height: `${height}%` }} />
        ))}
      </div>
    </div>
  </div>
)

// 一次情報表現
export const SourcesVisualization = () => (
  <div className="relative w-full aspect-video bg-gradient-to-br from-orange-50 via-white to-amber-50 rounded-3xl p-12 overflow-hidden">
    <div className="absolute inset-0 opacity-25">
      <div className="absolute -top-20 right-20 w-96 h-96 bg-orange-300 rounded-full blur-3xl animate-pulse" />
      <div className="absolute -bottom-20 left-20 w-96 h-96 bg-amber-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0.8s' }} />
    </div>

    <div className="relative z-10 h-full flex items-center justify-center">
      {/* ドキュメント/ページ表現 */}
      <div className="space-y-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="w-72 h-12 bg-white rounded-lg shadow-md border-l-4 border-orange-500 p-3 flex items-center justify-between animate-slide-in" style={{ animationDelay: `${i * 0.2}s` }}>
            <div className="flex-1 space-y-1">
              <div className="h-2 bg-orange-200 rounded w-32" />
              <div className="h-2 bg-orange-100 rounded w-24" />
            </div>
            <span className="text-orange-500 font-bold text-lg">→</span>
          </div>
        ))}
      </div>
    </div>
  </div>
)

// 選挙区判定表現
export const DistrictVisualization = () => (
  <div className="relative w-full aspect-video bg-gradient-to-br from-rose-50 via-white to-pink-50 rounded-3xl p-12 overflow-hidden flex items-center justify-center">
    <div className="absolute inset-0 opacity-20">
      <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-rose-300 rounded-full blur-3xl animate-spin" style={{ animationDuration: '8s' }} />
      <div className="absolute top-1/2 left-1/4 w-80 h-80 bg-pink-300 rounded-full blur-3xl animate-spin" style={{ animationDuration: '10s', animationDirection: 'reverse' }} />
    </div>

    <div className="relative z-10">
      {/* GPS/マップ表現 */}
      <div className="w-72 h-72 bg-white/50 backdrop-blur-sm rounded-3xl border-4 border-rose-300 flex items-center justify-center shadow-2xl">
        {/* 同心円 */}
        <svg className="w-full h-full absolute" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="80" fill="none" stroke="#f97316" opacity="0.2" strokeWidth="2" />
          <circle cx="100" cy="100" r="60" fill="none" stroke="#f97316" opacity="0.3" strokeWidth="2" className="animate-pulse" />
          <circle cx="100" cy="100" r="40" fill="none" stroke="#f97316" opacity="0.4" strokeWidth="2" className="animate-pulse" style={{ animationDelay: '0.3s' }} />

          {/* 中心マーカー */}
          <circle cx="100" cy="100" r="6" fill="#f97316" />
        </svg>
        <div className="text-center relative z-10">
          <div className="text-3xl font-black text-rose-600 mb-2">📍</div>
          <p className="text-sm font-bold text-rose-600">東京都</p>
        </div>
      </div>
    </div>
  </div>
)
