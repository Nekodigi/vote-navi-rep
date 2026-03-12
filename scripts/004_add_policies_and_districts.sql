-- 候補者テーブルにフィールド追加（foreign key参照が必要な場合）
ALTER TABLE IF EXISTS public.candidates
ADD COLUMN IF NOT EXISTS election_district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL;

-- districts テーブルの確認（存在しない場合は作成）
CREATE TABLE IF NOT EXISTS public.districts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  prefecture TEXT NOT NULL,
  city TEXT,
  town TEXT,
  zipcode TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 既存の選挙区データをマイグレーション
INSERT INTO public.districts (code, name, prefecture, city, town, zipcode)
SELECT code, name, prefecture, city, town, zipcode
FROM public.districts
ON CONFLICT (code) DO NOTHING;

-- party_policy_stances テーブル（政策スタンス）
CREATE TABLE IF NOT EXISTS public.party_policy_stances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  party_id UUID NOT NULL REFERENCES public.parties(id) ON DELETE CASCADE,
  policy_id UUID NOT NULL REFERENCES public.policies(id) ON DELETE CASCADE,
  position_score INTEGER CHECK (position_score >= -100 AND position_score <= 100),
  description TEXT,
  source_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(party_id, policy_id)
);

-- policies テーブル
CREATE TABLE IF NOT EXISTS public.policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- インデックス作成
CREATE INDEX IF NOT EXISTS idx_party_policy_stances_party_id ON public.party_policy_stances(party_id);
CREATE INDEX IF NOT EXISTS idx_party_policy_stances_policy_id ON public.party_policy_stances(policy_id);
CREATE INDEX IF NOT EXISTS idx_policies_category ON public.policies(category);

-- RLS設定
ALTER TABLE public.policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.party_policy_stances ENABLE ROW LEVEL SECURITY;

-- RLSポリシー
CREATE POLICY "policies_select_all" ON public.policies FOR SELECT USING (true);
CREATE POLICY "party_policy_stances_select_all" ON public.party_policy_stances FOR SELECT USING (true);
