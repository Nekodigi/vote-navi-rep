// 動的背景コンポーネント集
export const DynamicBackgroundGradient = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    {/* ベース勾配 */}
    <div className="absolute inset-0 bg-gradient-to-br from-white via-slate-50 to-white" />
    
    {/* アニメーション背景球 */}
    <div className="absolute top-0 right-1/4 w-96 h-96 bg-gradient-to-br from-indigo-200/30 to-purple-200/30 rounded-full blur-3xl animate-pulse" />
    <div className="absolute bottom-1/3 left-1/4 w-96 h-96 bg-gradient-to-tr from-violet-200/30 to-indigo-200/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }} />
    <div className="absolute -bottom-20 right-1/3 w-80 h-80 bg-gradient-to-tl from-cyan-200/20 to-blue-200/20 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '3s' }} />
  </div>
)

export const DiagnosisBackground = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-white via-indigo-50/40 to-white" />
    <div className="absolute top-1/3 right-0 w-96 h-96 bg-gradient-to-bl from-indigo-300/20 to-purple-300/20 rounded-full blur-3xl animate-pulse" />
    <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-gradient-to-tr from-violet-300/20 to-indigo-200/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
  </div>
)

export const PoliciesBackground = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-white via-slate-50/50 to-white" />
    <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-gradient-to-br from-emerald-300/20 to-teal-300/20 rounded-full blur-3xl animate-pulse" />
    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-tl from-cyan-300/20 to-emerald-300/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }} />
  </div>
)

export const CandidatesBackground = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-white via-rose-50/30 to-white" />
    <div className="absolute top-0 right-1/4 w-96 h-96 bg-gradient-to-br from-rose-300/20 to-pink-300/20 rounded-full blur-3xl animate-pulse" />
    <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-gradient-to-tr from-fuchsia-300/20 to-rose-300/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2.5s' }} />
  </div>
)

export const SourcesBackground = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-white via-orange-50/30 to-white" />
    <div className="absolute top-1/3 left-0 w-96 h-96 bg-gradient-to-br from-orange-300/20 to-yellow-300/20 rounded-full blur-3xl animate-pulse" />
    <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-gradient-to-tl from-amber-300/20 to-orange-300/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.8s' }} />
  </div>
)

export const DistrictBackground = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-white via-blue-50/30 to-white" />
    <div className="absolute top-1/4 right-1/3 w-96 h-96 bg-gradient-to-br from-blue-300/20 to-cyan-300/20 rounded-full blur-3xl animate-pulse" />
    <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-gradient-to-tr from-cyan-300/20 to-blue-300/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2.2s' }} />
  </div>
)
