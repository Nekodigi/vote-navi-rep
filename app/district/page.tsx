'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Navigation, MapIcon, Calendar, Loader, ExternalLink, FileText } from 'lucide-react';

const BackgroundDecorative = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-100/20 rounded-full blur-3xl" />
  </div>
);

// 郵便番号から住所を取得（zipcloud APIを使用）
async function getAddressFromZipCode(zipCode: string) {
  const cleanZip = zipCode.replace(/[^0-9]/g, '');
  const res = await fetch(`https://zipcloud.ibsnet.co.jp/api/search?zipcode=${cleanZip}`);
  const data = await res.json();
  if (data.status === 200 && data.results?.length > 0) {
    const r = data.results[0];
    return {
      address: `${r.address1}${r.address2}${r.address3}`,
      prefecture: r.address1,
      city: r.address2,
      town: r.address3,
    };
  }
  return null;
}

// 都道府県から衆議院選挙区名を生成
function getPrefectureDistrict(prefecture: string): string {
  const map: Record<string, string> = {
    '北海道': '北海道', '青森県': '青森県', '岩手県': '岩手県',
    '宮城県': '宮城県', '秋田県': '秋田県', '山形県': '山形県',
    '福島県': '福島県', '茨城県': '茨城県', '栃木県': '栃木県',
    '群馬県': '群馬県', '埼玉県': '埼玉県', '千葉県': '千葉県',
    '東京都': '東京都', '神奈川県': '神奈川県', '新潟県': '新潟県',
    '富山県': '富山県', '石川県': '石川県', '福井県': '福井県',
    '山梨県': '山梨県', '長野県': '長野県', '岐阜県': '岐阜県',
    '静岡県': '静岡県', '愛知県': '愛知県', '三重県': '三重県',
    '滋賀県': '滋賀県', '京都府': '京都府', '大阪府': '大阪府',
    '兵庫県': '兵庫県', '奈良県': '奈良県', '和歌山県': '和歌山県',
    '鳥取県': '鳥取県', '島根県': '島根県', '岡山県': '岡山県',
    '広島県': '広島県', '山口県': '山口県', '徳島県': '徳島県',
    '香川県': '香川県', '愛媛県': '愛媛県', '高知県': '高知県',
    '福岡県': '福岡県', '佐賀県': '佐賀県', '長崎県': '長崎県',
    '熊本県': '熊本県', '大分県': '大分県', '宮崎県': '宮崎県',
    '鹿児島県': '鹿児島県', '沖縄県': '沖縄県',
  };
  return map[prefecture] || prefecture;
}

interface KokkaiSpeech {
  speechID: string;
  speaker: string;
  speakerGroup: string;
  nameOfHouse: string;
  nameOfMeeting: string;
  date: string;
  speech: string;
  url: string;
}

interface LocationData {
  address: string;
  prefecture: string;
  city: string;
  town: string;
  speeches: KokkaiSpeech[];
  totalCount: number;
}

export default function DistrictPage() {
  const [locationData, setLocationData] = useState<LocationData | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zipCode, setZipCode] = useState('');

  // 都道府県でKokkai APIから現職議員の発言を取得
  async function fetchLocalSpeeches(prefecture: string): Promise<{ speeches: KokkaiSpeech[]; total: number }> {
    const res = await fetch(`/api/kokkai/search?any=${encodeURIComponent(prefecture)}&maximumRecords=20`);
    if (!res.ok) return { speeches: [], total: 0 };
    const data = await res.json();
    return {
      speeches: data.speeches ?? [],
      total: data.numberOfRecords ?? 0,
    };
  }

  const handleZipCodeSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!zipCode.trim()) { setError('郵便番号を入力してください'); return; }
    setIsLoadingAddress(true);
    setError(null);

    try {
      const addressData = await getAddressFromZipCode(zipCode);
      if (!addressData) {
        setError('郵便番号が見つかりません。正しい郵便番号を入力してください。');
        return;
      }

      const { speeches, total } = await fetchLocalSpeeches(addressData.prefecture);

      setLocationData({
        address: addressData.address,
        prefecture: addressData.prefecture,
        city: addressData.city,
        town: addressData.town,
        speeches,
        totalCount: total,
      });
      setZipCode('');
    } catch (err) {
      setError('住所の取得に失敗しました。もう一度お試しください。');
    } finally {
      setIsLoadingAddress(false);
    }
  };

  const handleLocationDetection = async () => {
    setIsDetecting(true);
    setError(null);
    if (!navigator.geolocation) {
      setError('お使いのブラウザは位置情報に対応していません。');
      setIsDetecting(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        setIsLoadingAddress(true);
        try {
          // Nominatim（OpenStreetMap）で逆ジオコーディング
          const { latitude, longitude } = position.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=ja`,
            { headers: { 'User-Agent': 'VoteNavi2026/1.0' } }
          );
          const geo = await res.json();
          const prefecture = geo.address?.state || geo.address?.county || '東京都';
          const city = geo.address?.city || geo.address?.town || '';
          const town = geo.address?.suburb || geo.address?.neighbourhood || '';
          const address = `${prefecture}${city}${town}`;

          const { speeches, total } = await fetchLocalSpeeches(prefecture);

          setLocationData({ address, prefecture, city, town, speeches, totalCount: total });
        } catch {
          setError('位置情報の解析に失敗しました。郵便番号で検索してください。');
        } finally {
          setIsLoadingAddress(false);
          setIsDetecting(false);
        }
      },
      () => {
        setError('位置情報へのアクセスを許可してください。');
        setIsDetecting(false);
      }
    );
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
          <div className="font-black text-xl">選挙区判定</div>
          <div className="w-20"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-24">
        {isLoadingAddress ? (
          <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-8">
            <h2 className="text-4xl font-black text-center">住所を判定中です</h2>
            <div className="relative w-32 h-32">
              <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-600 border-r-indigo-600 animate-spin" />
              <div className="absolute inset-8 rounded-full bg-indigo-50 flex items-center justify-center">
                <MapIcon className="w-10 h-10 text-indigo-600" />
              </div>
            </div>
            <p className="text-slate-400 font-medium">国会発言データを取得中...</p>
          </div>
        ) : !locationData ? (
          <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-12">
            <div className="text-center space-y-6 max-w-2xl">
              <h1 className="text-6xl font-black tracking-tighter">選挙区を、<br />判定する。</h1>
              <p className="text-slate-400 text-xl font-medium">位置情報から、あなたの地域の国会議員の発言を確認。</p>
            </div>

            <div className="w-full max-w-md bg-white/70 backdrop-blur-3xl rounded-[60px] shadow-2xl p-12 border border-white">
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
                <p className="text-slate-400 font-bold text-sm text-center">位置情報は選挙区判定にのみ使用されます。</p>
              </div>
            </div>

            <div className="w-full max-w-2xl">
              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-slate-500 font-bold">または</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleZipCodeSearch} className="w-full max-w-md">
              <div className="bg-white/70 backdrop-blur-3xl rounded-[40px] p-6 shadow-lg border border-white">
                <label className="block text-sm font-black text-slate-600 mb-3 uppercase tracking-widest">郵便番号から検索</label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="例：100-0013"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    className="flex-1 px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:border-indigo-600 font-medium"
                  />
                  <button type="submit" className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black hover:scale-105 transition-all">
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
              onClick={() => { setLocationData(null); setError(null); }}
              className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold transition-colors"
            >
              <ChevronLeft size={20} />
              位置情報を再取得
            </button>

            {/* 地域ヘッダー */}
            <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white rounded-[60px] p-12 shadow-2xl">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                  <MapIcon size={32} />
                </div>
                <div>
                  <p className="text-indigo-200 text-sm uppercase tracking-widest font-black">Your Region</p>
                  <h2 className="text-4xl font-black tracking-tighter">{getPrefectureDistrict(locationData.prefecture)}</h2>
                </div>
              </div>
              <p className="text-indigo-200 text-lg">{locationData.address}</p>
              {locationData.totalCount > 0 && (
                <p className="mt-3 text-indigo-300 text-sm font-bold">
                  この地域に関連する国会発言：{locationData.totalCount.toLocaleString()}件
                </p>
              )}
            </div>

            {/* 国会発言リスト */}
            <div className="space-y-4">
              <h3 className="text-2xl font-black text-slate-800">
                {locationData.prefecture}に関する国会発言
              </h3>
              {locationData.speeches.length === 0 ? (
                <div className="bg-white/80 rounded-[40px] p-12 text-center border border-white">
                  <p className="text-slate-500 font-bold">直近1年の発言データが見つかりませんでした。</p>
                </div>
              ) : (
                locationData.speeches.map((speech) => (
                  <a
                    key={speech.speechID}
                    href={speech.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block bg-white/80 backdrop-blur-3xl rounded-[40px] p-8 shadow-lg border border-white hover:shadow-2xl transition-all group"
                  >
                    <div className="flex items-start gap-5">
                      <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 flex-shrink-0">
                        <FileText size={22} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <span className="text-xs font-black bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
                            {speech.nameOfHouse}
                          </span>
                          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                            {speech.nameOfMeeting}
                          </span>
                          <span className="text-xs text-slate-400 font-bold">{speech.date}</span>
                        </div>
                        <p className="font-black text-slate-800 mb-2">
                          {speech.speaker}
                          {speech.speakerGroup && (
                            <span className="ml-2 text-sm font-bold text-slate-500">（{speech.speakerGroup}）</span>
                          )}
                        </p>
                        <p className="text-slate-600 text-sm leading-relaxed line-clamp-2">
                          {speech.speech?.substring(0, 180)}
                          {speech.speech?.length > 180 ? '…' : ''}
                        </p>
                      </div>
                      <ExternalLink className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 transition-colors flex-shrink-0 mt-1" />
                    </div>
                  </a>
                ))
              )}
            </div>

            <Link
              href="/sources"
              className="w-full py-8 bg-indigo-600 text-white rounded-[40px] font-black text-xl hover:scale-105 hover:shadow-lg shadow-2xl shadow-indigo-300 transition-all text-center block"
            >
              すべての国会発言を見る
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
