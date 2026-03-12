-- 政党テーブル
CREATE TABLE IF NOT EXISTS parties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  logo_url TEXT,
  primary_color TEXT,
  website_url TEXT,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 選挙区テーブル
CREATE TABLE IF NOT EXISTS election_districts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prefecture TEXT NOT NULL,
  district_number INTEGER NOT NULL,
  district_name TEXT NOT NULL,
  population INTEGER,
  area_sq_km FLOAT,
  geojson JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(prefecture, district_number)
);

-- 候補者テーブル
CREATE TABLE IF NOT EXISTS candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_kana TEXT,
  party_id UUID REFERENCES parties(id),
  election_district_id UUID REFERENCES election_districts(id),
  age INTEGER,
  gender TEXT,
  education TEXT,
  experience TEXT,
  profile_image_url TEXT,
  twitter_handle TEXT,
  instagram_handle TEXT,
  website_url TEXT,
  bio TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 政策テーブル
CREATE TABLE IF NOT EXISTS policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 政党の政策スタンステーブル
CREATE TABLE IF NOT EXISTS party_policy_stances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  party_id UUID NOT NULL REFERENCES parties(id) ON DELETE CASCADE,
  policy_id UUID NOT NULL REFERENCES policies(id) ON DELETE CASCADE,
  position_score INTEGER CHECK (position_score >= -100 AND position_score <= 100),
  description TEXT,
  source_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(party_id, policy_id)
);

-- 国会発言テーブル
CREATE TABLE IF NOT EXISTS diet_speeches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID REFERENCES candidates(id),
  session_id TEXT,
  meeting_date DATE,
  speech_content TEXT,
  committee TEXT,
  source_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- キャッシュテーブル（API取得結果の履歴）
CREATE TABLE IF NOT EXISTS api_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_name TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  data JSONB NOT NULL,
  fetched_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- インデックス作成
CREATE INDEX idx_candidates_party_id ON candidates(party_id);
CREATE INDEX idx_candidates_district_id ON candidates(election_district_id);
CREATE INDEX idx_party_policies_party_id ON party_policy_stances(party_id);
CREATE INDEX idx_diet_speeches_candidate_id ON diet_speeches(candidate_id);
CREATE INDEX idx_api_cache_source_endpoint ON api_cache(source_name, endpoint);
CREATE INDEX idx_api_cache_expires_at ON api_cache(expires_at);

-- RLSを有効化（公開読み取り可能）
ALTER TABLE parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE election_districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE party_policy_stances ENABLE ROW LEVEL SECURITY;
ALTER TABLE diet_speeches ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_cache ENABLE ROW LEVEL SECURITY;

-- RLSポリシー（全員読み取り可能）
CREATE POLICY "parties_select_all" ON parties FOR SELECT USING (true);
CREATE POLICY "election_districts_select_all" ON election_districts FOR SELECT USING (true);
CREATE POLICY "candidates_select_all" ON candidates FOR SELECT USING (true);
CREATE POLICY "policies_select_all" ON policies FOR SELECT USING (true);
CREATE POLICY "party_policy_stances_select_all" ON party_policy_stances FOR SELECT USING (true);
CREATE POLICY "diet_speeches_select_all" ON diet_speeches FOR SELECT USING (true);
CREATE POLICY "api_cache_select_all" ON api_cache FOR SELECT USING (true);
