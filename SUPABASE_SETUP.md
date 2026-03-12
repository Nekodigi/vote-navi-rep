# Vote Navi 2026 - Supabase リアルタイム外部API連携ガイド

## 概要

Vote Navi 2026 は、Supabaseを利用して複数の外部データソースから選挙情報をリアルタイムに取得・表示するアプリケーションです。

---

## アーキテクチャ

```
外部API（総務省、国会会議録検索、政党サイト）
    ↓
Next.js API Routes（/api/sync/）
    ↓
Supabase PostgreSQL（キャッシング・保存）
    ↓
フロントエンド（React + Supabase Realtime）
```

---

## 設定手順

### 1. Supabaseのセットアップ

1. [Supabase Dashboard](https://app.supabase.com)にログイン
2. 新しいプロジェクトを作成
3. 接続情報を取得：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

4. **SQL エディタ**でマイグレーションスクリプトを実行：
   ```
   scripts/001_create_election_schema.sql
   scripts/001_create_tables.sql
   scripts/002_insert_data.sql
   scripts/003_create_api_sync_tables.sql
   scripts/004_add_policies_and_districts.sql
   ```

### 2. 環境変数の設定

`.env.local`に以下を追加：

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# 外部API（オプション）
MINSYUSYO_API_KEY=your_key
KOKKAI_API_KEY=your_key
GOOGLE_MAPS_API_KEY=your_key
```

---

## 機能別実装ガイド

### 📊 政策比較ダッシュボード

- **ファイル**: `app/policies/page.tsx`
- **データソース**: Supabase `parties`, `party_policy_stances`
- **リアルタイム**: ✅ Supabase Realtime購読で自動更新

**使用例**:
```tsx
const { data: partiesData } = useRealtimeData('parties');
const { data: policiesData } = useRealtimeData('party_policy_stances');
```

### 👥 候補者情報名鑑

- **ファイル**: `app/candidates/page.tsx`
- **データソース**: Supabase `candidates`, `parliamentary_records`
- **リアルタイム**: ✅ 国会発言記録が自動更新

**統合データ取得**:
```tsx
const { data: candidates } = useRealtimeData('candidates');
const { data: records } = useRealtimeData('parliamentary_records');
```

### 🗳️ 選挙区自動判定

- **ファイル**: `app/district/page.tsx`（今後実装）
- **Google Maps API**: 位置情報から選挙区判定
- **Supabase**: `districts`テーブル

---

## API エンドポイント

### GET /api/parties
```bash
curl https://your-app/api/parties
```

**レスポンス**:
```json
{
  "parties": [
    {
      "id": "uuid",
      "name": "政党名",
      "color": "#102C73",
      "scores": {"economy": 7, ...}
    }
  ]
}
```

### GET /api/candidates
```bash
curl https://your-app/api/candidates?district=tokyo-1&party=party_id
```

### GET /api/parliamentary-records
```bash
curl https://your-app/api/parliamentary-records?candidate_id=candidate_id
```

### POST /api/sync
データベースを外部APIと同期

```bash
curl -X POST https://your-app/api/sync
```

---

## 外部API連携実装例

### 1. 総務省 e-Stat API（選挙区データ）

```typescript
// lib/api/external-data-sources.ts
export async function syncDistrictsFromGov() {
  const response = await fetch(
    `https://api.e-stat.go.jp/api/1.0/datasets?...`,
    {
      headers: {
        Authorization: `Bearer ${process.env.MINSYUSYO_API_KEY}`,
      },
    }
  );
  
  const data = await response.json();
  // Supabaseに保存
  const { error } = await supabase
    .from('election_districts')
    .upsert(data.districts);
}
```

### 2. 国会会議録検索 API（発言記録）

```typescript
export async function syncSpeeches() {
  const response = await fetch(
    'https://kokkai.ndl.go.jp/api/v1/search',
    { params: { query: '...' } }
  );
  
  // Supabaseに保存
  await supabase
    .from('parliamentary_records')
    .upsert(data);
}
```

### 3. Google Maps Geocoding（選挙区判定）

```typescript
export async function getDistrictFromLocation(lat: number, lng: number) {
  const response = await fetch(
    `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}`,
    { params: { key: process.env.GOOGLE_MAPS_API_KEY } }
  );
  
  const address = response.json().results[0].formatted_address;
  // 住所から選挙区を判定
}
```

---

## リアルタイム同期の設定

### Supabase Realtime の有効化

Supabase Dashboard → **Replication**で以下のテーブルを有効化：
- `parties`
- `candidates`
- `parliamentary_records`
- `party_policy_stances`

### カスタムHook: useRealtimeData

```typescript
import { useRealtimeData } from '@/lib/hooks/useRealtimeData';

export function MyComponent() {
  const { data, loading, error } = useRealtimeData('candidates');
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    <div>
      {data.map(candidate => (
        <div key={candidate.id}>{candidate.name}</div>
      ))}
    </div>
  );
}
```

---

## キャッシング戦略

### api_sync_cache テーブル

各APIの同期状態を記録：
```sql
SELECT * FROM api_sync_cache
WHERE source_name = 'districts'
AND last_synced_at > NOW() - INTERVAL '1 hour';
```

### 差分更新

```typescript
const { data: cacheData } = await supabase
  .from('api_sync_cache')
  .select('*')
  .eq('source_name', 'districts')
  .single();

// 前回から1時間以上経過していればアップデート
if (!cacheData || cacheData.last_synced_at < new Date(Date.now() - 3600000)) {
  await syncDistricts();
}
```

---

## トラブルシューティング

### Supabase接続エラー

```
Error: NEXT_PUBLIC_SUPABASE_URL is not set
```

→ 環境変数を確認してください

### Realtime更新が反映されない

1. Dashboard → **Replication** でテーブルが有効か確認
2. RLSポリシーが SELECT を許可しているか確認
3. ブラウザコンソールでエラーを確認

### API呼び出しが遅い

1. Supabase Realtimeの接続状態を確認
2. キャッシング戦略を調整（スクリプト参照）
3. インデックスが適切に作成されているか確認

---

## 次のステップ

- [ ] Google Maps API 完全統合
- [ ] 国会会議録 API 実装
- [ ] 政党公式サイト スクレイピング
- [ ] WebSocket用の Server-Sent Events 実装
- [ ] Push通知機能
- [ ] オフライン対応（Service Worker）

---

## リソース

- [Supabase ドキュメント](https://supabase.com/docs)
- [Supabase Realtime](https://supabase.com/docs/guides/realtime)
- [Next.js サーバーアクション](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)
- [総務省 e-Stat API](https://www.e-stat.go.jp/)
- [国会会議録検索](https://kokkai.ndl.go.jp/)
