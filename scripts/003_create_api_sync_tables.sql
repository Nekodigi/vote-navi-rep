-- API キャッシング用テーブル
CREATE TABLE IF NOT EXISTS public.api_sync_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_name TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  last_synced_at TIMESTAMP,
  data_hash TEXT,
  sync_status TEXT DEFAULT 'pending',
  error_message TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(source_name, endpoint)
);

-- API レスポンス履歴テーブル
CREATE TABLE IF NOT EXISTS public.api_response_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_name TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  response_data JSONB,
  status_code INTEGER,
  fetched_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- インデックス作成
CREATE INDEX IF NOT EXISTS idx_api_sync_cache_source ON public.api_sync_cache(source_name, endpoint);
CREATE INDEX IF NOT EXISTS idx_api_response_history_source ON public.api_response_history(source_name, endpoint);
CREATE INDEX IF NOT EXISTS idx_api_response_history_fetched_at ON public.api_response_history(fetched_at DESC);

-- RLS設定
ALTER TABLE public.api_sync_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_response_history ENABLE ROW LEVEL SECURITY;

-- RLSポリシー（読み取り可能）
CREATE POLICY "api_sync_cache_select_all" ON public.api_sync_cache FOR SELECT USING (true);
CREATE POLICY "api_response_history_select_all" ON public.api_response_history FOR SELECT USING (true);
