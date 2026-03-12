// Firestore Schema Definitions for Vote Navi 2026

export interface PoliticalScores {
  economy: number;
  education: number;
  security: number;
  environment: number;
  freedom: number;
}

export interface PartyDocument extends PoliticalScores {
  id: string;
  name: string;
  partyName: string;
  policy_summary: string;
  logo?: string;
  website?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CandidateDocument {
  id: string;
  name: string;
  partyId: string;
  district: string;
  age?: number;
  occupation?: string;
  bio?: string;
  photoUrl?: string;
  parliamentaryTerms?: number;
  isIncumbent?: boolean;
  dietSpeechCount?: number;
  topicsOfInterest?: string[];
  socialMedia?: {
    twitter?: string;
    facebook?: string;
    instagram?: string;
  };
  supportingOrganizations?: string[];
  policies?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface UserDiagnosisDocument {
  userId: string;
  scores: PoliticalScores;
  topMatches: Array<{
    partyId: string;
    matchRate: number;
    partyName: string;
  }>;
  rawInput?: string;
  createdAt: Date;
  expiresAt?: Date; // For privacy, delete after 30 days
}

export interface DistrictDocument {
  id: string;
  name: string;
  prefecture: string;
  number: number;
  boundaries?: {
    // GeoJSON format for mapping
    type: 'Polygon' | 'MultiPolygon';
    coordinates: number[][][] | number[][][][];
  };
  candidates?: string[]; // Array of candidate IDs
  createdAt: Date;
  updatedAt: Date;
}

export interface PolicyDocument {
  id: string;
  partyId: string;
  title: string;
  category: 'economy' | 'education' | 'security' | 'environment' | 'freedom' | 'other';
  content: string;
  source?: string; // URL to official source
  releaseDate?: Date;
  createdAt: Date;
}

export interface RawSourceDocument {
  id: string;
  type: 'diet-speech' | 'manifesto' | 'official-document';
  title: string;
  author?: string;
  partyId?: string;
  candidateId?: string;
  fullText: string;
  sourceUrl?: string;
  timestamp?: Date;
  createdAt: Date;
}

// Collection names constants
export const COLLECTIONS = {
  PARTIES: 'parties',
  CANDIDATES: 'candidates',
  USER_DIAGNOSES: 'user_diagnoses',
  DISTRICTS: 'districts',
  POLICIES: 'policies',
  RAW_SOURCES: 'raw_sources',
} as const;

// Default party data for initialization
export const DEFAULT_PARTIES: PartyDocument[] = [
  {
    id: 'ldp',
    name: '自由民主党',
    partyName: 'Liberal Democratic Party',
    economy: 6,
    education: 5,
    security: 9,
    environment: 6,
    freedom: 4,
    policy_summary: '自衛隊明記の改憲推進、段階的な教育無償化、賃上げ重視の成長戦略。',
    website: 'https://www.jimin.jp/',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'jip',
    name: '日本維新の会',
    partyName: 'Japan Innovation Party',
    economy: 9,
    education: 10,
    security: 8,
    environment: 5,
    freedom: 7,
    policy_summary: '教育の完全無償化を最優先。規制緩和と徹底した行財政改革を主張。',
    website: 'https://www.nippon-ishin.jp/',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'cdp',
    name: '立憲民主党',
    partyName: 'Constitutional Democratic Party',
    economy: 4,
    education: 8,
    security: 3,
    environment: 9,
    freedom: 8,
    policy_summary: '人への投資を重視。多様性を認め合う社会と、まっとうな政治の実現。',
    website: 'https://cdp-japan.jp/',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];
