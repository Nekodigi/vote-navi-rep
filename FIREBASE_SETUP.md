# Firebase (Firestore) セットアップガイド

このガイドは、Vote Navi 2026 を Firebase の Firestore を使用して動作させるための手順です。

## ステップ 1: Firebase プロジェクトの作成

1. [Firebase Console](https://console.firebase.google.com/) にアクセス
2. 「プロジェクトを作成」をクリック
3. プロジェクト名を入力（例：`vote-navi-2026`）
4. Google Analytics を有効にしてプロジェクトを作成

## ステップ 2: Firebase アプリの登録

1. Firebase コンソールでプロジェクトを開く
2. 「ウェブアプリ」（Web icon）をクリック
3. アプリ名を入力（例：`vote-navi-web`）
4. 「登録」をクリック
5. 表示される設定情報をコピー

設定例：
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

## ステップ 3: 環境変数の設定

v0 の右上の「Settings」 > 「Vars」メニューに以下の環境変数を追加してください：

```
NEXT_PUBLIC_FIREBASE_API_KEY=YOUR_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID=YOUR_APP_ID
```

**設定方法：**
1. v0 画面右上の「Settings」ボタンをクリック
2. 「Vars」タブを開く
3. 各変数名をコピー&ペーストして、値を Firebase Console から取得した値に置き換える
4. 「Save」ボタンをクリック

**Firebase Console での値の取得方法：**
1. Firebase Console でプロジェクトを開く
2. 左メニュー「Build」> 「Authentication」をクリック
3. 「Web」タブを選択
4. 「Firebaseホスティング」または「Web アプリ」のコードをコピー
5. `firebaseConfig` オブジェクトから各値を取得

## ステップ 4: Firestore の初期化

1. Firebase コンソール > 左メニュー「Firestore Database」をクリック
2. 「データベースを作成」をクリック
3. ロケーション：`asia-northeast1`（東京）を選択
4. セキュリティルール：「テストモード」を選択（開発用）
5. 「作成」をクリック

## ステップ 5: コレクション作成とサンプルデータ挿入

Firestore コンソール > データ タブで以下の手順を実施：

### 1. `candidates` コレクション
```
フィールド例：
- id: candidate-001
- name: 田中太郎
- party_id: party-001
- election_district_id: district-001
- bio: 衆議院議員（3期）
- age: 45
- profile_image_url: https://...
- website: https://...
- twitter: @tanaka_taro
- created_at: 2026-03-13T00:00:00Z
- updated_at: 2026-03-13T00:00:00Z
```

### 2. `parties` コレクション
```
フィールド例：
- id: party-001
- name: 自由民主党
- color: #1E40AF
- logo_url: https://...
- official_website: https://www.jimin.jp/
- created_at: 2026-03-13T00:00:00Z
- updated_at: 2026-03-13T00:00:00Z
```

### 3. `parliamentary_records` コレクション
```
フィールド例：
- id: record-001
- candidate_id: candidate-001
- date: 2026-03-01T10:30:00Z
- topic: 予算案
- session: 第213回通常国会
- speech_content: 我々は...
- url: https://kokkai.ndl.go.jp/...
- created_at: 2026-03-13T00:00:00Z
```

### 4. `policies` コレクション
```
フィールド例：
- id: policy-001
- category: 経済
- title: 成長戦略の推進
- description: 技術革新と人への投資
- created_at: 2026-03-13T00:00:00Z
```

### 5. `districts` コレクション
```
フィールド例：
- id: district-001
- name: 東京都第1区
- code: 13001
- prefecture: 東京都
- created_at: 2026-03-13T00:00:00Z
```

## ステップ 6: セキュリティルール設定（本番用）

開発終了後、Firestore コンソール > ルール タブで以下を設定：

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 公開読み取り
    match /candidates/{document=**} {
      allow read: if true;
    }
    match /parties/{document=**} {
      allow read: if true;
    }
    match /parliamentary_records/{document=**} {
      allow read: if true;
    }
    match /policies/{document=**} {
      allow read: if true;
    }
    match /districts/{document=**} {
      allow read: if true;
    }
  }
}
```

## ステップ 7: アプリケーション確認

1. アプリケーションをリロード
2. ホームページで「リアルタイムデータ同期」セクションを確認
3. 候補者ページで「データを読み込み中...」から実データが表示されることを確認
4. 政策ページで政党データが表示されることを確認

## トラブルシューティング

**エラー: "Permission denied" (Firestore)**
→ セキュリティルールがテストモードになっているか確認

**エラー: "Could not find specified collection"**
→ Firestore コンソールでコレクションが作成されているか確認

**データが表示されない**
→ 環境変数が正しく設定されているか確認（右上設定メニュー > Vars）

## パッケージ情報

アプリで使用している Firebase パッケージ：
- `firebase` - Firebase SDK
- `firebase/firestore` - Firestore クライアント
- `firebase/auth` - Firebase Authentication

