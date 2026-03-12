## エラー解決ガイド

### 現在のエラー状況

アプリケーションで発生しているエラーはすべて、**Supabaseインテグレーションが設定されていない**ことが原因です。

```
[browser] [v0] Failed to fetch sync status: SyntaxError: Unexpected token '<', "<!DOCTYPE "...
```

このエラーは、APIが404エラーページ（HTML）を返しているため、JSONパーサーが失敗していることを示しています。

---

### 修正内容

以下のエラーハンドリングが追加されました：

1. **`useRealtimeData.ts`** - Supabase未設定時の例外処理
   - データ取得失敗時も空配列を返す
   - リアルタイム接続エラーを graceful に処理

2. **`DataSyncDashboard.tsx`** - API呼び出しのエラーハンドリング
   - 非JSON応答を検出
   - ユーザーに対して設定方法を表示

3. **`candidates/page.tsx`** - JSX構文修正
   - 条件付きレンダリングの構造を正確化

---

### Supabaseを設定する方法

設定メニュー（右上 ⚙️）から以下の手順で追加できます：

1. **Settings** を開く
2. **Connect** セクションで **Supabase** を検索
3. 新しい Supabase プロジェクトを作成するか、既存プロジェクトを接続
4. 環境変数が自動的に設定されます

---

### 設定後の動作

Supabaseを設定すると：

- `DataSyncDashboard` が実際のリアルタイムデータ同期状況を表示
- `useRealtimeData` がSupabase Realtimeからのライブ更新を受信
- 候補者情報、政策データが自動更新される

---

### Supabase設定なしでの利用

現在のコードは**Supabase設定がなくても動作する**ように設計されています：
- UIは表示される
- エラーメッセージがユーザーに表示される
- モックデータを直接エンコードすることで基本機能は利用可能

ただし、外部API連携とリアルタイム同期を活用するにはSupabase設定が必須です。
