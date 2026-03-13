# Vote Navi 2026 - Supabase セットアップ手順

このファイルでは、Supabaseデータベースのセットアップ方法を説明します。

## 前提条件

- Supabaseプロジェクトが作成されている
- 環境変数が設定されている：
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## セットアップ手順

### 1. Supabaseコンソールを開く

1. [Supabase Dashboard](https://supabase.com/dashboard)にアクセス
2. プロジェクトを選択
3. 左メニューから **SQL Editor** をクリック

### 2. SQLスクリプトを実行

`SETUP_DATABASE.md` に記載されているスクリプトをコピーして、SQL Editorに貼り付けて実行します。

**実行順序：**
1. ステップ1: 選挙スキーマとテーブル作成
2. ステップ2: API同期用テーブル作成
3. ステップ3: Row Level Security (RLS) 設定
4. ステップ4: サンプルデータ挿入（オプション）

### 3. セットアップ完了確認

```sql
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;
```

このクエリで以下のテーブルが表示されれば完了：
- api_response_history
- api_sync_cache
- candidates
- districts
- parliamentary_records
- parties
- policies
- party_policy_stances

### 4. アプリケーション確認

ホームページをリロードして、「リアルタイムデータ同期」セクションにテーブル情報が表示されることを確認します。

## トラブルシューティング

| 問題 | 解決策 |
|------|------|
| テーブル作成時に "Already exists" エラー | スクリプトは既に実行済み。スキップして問題なし |
| テーブルが見つからない | SQL Editor を再度開いて、スクリプトを再実行 |
| RLS エラー | RLSポリシーが正しく設定されているか確認（ステップ3を実行） |
| データが表示されない | Table Editor でテーブルにデータが存在するか確認 |

## 次のステップ

セットアップ完了後：
1. ホームページの「データを同期」ボタンをクリックして、API同期をテスト
2. 各ページ（政策、候補者）でリアルタイムデータが表示されることを確認
3. 必要に応じて、外部API連携を有効化（`lib/api/external-data-sources.ts`参照）

## 詳細情報

詳しくは `SETUP_DATABASE.md` を参照してください。
