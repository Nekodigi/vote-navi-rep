// Firestore Database Setup Script
// Run with: node scripts/setup-firestore.js

const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
const serviceAccount = {
  type: 'service_account',
  project_id: process.env.GOOGLE_CLOUD_PROJECT_ID,
  private_key_id: process.env.GOOGLE_CLOUD_PRIVATE_KEY_ID,
  private_key: process.env.GOOGLE_CLOUD_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  client_email: process.env.GOOGLE_CLOUD_CLIENT_EMAIL,
  client_id: process.env.GOOGLE_CLOUD_CLIENT_ID,
  auth_uri: 'https://accounts.google.com/o/oauth2/auth',
  token_uri: 'https://oauth2.googleapis.com/token',
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
});

const db = admin.firestore();

// Candidate Data
const candidates = [
  {
    id: '1',
    name: '田中太郎',
    party: '自由民主党',
    district: '東京都第1区',
    age: 45,
    bio: '衆議院議員（3期）。党派を超えた子育て支援の強化に尽力。',
    parliamentarySessions: 156,
    mainPolicies: ['成長戦略の推進', '教育無償化の段階的実施', '防衛力強化'],
    twitter: 'tanaka_taro',
    facebook: 'tanaka.taro',
    scores: { economy: 7, education: 6, security: 8, environment: 5, freedom: 6 }
  },
  {
    id: '2',
    name: '佐藤花子',
    party: '日本維新の会',
    district: '東京都第1区',
    age: 38,
    bio: '衆議院議員（1期）。規制緩和と教育改革の旗手。',
    parliamentarySessions: 89,
    mainPolicies: ['規制撤廃', '教育の完全無償化', '行財政改革'],
    twitter: 'sato_hanako',
    facebook: 'sato.hanako',
    scores: { economy: 9, education: 8, security: 6, environment: 4, freedom: 9 }
  },
  {
    id: '3',
    name: '鈴木次郎',
    party: '立憲民主党',
    district: '東京都第1区',
    age: 52,
    bio: '衆議院議員（4期）。人への投資と多様性を重視する政策家。',
    parliamentarySessions: 201,
    mainPolicies: ['人への投資', '気候変動対策', '多様性社会の構築'],
    twitter: 'suzuki_jiro',
    facebook: 'suzuki.jiro',
    scores: { economy: 4, education: 8, security: 4, environment: 9, freedom: 8 }
  }
];

// Party Data with Manifesto
const parties = [
  {
    id: '自由民主党',
    name: '自由民主党',
    color: '#0047AB',
    scores: { economy: 7, education: 6, security: 8, environment: 5, freedom: 6 },
    manifesto: {
      economy: '成長を第一とした経済政策。岸田政権の「新しい資本主義」を継続',
      education: '教育無償化を段階的に実施',
      security: '防衛費を段階的に増加させ、国防力を強化',
      environment: 'カーボンニュートラル2050を推進',
      freedom: '経済的自由と競争原理を重視'
    }
  },
  {
    id: '日本維新の会',
    name: '日本維新の会',
    color: '#FF6D00',
    scores: { economy: 9, education: 8, security: 6, environment: 4, freedom: 9 },
    manifesto: {
      economy: '規制撤廃と民間活力重視',
      education: '教育の完全無償化',
      security: '防衛力強化に積極的',
      environment: '効率的な環境技術投資',
      freedom: '個人の自由と規制緩和を推奨'
    }
  },
  {
    id: '立憲民主党',
    name: '立憲民主党',
    color: '#0066CC',
    scores: { economy: 4, education: 8, security: 4, environment: 9, freedom: 8 },
    manifesto: {
      economy: '格差是正と賃金向上を重視',
      education: '教育への予算増加と人員確保',
      security: '平和的解決を優先',
      environment: 'グリーン成長戦略の推進',
      freedom: '多様性社会と個人の権利を重視'
    }
  }
];

// Parliamentary Records
const parliamentaryRecords = [
  {
    id: '1',
    candidateId: '1',
    candidateName: '田中太郎',
    date: '2025-02-15',
    committee: '予算委員会',
    topic: '子育て支援政策',
    content: '子育て世代への支援拡充は急務。現在の施策では不十分であり、以下の点について質問する。',
    officialUrl: 'https://kokkai.ndl.go.jp/'
  },
  {
    id: '2',
    candidateId: '2',
    candidateName: '佐藤花子',
    date: '2025-02-10',
    committee: '経済産業委員会',
    topic: '規制緩和と雇用',
    content: '規制撤廃による経済活性化について、具体的な施策を提案したい。',
    officialUrl: 'https://kokkai.ndl.go.jp/'
  },
  {
    id: '3',
    candidateId: '3',
    candidateName: '鈴木次郎',
    date: '2025-02-05',
    committee: '環境委員会',
    topic: 'グリーン成長戦略',
    content: 'カーボンニュートラル実現に向けた投資策について、政府の方針をお聞きしたい。',
    officialUrl: 'https://kokkai.ndl.go.jp/'
  }
];

// District Data
const districts = [
  {
    id: 'tokyo-1',
    name: '東京都第1区',
    prefecture: '東京都',
    cities: ['千代田区', '中央区', '港区'],
    candidates: ['1', '2', '3'],
    competitiveness: '激戦区'
  }
];

async function setupFirestore() {
  try {
    console.log('Starting Firestore database setup...');

    // Add candidates
    console.log('Adding candidates...');
    for (const candidate of candidates) {
      await db.collection('candidates').doc(candidate.id).set(candidate);
    }

    // Add parties
    console.log('Adding parties...');
    for (const party of parties) {
      await db.collection('parties').doc(party.id).set(party);
    }

    // Add parliamentary records
    console.log('Adding parliamentary records...');
    for (const record of parliamentaryRecords) {
      await db.collection('parliamentaryRecords').doc(record.id).set(record);
    }

    // Add districts
    console.log('Adding districts...');
    for (const district of districts) {
      await db.collection('districts').doc(district.id).set(district);
    }

    console.log('Firestore setup completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error setting up Firestore:', error);
    process.exit(1);
  }
}

setupFirestore();
