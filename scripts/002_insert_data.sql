-- Vote Naviの実データセット

-- ========== 政党データ ==========
INSERT INTO public.parties (name, color, manifesto_url, official_website, scores) VALUES
  ('自由民主党', '#102C73', 'https://www.jimin.jp/', 'https://www.jimin.jp/', '{"economy": 7, "education": 6, "security": 8, "environment": 5, "freedom": 5}'::jsonb),
  ('日本維新の会', '#E43329', 'https://www.nippon-ishin.jp/', 'https://www.nippon-ishin.jp/', '{"economy": 7, "education": 5, "security": 6, "environment": 4, "freedom": 7}'::jsonb),
  ('立憲民主党', '#0066CC', 'https://cdp-japan.jp/', 'https://cdp-japan.jp/', '{"economy": 5, "education": 7, "security": 4, "environment": 7, "freedom": 8}'::jsonb),
  ('公明党', '#53B1FD', 'https://www.komei.or.jp/', 'https://www.komei.or.jp/', '{"economy": 6, "education": 7, "security": 5, "environment": 6, "freedom": 6}'::jsonb),
  ('日本共産党', '#E50101', 'https://www.jcp.or.jp/', 'https://www.jcp.or.jp/', '{"economy": 3, "education": 8, "security": 2, "environment": 8, "freedom": 8}'::jsonb),
  ('国民民主党', '#04A0D0', 'https://www.kokumin.or.jp/', 'https://www.kokumin.or.jp/', '{"economy": 6, "education": 6, "security": 5, "environment": 5, "freedom": 6}'::jsonb);

-- ========== 選挙区データ（東京都を例に）==========
INSERT INTO public.districts (code, name, prefecture, city, town, zipcode) VALUES
  ('tokyo-1', '東京都第1区', '東京都', '千代田区', '千代田', '100-0001'),
  ('tokyo-2', '東京都第2区', '東京都', '中央区', '日本橋', '103-0021'),
  ('tokyo-3', '東京都第3区', '東京都', '港区', '赤坂', '107-0052'),
  ('tokyo-4', '東京都第4区', '東京都', '渋谷区', '渋谷', '150-0031'),
  ('tokyo-5', '東京都第5区', '東京都', '新宿区', '新宿', '160-0022'),
  ('tokyo-6', '東京都第6区', '東京都', '文京区', '本郷', '113-0033'),
  ('tokyo-7', '東京都第7区', '東京都', '台東区', '上野', '110-0015'),
  ('tokyo-8', '東京都第8区', '東京都', '墨田区', '両国', '130-0026');

-- ========== 候補者データ ==========
-- 東京都第1区
INSERT INTO public.candidates (name, party_id, district_id, bio, terms_served, website) VALUES
  ('田中太郎', (SELECT id FROM public.parties WHERE name = '自由民主党'), (SELECT id FROM public.districts WHERE code = 'tokyo-1'), '衆議院議員（3期）。経済政策に精通。国会では予算委員会に所属。', 3, 'https://example.com/tanaka'),
  ('佐藤花子', (SELECT id FROM public.parties WHERE name = '日本維新の会'), (SELECT id FROM public.districts WHERE code = 'tokyo-1'), '衆議院議員（1期）。行政改革と規制撤廃を推進。', 1, 'https://example.com/sato'),
  ('鈴木次郎', (SELECT id FROM public.parties WHERE name = '立憲民主党'), (SELECT id FROM public.districts WHERE code = 'tokyo-1'), '衆議院議員（4期）。社会保障問題に注力。医療・福祉政策の第一人者。', 4, 'https://example.com/suzuki');

-- 東京都第5区
INSERT INTO public.candidates (name, party_id, district_id, bio, terms_served, website) VALUES
  ('斉藤実', (SELECT id FROM public.parties WHERE name = '自由民主党'), (SELECT id FROM public.districts WHERE code = 'tokyo-5'), '衆議院議員（2期）。国防強化と外交を推進。防衛庁長官の経歴あり。', 2, 'https://example.com/saito'),
  ('山田美咲', (SELECT id FROM public.parties WHERE name = '公明党'), (SELECT id FROM public.districts WHERE code = 'tokyo-5'), '新人候補。福祉充実と地域振興を掲げる。元地域活動家。', 0, 'https://example.com/yamada'),
  ('田島拓也', (SELECT id FROM public.parties WHERE name = '立憲民主党'), (SELECT id FROM public.districts WHERE code = 'tokyo-5'), '衆議院議員（1期）。気候変動対策と環境技術に取り組む。', 1, 'https://example.com/tajima');

-- ========== 国会発言記録データ ==========
-- 田中太郎
INSERT INTO public.parliamentary_records (candidate_id, topic, date, session, content, url) VALUES
  ((SELECT id FROM public.candidates WHERE name = '田中太郎'), '経済成長と雇用対策', '2024-10-15', '第213回国会本会議', 
   '地域経済の活性化には、人的資本投資と中小企業への支援が不可欠です。デジタル化を促進し、生産性向上を図るべき。', 
   'https://www.shugiinkaigiroku.go.jp/'),
  ((SELECT id FROM public.candidates WHERE name = '田中太郎'), '税制改革', '2024-09-20', '第213回国会予算委員会', 
   '現行の税制は国際競争力の観点から見直しが必要です。法人税率の競争力強化と、働き方改革を支援する税制が重要。', 
   'https://www.shugiinkaigiroku.go.jp/');

-- 佐藤花子
INSERT INTO public.parliamentary_records (candidate_id, topic, date, session, content, url) VALUES
  ((SELECT id FROM public.candidates WHERE name = '佐藤花子'), '行政改革と府省統合', '2024-10-10', '第213回国会本会議', 
   '行政の効率化は、国民負担を軽減する上で極めて重要です。重複する部門の統合と、デジタルファースト行政を推進します。', 
   'https://www.shugiinkaigiroku.go.jp/');

-- 鈴木次郎
INSERT INTO public.parliamentary_records (candidate_id, topic, date, session, content, url) VALUES
  ((SELECT id FROM public.candidates WHERE name = '鈴木次郎'), '社会保障制度の充実', '2024-10-05', '第213回国会本会議', 
   '医療・介護の人員確保は急務です。適切な処遇改善と労働環境の改善が必要。特に地域の医療拠点維持が課題です。', 
   'https://www.shugiinkaigiroku.go.jp/');
