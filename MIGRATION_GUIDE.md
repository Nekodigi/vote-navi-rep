# Supabase から Firebase (Firestore) への移行ガイド

このドキュメントは、Vote Navi 2026 を Supabase から Firebase (Firestore) に切り替えたことをまとめています。

## 何が変わったか

### 1. データベース
- **変更前**: Supabase (PostgreSQL)
- **変更後**: Firebase (Firestore)

### 2. クライアント設定
- **削除**: `lib/supabase/client.ts`、`lib/supabase/server.ts`
- **新規**: `lib/firebase/config.ts`、`lib/firebase/utils.ts`

### 3. リアルタイムデータ購読
- **削除**: Supabase Realtime チャネル
- **新規**: Firestore `onSnapshot` リスナー

### 4. API ルート
以下のファイルが Firebase 対応に更新されました：
- `/app/api/candidates/route.ts`
- `/app/api/parties/route.ts`
- `/app/api/parliamentary-records/route.ts`
- `/app/api/sync/status/route.ts`

### 5. フロントエンドフック
- **更新**: `lib/hooks/useRealtimeData.ts` - Firestore リアルタイムリスナー対応

## セットアップ手順

### ステップ 1: Firebase 環境変数の設定

右上の設定メニュー > Vars に以下を追加：

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

詳細は `FIREBASE_SETUP.md` を参照してください。

### ステップ 2: Firestore コレクション作成

`FIREBASE_SETUP.md` の「ステップ 5」に従って、以下のコレクションを作成：
- `candidates` - 候補者情報
- `parties` - 政党情報
- `parliamentary_records` - 国会発言記録
- `policies` - 政策情報
- `districts` - 選挙区情報

### ステップ 3: アプリケーション確認

1. アプリをリロード
2. ホームページの「リアルタイムデータ同期」セクションで、各コレクションのレコード数が表示されることを確認

## 技術的な変更

### 削除されたファイル
- `lib/supabase/` ディレクトリ全体
- `scripts/` 内の SQL ファイル（SQLマイグレーション不要）

### 新規ファイル
- `lib/firebase/config.ts` - Firebase 初期化
- `lib/firebase/utils.ts` - Firestore ヘルパー関数

### 更新されたファイル
- `lib/hooks/useRealtimeData.ts` - Firestore リアルタイムリスナー
- `app/api/*/route.ts` - Firebase クエリロジック
- `components/DataSyncDashboard.tsx` - Firebase エラーハンドリング
- `package.json` - Supabase 依存関係削除

## データ構造の違い

### Firestore ドキュメント構造

Firestore は JSON形式でドキュメントを保存します：

```
Collection: candidates
  Document: candidate-001
    {
      id: "candidate-001",
      name: "田中太郎",
      party_id: "party-001",
      election_district_id: "district-001",
      bio: "衆議院議員（3期）",
      age: 45,
      profile_image_url: "https://...",
      created_at: "2026-03-13T00:00:00Z",
      updated_at: "2026-03-13T00:00:00Z"
    }
```

## よくある質問

**Q: リアルタイム更新は動作しますか？**
A: はい。Firestore の `onSnapshot` リスナーがリアルタイム更新を提供します。

**Q: ネストされたデータ（リレーション）はどのように扱いますか？**
A: Firestore ではネストされたドキュメント参照が使用できます。必要に応じて複数のクエリを実行してデータを結合します。

**Q: オフラインサポートはありますか？**
A: Firebase SDK は標準でオフラインサポートを提供します（ローカルキャッシュ機能）。

**Q: セキュリティルールはどのように設定しますか？**
A: `FIREBASE_SETUP.md` のステップ 6 を参照してください。

## パフォーマンス最適化

### 推奨事項
1. **インデックス作成** - 複数フィールドでクエリする場合はインデックスを作成
2. **バッチ読み取り** - 複数ドキュメント取得時は `getDocs()` を使用
3. **ページネーション** - 大規模なコレクションには `limit()` で制限
4. **フィールド制限** - 不要なフィールドは取得しない

## トラブルシューティング

**エラー: "Permission denied"**
- Firestore セキュリティルール設定を確認
- テストモードが有効になっているか確認

**エラー: "Could not find specified collection"**
- Firestore コンソールでコレクションが作成されているか確認
- ドキュメント名が正しいか確認

**データが表示されない**
- 環境変数が正しく設定されているか確認
- Firestore コンソールにサンプルデータが存在するか確認

## 次のステップ

1. Firestore コレクションにサンプルデータを挿入
2. セキュリティルール設定
3. 本番環境の環境変数を設定
4. Firebase Authentication の設定（オプション）

詳細は公式ドキュメントを参照してください：
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Guide](https://firebase.google.com/docs/firestore)
