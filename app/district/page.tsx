'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, MapPin, Search, Loader, CheckCircle, MapIcon } from 'lucide-react';
import { DistrictBackground } from '@/components/DynamicBackgrounds';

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
    };
  }
  return null;
}

interface DistrictResult {
  address: string;
  prefecture: string;
  city: string;
}

export default function DistrictPage() {
  const [zipCode, setZipCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DistrictResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!zipCode.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await getAddressFromZipCode(zipCode);
      if (data) {
        setResult(data);
      } else {
        setError('郵便番号が見つかりません。正しい郵便番号を入力してください。');
      }
    } catch (err) {
      setError('エラーが発生しました。もう一度お試しください。');
      console.error('[v0] District lookup error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setZipCode('');
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-pink-50 text-slate-900 relative">
      <DistrictBackground />

      {/* Header */}
      <header className="border-b border-slate-200/40 backdrop-blur-xl sticky top-0 z-40 bg-white/70">
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-purple-600 hover:text-purple-700 font-bold transition-colors">
            <ChevronLeft size={20} />
            戻る
          </Link>
          <div className="font-black text-lg">選挙区検索</div>
          <div className="w-20"></div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-2xl mx-auto px-8 py-12 relative z-10">
        <div className="space-y-12">
          {!result ? (
            <>
              {/* Intro */}
              <div className="space-y-4 text-center">
                <h1 className="text-5xl font-black leading-tight">
                  あなたの<br />
                  <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">選挙区を検索</span>
                </h1>
                <p className="text-lg text-slate-600">
                  郵便番号を入力するだけで、あなたの選挙区と議員情報が表示されます。
                </p>
              </div>

              {/* Input Area */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="block font-bold text-slate-700">郵便番号を入力</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      placeholder="例: 100-0001"
                      className="flex-1 px-4 py-3 border-2 border-slate-300 rounded-xl focus:border-purple-600 focus:outline-none font-medium"
                    />
                    <button
                      onClick={handleSearch}
                      disabled={!zipCode.trim() || loading}
                      className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {loading ? <Loader size={20} className="animate-spin" /> : <Search size={20} />}
                      {loading ? '検索中' : '検索'}
                    </button>
                  </div>
                </div>

                {/* Tips */}
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <p className="text-sm text-purple-900">
                    郵便番号は「123-4567」または「1234567」の形式で入力してください。
                  </p>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-sm text-red-700 font-medium">{error}</p>
                  </div>
                )}
              </div>

              {/* Info Box */}
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl p-8 space-y-4">
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <MapPin size={24} /> 選挙区ってなんですか？
                </h3>
                <p className="text-slate-700 leading-relaxed">
                  選挙区とは、衆議院選挙で投票する際の地域区分です。地域ごとに複数の議員候補が立候補し、投票者は自分の選挙区の候補者に投票します。
                </p>
                <div className="space-y-3 pt-4 border-t border-purple-200">
                  <div className="flex gap-3">
                    <span className="text-2xl">📍</span>
                    <div>
                      <p className="font-bold text-slate-900">全国289選挙区</p>
                      <p className="text-sm text-slate-600">日本全国が289の衆議院選挙区に分かれています</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-2xl">🗳️</span>
                    <div>
                      <p className="font-bold text-slate-900">投票先の決定</p>
                      <p className="text-sm text-slate-600">自分の選挙区の候補者をチェックして投票先を決めましょう</p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Result */}
              <div className="space-y-8 animate-in fade-in">
                {/* Success Message */}
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl p-8 text-center space-y-3">
                  <div className="flex justify-center">
                    <CheckCircle size={48} className="text-purple-600" />
                  </div>
                  <h2 className="text-3xl font-black text-slate-900">検索完了</h2>
                  <p className="text-slate-600">あなたの選挙区情報が表示されました</p>
                </div>

                {/* Address Info */}
                <div className="bg-white/80 backdrop-blur border-2 border-slate-200 rounded-2xl p-8 space-y-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-slate-600 font-bold uppercase tracking-wider">住所</p>
                      <p className="text-2xl font-black text-slate-900 mt-1">{result.address}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-slate-600 font-bold uppercase tracking-wider">都道府県</p>
                        <p className="text-xl font-black text-purple-600 mt-1">{result.prefecture}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600 font-bold uppercase tracking-wider">市区町村</p>
                        <p className="text-xl font-black text-pink-600 mt-1">{result.city}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Next Steps */}
                <div className="space-y-4">
                  <h3 className="text-lg font-black text-slate-900">次のステップ</h3>
                  <div className="grid gap-3">
                    <Link
                      href="/candidates"
                      className="p-4 bg-white border-2 border-slate-200 rounded-xl hover:border-purple-400 hover:shadow-lg transition-all text-center font-bold text-slate-900 flex items-center justify-center gap-2"
                    >
                      <MapIcon size={20} />
                      この地域の候補者を見る
                    </Link>
                    <Link
                      href="/diagnosis"
                      className="p-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:shadow-lg transition-all text-center font-bold flex items-center justify-center gap-2"
                    >
                      自分の相性を診断する
                    </Link>
                  </div>
                </div>

                {/* Reset Button */}
                <button
                  onClick={handleReset}
                  className="w-full py-3 border-2 border-slate-200 hover:border-slate-400 text-slate-700 rounded-xl font-bold transition-colors"
                >
                  別の郵便番号を検索
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
