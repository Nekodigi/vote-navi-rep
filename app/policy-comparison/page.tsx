import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';

export const metadata = {
  title: '政策比較ダッシュボード | VoteNavi',
  description: '各政党の政策スタンスを5つの軸ごとにわかりやすく比較できます。AIによる要約で、難しい政策もすっきり理解。',
};

interface PolicyIssue {
  id: string;
  title: string;
  description: string;
}

interface PartyPolicyStance {
  party: string;
  color: string;
  stance: string;
  keywords: string[];
}

const POLICY_ISSUES: PolicyIssue[] = [
  {
    id: 'economy',
    title: '経済政策',
    description: 'どの程度、市場に任せ、どの程度政府が介入すべきか'
  },
  {
    id: 'government',
    title: '政府規模',
    description: '税負担と社会保障のバランスについての考え方'
  },
  {
    id: 'society',
    title: '社会価値',
    description: '伝統と革新、保守とリベラルのバランス'
  },
  {
    id: 'national',
    title: '国家観・外交',
    description: 'ナショナリズムと国際協調のバランス'
  },
  {
    id: 'reform',
    title: '改革姿勢',
    description: '制度改革と現状維持のバランス'
  },
];

const PARTY_STANCES: Record<string, Record<string, PartyPolicyStance>> = {
  economy: {
    '自由民主党': {
      party: '自由民主党',
      color: '#C8102E',
      stance: '市場経済を重視し、自由な経済活動を推進。大企業や経営者向けの政策が多い傾向。',
      keywords: ['市場重視', '規制緩和', '成長戦略']
    },
    '立憲民主党': {
      party: '立憲民主党',
      color: '#004EA2',
      stance: '格差是正と再分配を重視。低所得層への支援と中間層の保護を掲げている。',
      keywords: ['格差改善', '再分配', '労働者保護']
    },
    '日本維新の会': {
      party: '日本維新の会',
      color: '#00A550',
      stance: '市場原理と地方分権を重視。規制緩和で民間企業の活力を引き出す方針。',
      keywords: ['地方分権', '規制緩和', '民間活力']
    },
    '公明党': {
      party: '公明党',
      color: '#E85298',
      stance: 'バランス型。市場経済を基本としつつ、セーフティネットも重視する現実的なアプローチ。',
      keywords: ['バランス型', 'セーフティネット', '中道']
    },
    '日本共産党': {
      party: '日本共産党',
      color: '#E60012',
      stance: '資本主義批判と共産主義理想。格差解消と労働者保護を最優先課題とする。',
      keywords: ['格差解消', '社会主義', '労働者最優先']
    },
    '国民民主党': {
      party: '国民民主党',
      color: '#F5A500',
      stance: '現実的なバランス重視。経済成長と生活安定の両立を目指す。',
      keywords: ['現実的', '成長と安定', '実利主義']
    },
    'れいわ新選組': {
      party: 'れいわ新選組',
      color: '#E4007F',
      stance: '格差是正と反緊縮財政。消費税廃止と給付金拡充を主張。',
      keywords: ['反緊縮', '給付金重視', '消費税廃止']
    },
    '社会民主党': {
      party: '社会民主党',
      color: '#007B3A',
      stance: '福祉国家志向。高い税負担で充実した社会保障を実現する理想を掲げる。',
      keywords: ['福祉国家', '高負担', '再分配重視']
    }
  },
  government: {
    '自由民主党': {
      party: '自由民主党',
      color: '#C8102E',
      stance: '小さな政府志向。自助・自立を重視し、民間や地域への委譲を推進。',
      keywords: ['小さな政府', '自助重視', '民間活力']
    },
    '立憲民主党': {
      party: '立憲民主党',
      color: '#004EA2',
      stance: '大きな政府志向。社会保障と公共サービスを充実させる方針。',
      keywords: ['大きな政府', '福祉充実', '公共サービス']
    },
    '日本維新の会': {
      party: '日本維新の会',
      color: '#00A550',
      stance: '効率的な小さな政府。行政改革と地方分権で無駄を削減。',
      keywords: ['行政改革', '効率化', '小さな政府']
    },
    '公明党': {
      party: '公明党',
      color: '#E85298',
      stance: 'バランス型。基本的には小さな政府だが、弱者保護は手厚い。',
      keywords: ['バランス型', '弱者保護', 'セーフティネット']
    },
    '日本共産党': {
      party: '日本共産党',
      color: '#E60012',
      stance: '大きな政府志向。政府が経済を統制し、平等を実現する理想。',
      keywords: ['大きな政府', '計画経済', '平等重視']
    },
    '国民民主党': {
      party: '国民民主党',
      color: '#F5A500',
      stance: 'バランス重視。必要な政府機能は果たしつつ、効率化も追求。',
      keywords: ['バランス', '効率化', '実用的']
    },
    'れいわ新選組': {
      party: 'れいわ新選組',
      color: '#E4007F',
      stance: '大きな政府志向。政府による所得保障と雇用創出を重視。',
      keywords: ['大きな政府', '雇用創出', '所得保障']
    },
    '社会民主党': {
      party: '社会民主党',
      color: '#007B3A',
      stance: '大きな政府志向。福祉国家の実現に向け、政府の役割を重視。',
      keywords: ['大きな政府', '福祉国家', '政府主導']
    }
  },
  society: {
    '自由民主党': {
      party: '自由民主党',
      color: '#C8102E',
      stance: '伝統と保守を重視。日本文化の継承と家族制度の維持を大切にする。',
      keywords: ['伝統重視', '文化継承', '家族制度']
    },
    '立憲民主党': {
      party: '立憲民主党',
      color: '#004EA2',
      stance: 'リベラルで多様性を尊重。LGBTQや少数派の権利を推進。',
      keywords: ['多様性', 'リベラル', '人権擁護']
    },
    '日本維新の会': {
      party: '日本維新の会',
      color: '#00A550',
      stance: 'やや保守。伝統を尊重しつつ、実用性も重視する現実的立場。',
      keywords: ['現実的', 'やや保守', '実用性']
    },
    '公明党': {
      party: '公明党',
      color: '#E85298',
      stance: 'バランス型。伝統を尊重しつつ、共生社会を目指す。',
      keywords: ['バランス', '共生社会', '調和']
    },
    '日本共産党': {
      party: '日本共産党',
      color: '#E60012',
      stance: 'リベラルで平等志向。既存の社会構造の改革を主張。',
      keywords: ['平等志向', '構造改革', 'リベラル']
    },
    '国民民主党': {
      party: '国民民主党',
      color: '#F5A500',
      stance: 'バランス重視。伝統と変化のバランスを見極めた現実的政策。',
      keywords: ['バランス', '現実的', '中道']
    },
    'れいわ新選組': {
      party: 'れいわ新選組',
      color: '#E4007F',
      stance: 'リベラル志向。弱者支援と既得権打破を掲げる。',
      keywords: ['弱者支援', '既得権打破', 'リベラル']
    },
    '社会民主党': {
      party: '社会民主党',
      color: '#007B3A',
      stance: 'リベラルで平等志向。多様性を尊重し、社会的弱者の保護を最優先。',
      keywords: ['多様性', '平等', '弱者保護']
    }
  },
  national: {
    '自由民主党': {
      party: '自由民主党',
      color: '#C8102E',
      stance: 'ナショナリズムと国防重視。積極的防衛力整備と日米同盟強化。',
      keywords: ['防衛力強化', '国防重視', '日米同盟']
    },
    '立憲民主党': {
      party: '立憲民主党',
      color: '#004EA2',
      stance: '平和主義と国際協調重視。憲法9条の理想を大切にする。',
      keywords: ['平和主義', '憲法9条', '国際協調']
    },
    '日本維新の会': {
      party: '日本維新の会',
      color: '#00A550',
      stance: '現実的国防。必要な防衛力を整備しつつ外交も重視。',
      keywords: ['現実的', '実用的防衛', 'バランス']
    },
    '公明党': {
      party: '公明党',
      color: '#E85298',
      stance: 'バランス型。平和主義を基本としながら、現実的防衛も認める。',
      keywords: ['平和基本', '現実的', 'バランス']
    },
    '日本共産党': {
      party: '日本共産党',
      color: '#E60012',
      stance: '徹底的平和主義。軍備廃止と非同盟志向。',
      keywords: ['平和主義', '軍備廃止', '非同盟']
    },
    '国民民主党': {
      party: '国民民主党',
      color: '#F5A500',
      stance: 'バランス重視。現実的国防と国際協調の両立を模索。',
      keywords: ['バランス', '現実的', '協調']
    },
    'れいわ新選組': {
      party: 'れいわ新選組',
      color: '#E4007F',
      stance: '平和主義と反グローバリズム。既存の国際秩序に批判的。',
      keywords: ['平和主義', '反グローバル', '批判的']
    },
    '社会民主党': {
      party: '社会民主党',
      color: '#007B3A',
      stance: '徹底的平和主義。軍備廃止と非暴力を理想とする。',
      keywords: ['平和主義', '非暴力', '軍備廃止']
    }
  },
  reform: {
    '自由民主党': {
      party: '自由民主党',
      color: '#C8102E',
      stance: '段階的改革重視。保守的だが、必要な改革には応じる柔軟性。',
      keywords: ['段階的', '保守的', '柔軟性']
    },
    '立憲民主党': {
      party: '立憲民主党',
      color: '#004EA2',
      stance: '改革志向。労働制度や社会保障の抜本的改革を掲げる。',
      keywords: ['改革志向', '抜本改革', '進歩的']
    },
    '日本維新の会': {
      party: '日本維新の会',
      color: '#00A550',
      stance: '急進的改革。行政改革と規制緩和を徹底追求。',
      keywords: ['急進的', '徹底改革', '規制緩和']
    },
    '公明党': {
      party: '公明党',
      color: '#E85298',
      stance: 'バランス型改革。現実的で実現可能な改革を重視。',
      keywords: ['現実的', 'バランス', '実現可能']
    },
    '日本共産党': {
      party: '日本共産党',
      color: '#E60012',
      stance: '根本的改革。資本主義の廃止と共産主義への移行を掲げる。',
      keywords: ['根本改革', '体制変革', '共産主義']
    },
    '国民民主党': {
      party: '国民民主党',
      color: '#F5A500',
      stance: '現実的改革。国民生活の向上につながる改革を選別。',
      keywords: ['現実的', '生活重視', '選別的']
    },
    'れいわ新選組': {
      party: 'れいわ新選組',
      color: '#E4007F',
      stance: '急進的改革。既得権の打破と経済体制の転換を主張。',
      keywords: ['急進的', '既得権打破', '体制転換']
    },
    '社会民主党': {
      party: '社会民主党',
      color: '#007B3A',
      stance: '根本的改革志向。福祉国家への転換を目指す。',
      keywords: ['改革志向', '福祉国家', '転換']
    }
  }
};

export default function PolicyComparisonPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="border-b border-slate-200 sticky top-0 z-40 bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <ChevronLeft className="w-6 h-6 text-slate-600" />
            </Link>
            <h1 className="text-2xl font-black text-slate-900">政策比較ダッシュボード</h1>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Introduction */}
        <div className="space-y-2">
          <p className="text-lg text-slate-700 leading-relaxed">
            各政党がどのような政策方向性を持っているのか、5つの主要な政治軸ごとに比較できます。
            各党の特徴的なスタンスと、その背景にある価値観を理解しましょう。
          </p>
        </div>

        {/* Policy Comparison Grid */}
        <div className="space-y-8">
          {POLICY_ISSUES.map((issue) => (
            <div key={issue.id} className="bg-white border-2 border-slate-200 rounded-3xl p-8 space-y-6">
              {/* Issue Header */}
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-slate-900">{issue.title}</h2>
                <p className="text-slate-600">{issue.description}</p>
              </div>

              {/* Party Stances Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.entries(PARTY_STANCES[issue.id] || {}).map(([partyName, stance]) => (
                  <div
                    key={partyName}
                    className="border-2 rounded-2xl p-5 space-y-4 hover:shadow-lg transition-all"
                    style={{ borderColor: stance.color + '30', backgroundColor: stance.color + '08' }}
                  >
                    {/* Party Name and Color */}
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full flex-shrink-0"
                        style={{ backgroundColor: stance.color }}
                      />
                      <h3 className="font-black text-slate-900">{partyName}</h3>
                    </div>

                    {/* Stance Description */}
                    <p className="text-sm text-slate-700 leading-relaxed">{stance.stance}</p>

                    {/* Keywords */}
                    <div className="flex flex-wrap gap-2">
                      {stance.keywords.map((keyword, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 rounded-full text-xs font-bold bg-white"
                          style={{ color: stance.color, border: `1.5px solid ${stance.color}` }}
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Info */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 space-y-2">
          <p className="text-sm font-bold text-blue-900 uppercase">📊 データについて</p>
          <p className="text-sm text-blue-800">
            このダッシュボードは、各政党の公式声明と政策綱領を基に、わかりやすく要約したものです。
            実際には政党内でも意見の多様性がある場合があります。詳細は各政党の公式サイトでご確認ください。
          </p>
        </div>
      </div>
    </main>
  );
}
