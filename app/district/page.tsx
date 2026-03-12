'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Navigation, MapIcon, Calendar } from 'lucide-react';

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl" />
  </div>
);

export default function DistrictPage() {
  const [locationData, setLocationData] = useState(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState(null);
  const [zipCode, setZipCode] = useState('');
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);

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
      ],
      candidateList: [
        { id: 1, name: '田中太郎', party: '自由民主党', icon: '👨‍💼' },
        { id: 2, name: '佐藤花子', party: '日本維新の会', icon: '👩‍💼' },
        { id: 3, name: '鈴木次郎', party: '立憲民主党', icon: '👨‍💼' }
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
          // ローディング状態を保持して、アドレス取得をシミュレート
          setIsLoadingAddress(true);
          setTimeout(() => {
            setLocationData({
              latitude,
              longitude,
              address: '東京都千代田区永田町',
              district: 'tokyo-1'
            });
            setIsLoadingAddress(false);
            setIsDetecting(false);
          }, 2000);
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

  const handleZipCodeSearch = async (e) => {
    e.preventDefault();
    if (!zipCode.trim()) return;
    setIsLoadingAddress(true);
    // Mock postal code lookup - would use a real API in production
    setTimeout(() => {
      setLocationData({
        latitude: 35.6762,
        longitude: 139.7674,
        address: '東京都千代田区',
        district: 'tokyo-1'
      });
      setIsLoadingAddress(false);
      setZipCode('');
    }, 1500);
  };

  const districtInfo = locationData && mockDistrictData[locationData.district];

  return (
    <div className="min-h-screen text-slate-900 selection:bg-indigo-100 relative">
      <BackgroundDecorative />

      <header className="border-b border-slate-200/40 backdrop-blur-2xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold">
            <ChevronLeft size={20} />
            戻る
          </Link>
          <div className="font-black text-xl">選挙区判定</div>
          <div className="w-20"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-24">
        {isLoadingAddress ? (
          <div className="space-y-12 flex flex-col items-center justify-center min-h-[70vh]">
            <div className="text-center space-y-8">
              <div className="space-y-4">
                <h2 className="text-4xl font-black">住所を判定中です</h2>
                <p className="text-slate-500 text-lg">位置情報から選挙区を自動判定しています...</p>
              </div>
              
              <div className="flex justify-center">
                <div className="relative w-32 h-32">
                  <div className="absolute inset-0 rounded-full border-4 border-slate-200"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-600 border-r-indigo-600 animate-spin"></div>
                  <div className="absolute inset-8 rounded-full bg-gradient-to-br from-indigo-50 to-violet-50 flex items-center justify-center">
                    <MapIcon className="w-10 h-10 text-indigo-600" />
                  </div>
                </div>
              </div>

              <p className="text-slate-400 font-medium text-sm">少々お待ちください...</p>
            </div>
          </div>
        ) : !locationData ? (
          <div className="space-y-12 flex flex-col items-center justify-center min-h-[70vh]">
            <div className="text-center space-y-6 max-w-2xl">
              <h1 className="text-6xl font-black tracking-tighter">選挙区を、<br />判定する。</h1>
              <p className="text-slate-400 text-xl font-medium">位置情報から、あなたの選挙区と投票所をミリ単位で特定。</p>
            </div>

            <div className="relative group w-full max-w-md">
              <div className="absolute -inset-2 bg-gradient-to-r from-indigo-500 to-rose-500 rounded-[64px] blur-2xl opacity-10 group-hover:opacity-20 transition-opacity"></div>
              <div className="relative bg-white/70 backdrop-blur-3xl rounded-[60px] shadow-2xl p-12 border border-white">
                <div className="flex flex-col items-center gap-8">
                  <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center">
                    <Navigation className={`text-indigo-600 ${isDetecting ? 'animate-spin' : ''}`} size={40} />
                  </div>
                  <button
                    onClick={handleLocationDetection}
                    disabled={isDetecting}
                    className="px-12 py-6 bg-indigo-600 text-white rounded-[32px] font-black text-lg hover:scale-105 disabled:bg-slate-300 disabled:scale-100 transition-all"
                  >
                    {isDetecting ? '検出中...' : '現在地から判定'}
                  </button>
                  <p className="text-slate-400 font-bold text-sm text-center">
                    プライバシーが保護されます。<br />
                    位置情報は診断・投票所検索にのみ使用されます。
                  </p>
                </div>
              </div>
            </div>

            <div className="w-full max-w-2xl">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-slate-500 font-bold">または</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleZipCodeSearch} className="w-full max-w-md space-y-4">
              <div className="bg-white/70 backdrop-blur-3xl rounded-[40px] p-6 shadow-lg border border-white">
                <label className="block text-sm font-black text-slate-600 mb-3 uppercase tracking-widest">郵便番号から検索</label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="例：100-0013"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    className="flex-1 px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 font-medium"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black hover:scale-105 transition-all"
                  >
                    検索
                  </button>
                </div>
              </div>
            </form>

            {error && (
              <div className="w-full max-w-2xl bg-red-50 border border-red-200 rounded-[40px] p-8">
                <p className="text-red-700 font-bold text-center">{error}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="animate-in slide-in-from-bottom-12 duration-700 space-y-12">
            <button
              onClick={() => {
                setLocationData(null);
                setError(null);
              }}
              className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold transition-colors"
            >
              <ChevronLeft size={20} />
              位置情報を再取得
            </button>

            <div className="space-y-8">
              <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white rounded-[60px] p-12 shadow-2xl">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                    <MapIcon size={32} />
                  </div>
                  <div>
                    <p className="text-indigo-200 text-sm uppercase tracking-widest font-black">You are in</p>
                    <h2 className="text-5xl font-black tracking-tighter">{districtInfo?.district}</h2>
                  </div>
                </div>
                <p className="text-lg text-indigo-100">{locationData?.address}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white">
                  <h3 className="text-xs font-black text-slate-400 mb-4 uppercase tracking-[0.2em]">対象地域</h3>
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
                  <h3 className="text-xs font-black text-slate-400 mb-4 uppercase tracking-[0.2em]">選挙情報</h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-slate-500 font-bold mb-1">候補者数</p>
                      <p className="text-3xl font-black text-slate-800">{districtInfo?.candidates}名</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500 font-bold mb-2">激戦度</p>
                      <p className="inline-block px-4 py-2 bg-rose-100 text-rose-700 rounded-full font-black text-sm">{districtInfo?.competitiveness}</p>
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
                      <p className="text-slate-600 font-bold mb-3 text-sm">{place.address}</p>
                      <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm">
                        <Calendar size={16} />
                        <span>{place.hours}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-3xl rounded-[60px] p-12 shadow-2xl border border-white">
                <h3 className="text-2xl font-black mb-8">立候補予定者</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {districtInfo?.candidateList.map((candidate) => (
                    <div key={candidate.id} className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-[40px] p-6 border border-white hover:shadow-lg transition-all">
                      <div className="text-6xl text-center mb-4">{candidate.icon}</div>
                      <h4 className="text-xl font-black text-slate-800 text-center mb-2">{candidate.name}</h4>
                      <div className="text-center">
                        <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-bold">{candidate.party}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Link
                href="/candidates"
                className="w-full py-8 bg-indigo-600 text-white rounded-[40px] font-black text-xl hover:scale-105 hover:shadow-lg shadow-2xl shadow-indigo-300 transition-all text-center block"
              >
                すべての候補者を見る
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
