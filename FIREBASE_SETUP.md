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

Firestore コンソール > データ タブで、以下の 5 つのコレクションを作成してください。

### 5-1. `candidates` コレクション作成手順

1. 「コレクション作成」をクリック
2. コレクション ID に `candidates` と入力
3. 「自動生成」をクリック（最初のドキュメント ID を自動生成）
4. 以下のフィールドを追加：

| フィールド名 | 型 | 値（例） |
|----------|------|---------|
| name | string | 田中太郎 |
| party_id | string | party-001 |
| election_district_id | string | district-001 |
| bio | string | 衆議院議員（3期） |
| age | number | 45 |
| profile_image_url | string | https://... |
| website | string | https://... |
| twitter | string | @tanaka_taro |
| created_at | timestamp | 現在時刻 |
| updated_at | timestamp | 現在時刻 |

### 5-2. `parties` コレクション作成

コレクション ID: `parties`

| フィールド名 | 型 | 値（例） |
|----------|------|---------|
| name | string | 自由民主党 |
| color | string | #1E40AF |
| logo_url | string | https://... |
| official_website | string | https://www.jimin.jp/ |
| created_at | timestamp | 現在時刻 |

### 5-3. `parliamentary_records` コレクション作成

コレクション ID: `parliamentary_records`

| フィールド名 | 型 | 値（例） |
|----------|------|---------|
| candidate_id | string | candidate-001 |
| date | timestamp | 2026-03-01 |
| topic | string | 予算案 |
| session | string | 第213回通常国会 |
| speech_content | string | 我々は... |
| url | string | https://kokkai.ndl.go.jp/... |
| created_at | timestamp | 現在時刻 |

### 5-4. `policies` コレクション作成

コレクション ID: `policies`

| フィールド名 | 型 | 値（例） |
|----------|------|---------|
| category | string | 経済 |
| title | string | 成長戦略の推進 |
| description | string | 技術革新と人への投資 |
| created_at | timestamp | 現在時刻 |

### 5-5. `districts` コレクション作成

コレクション ID: `districts`

| フィールド名 | 型 | 値（例） |
|----------|------|---------|
| name | string | 東京都第1区 |
| code | string | 13001 |
| prefecture | string | 東京都 |
| created_at | timestamp | 現在時刻 |

**重要：各コレクションに最低 1 件以上のドキュメントを作成してください。**

## ステップ 6: セキュリティルール設定（重要：エラー解決のため必須）

Firestore コンソール > ルール タブで、以下の設定を行ってください。

**現在「permission-denied」エラーが表示されている場合、このステップが未実行です。**

### 6-1. ルール設定手順

1. Firebase Console にログイン
2. 左メニュー「Firestore Database」をクリック
3. 「ルール」タブをクリック
4. 既存ルール（deny all）を以下に置き換え
5. 「公開」ボタンをクリック

### 6-2. 開発用セキュリティルール（全読み取り許可）

以下のルールをコピー&ペーストして、すべての読み取りを許可します：

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 全コレクション公開読み取り許可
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

### 6-3. 本番用セキュリティルール（推奨）

本番環境では、認証ユーザーのみにアクセスを制限してください：

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 認証済みユーザーのみ読み取り許可
    match /candidates/{document=**} {
      allow read: if request.auth != null;
    }
    match /parties/{document=**} {
      allow read: if request.auth != null;
    }
    match /parliamentary_records/{document=**} {
      allow read: if request.auth != null;
    }
    match /policies/{document=**} {
      allow read: if request.auth != null;
    }
    match /districts/{document=**} {
      allow read: if request.auth != null;
    }
  }
}
```

**ステップ6を実行してから、アプリケーションをリロードしてください。**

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

