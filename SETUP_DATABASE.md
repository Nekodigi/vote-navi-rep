# Supabaseデータベースセットアップガイド

環境変数の設定後、Supabaseデータベースに必要なテーブルを作成する必要があります。

## ステップ1: Supabaseコンソールを開く

1. [Supabase Dashboard](https://supabase.com/dashboard)にログイン
2. プロジェクトを選択
3. **SQL Editor** を開く（左メニュー）

## ステップ2: SQL スクリプトを実行する

以下のスクリプトをコンソールにコピー&ペーストして実行してください。

### 1. 選挙スキーマとテーブル作成

```sql
-- 政党テーブル
CREATE TABLE IF NOT EXISTS public.parties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  color TEXT,
  logo_url TEXT,
  official_website TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 選挙区テーブル
CREATE TABLE IF NOT EXISTS public.districts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT,
  prefecture TEXT,
  num_seats INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 候補者テーブル
CREATE TABLE IF NOT EXISTS public.candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  party_id UUID REFERENCES public.parties(id),
  election_district_id UUID REFERENCES public.districts(id),
  age INTEGER,
  bio TEXT,
  experience TEXT,
  profile_image_url TEXT,
  website TEXT,
  twitter TEXT,
  terms_served INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 政策テーブル
CREATE TABLE IF NOT EXISTS public.policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 政党政策スタンステーブル
CREATE TABLE IF NOT EXISTS public.party_policy_stances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  party_id UUID NOT NULL REFERENCES public.parties(id),
  policy_id UUID NOT NULL REFERENCES public.policies(id),
  stance_value NUMERIC, -- -5 から 5 のスケール
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 国会発言記録テーブル
CREATE TABLE IF NOT EXISTS public.parliamentary_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID REFERENCES public.candidates(id),
  date TIMESTAMP WITH TIME ZONE,
  session TEXT,
  topic TEXT,
  speech_content TEXT,
  url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 2. API同期用テーブル作成

```sql
-- API同期キャッシュテーブル
CREATE TABLE IF NOT EXISTS public.api_sync_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_name TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  last_synced_at TIMESTAMP WITH TIME ZONE,
  sync_status TEXT, -- 'success' | 'error' | 'pending'
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(source_name, endpoint)
);

-- API応答履歴テーブル
CREATE TABLE IF NOT EXISTS public.api_response_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_name TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  response_data JSONB,
  status_code INTEGER,
  fetched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 3. Row Level Security (RLS) 設定

```sql
-- すべてのテーブルでRLSを有効化
ALTER TABLE public.parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.party_policy_stances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parliamentary_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_sync_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_response_history ENABLE ROW LEVEL SECURITY;

-- 匿名ユーザー向けポリシー（読み取り専用）
CREATE POLICY "Allow anonymous read" ON public.parties FOR SELECT USING (true);
CREATE POLICY "Allow anonymous read" ON public.districts FOR SELECT USING (true);
CREATE POLICY "Allow anonymous read" ON public.candidates FOR SELECT USING (true);
CREATE POLICY "Allow anonymous read" ON public.policies FOR SELECT USING (true);
CREATE POLICY "Allow anonymous read" ON public.party_policy_stances FOR SELECT USING (true);
CREATE POLICY "Allow anonymous read" ON public.parliamentary_records FOR SELECT USING (true);
CREATE POLICY "Allow anonymous read" ON public.api_sync_cache FOR SELECT USING (true);
CREATE POLICY "Allow anonymous read" ON public.api_response_history FOR SELECT USING (true);
```

### 4. サンプルデータ挿入（オプション）

```sql
-- 政党データを挿入
INSERT INTO public.parties (name, color, official_website) VALUES
('自由民主党', '#1e40af', 'https://www.jimin.jp/'),
('日本維新の会', '#fbbf24', 'https://www.nippon-ishin.jp/'),
('立憲民主党', '#c084fc', 'https://cdp-japan.jp/'),
('公明党', '#3b82f6', 'https://www.komei.or.jp/'),
('共産党', '#dc2626', 'https://www.jcp.or.jp/')
ON CONFLICT DO NOTHING;

-- 選挙区データを挿入
INSERT INTO public.districts (name, code, prefecture, num_seats) VALUES
('東京都第1区', 'TK01', '東京都', 1),
('東京都第2区', 'TK02', '東京都', 1),
('大阪府第1区', 'OS01', '大阪府', 1),
('大阪府第2区', 'OS02', '大阪府', 1),
('神奈川県第1区', 'KG01', '神奈川県', 1)
ON CONFLICT DO NOTHING;
```

## ステップ3: テーブル確認

以下のクエリを実行して、テーブルが正しく作成されたか確認：

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

## ステップ4: アプリケーション確認

スクリプト実行後、アプリケーションを再度読み込んでください。ホームページの「リアルタイムデータ同期」セクションに、各テーブルのレコード数が表示されます。

## トラブルシューティング

### エラー: "Already exists"
- このエラーが出た場合、スクリプトは既に実行されています。スキップして問題ありません。

### テーブルが見つからないエラー
- Supabaseコンソールで SQL Editor を再度開き、スクリプトを再実行してください。

### データが表示されない
- RLSポリシーが正しく設定されているか確認してください。
- データベース > Table Editor で各テーブルを確認してください。
