-- Vote Navi Database Schema

-- ========== 政党テーブル ==========
CREATE TABLE IF NOT EXISTS public.parties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL,
  manifesto_url TEXT,
  official_website TEXT,
  scores JSONB DEFAULT '{"economy": 5, "education": 5, "security": 5, "environment": 5, "freedom": 5}'::jsonb,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ========== 選挙区テーブル ==========
CREATE TABLE IF NOT EXISTS public.districts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  prefecture TEXT NOT NULL,
  city TEXT,
  town TEXT,
  zipcode TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ========== 候補者テーブル ==========
CREATE TABLE IF NOT EXISTS public.candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  party_id UUID NOT NULL REFERENCES public.parties(id),
  district_id UUID NOT NULL REFERENCES public.districts(id),
  bio TEXT,
  avatar_url TEXT,
  terms_served INTEGER DEFAULT 0,
  website TEXT,
  twitter TEXT,
  facebook TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ========== 国会発言記録テーブル ==========
CREATE TABLE IF NOT EXISTS public.parliamentary_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES public.candidates(id),
  topic TEXT NOT NULL,
  date DATE NOT NULL,
  session TEXT NOT NULL,
  content TEXT NOT NULL,
  url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ========== インデックス作成 ==========
CREATE INDEX IF NOT EXISTS idx_candidates_party_id ON public.candidates(party_id);
CREATE INDEX IF NOT EXISTS idx_candidates_district_id ON public.candidates(district_id);
CREATE INDEX IF NOT EXISTS idx_candidates_name ON public.candidates(name);
CREATE INDEX IF NOT EXISTS idx_parliamentary_records_candidate_id ON public.parliamentary_records(candidate_id);
CREATE INDEX IF NOT EXISTS idx_parliamentary_records_date ON public.parliamentary_records(date DESC);
CREATE INDEX IF NOT EXISTS idx_districts_zipcode ON public.districts(zipcode);
CREATE INDEX IF NOT EXISTS idx_districts_name ON public.districts(name);

-- ========== RLS設定 ==========
ALTER TABLE public.parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parliamentary_records ENABLE ROW LEVEL SECURITY;

-- ========== RLSポリシー（すべてのユーザーが読み取り可能）==========
CREATE POLICY "parties_select_all" ON public.parties FOR SELECT USING (true);
CREATE POLICY "districts_select_all" ON public.districts FOR SELECT USING (true);
CREATE POLICY "candidates_select_all" ON public.candidates FOR SELECT USING (true);
CREATE POLICY "parliamentary_records_select_all" ON public.parliamentary_records FOR SELECT USING (true);
