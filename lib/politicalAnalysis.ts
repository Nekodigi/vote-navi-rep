/**
 * Political Analysis Library
 * Core algorithms for stance analysis, matching, and policy comparison.
 */

export interface PolicyVector {
  economy: number      // -1 (interventionist) to +1 (free market)
  welfare: number      // -1 (minimal) to +1 (expansive)
  environment: number  // -1 (development) to +1 (conservation)
  diplomacy: number    // -1 (pacifist) to +1 (assertive)
  governance: number   // -1 (decentralized) to +1 (centralized)
}

export interface MatchResult {
  candidate: string
  score: number // 0–100
  explanation: string
  alignedPolicies: string[]
}

export interface IdeologyPosition {
  x: number // economic axis
  y: number // social axis
}

export interface TaggedSpeech {
  speaker: string
  party: string
  policyTags: string[]
  summary: string
  speechId?: string
  date?: string
  url?: string
}

// Policy axis labels in Japanese for explanations
const AXIS_LABELS: Record<keyof PolicyVector, string> = {
  economy: '経済政策',
  welfare: '社会福祉',
  environment: '環境政策',
  diplomacy: '外交・安保',
  governance: '統治・行政',
}

const POLICY_KEYWORDS: Record<keyof PolicyVector, string[]> = {
  economy: ['経済', '税', '財政', '金融', '雇用', '賃金', 'GDP', '規制緩和', '市場', '企業'],
  welfare: ['福祉', '社会保障', '医療', '年金', '子育て', '教育', '貧困', '支援', '育児', '介護'],
  environment: ['環境', '気候', '再生可能', 'エネルギー', '脱炭素', '原発', 'CO2', '温暖化', '自然', '森林'],
  diplomacy: ['外交', '安保', '防衛', '自衛隊', '米軍', '中国', '北朝鮮', '核', '平和', '条約'],
  governance: ['行政', '地方分権', '規制', '官僚', '透明性', 'デジタル', '改革', '公務員', '中央', '憲法'],
}

/**
 * Cosine similarity between two policy vectors.
 * Returns a value between -1 and 1.
 */
export function cosineSimilarity(a: PolicyVector, b: PolicyVector): number {
  const axes = Object.keys(a) as (keyof PolicyVector)[]
  const dotProduct = axes.reduce((sum, key) => sum + a[key] * b[key], 0)
  const magnitudeA = Math.sqrt(axes.reduce((sum, key) => sum + a[key] ** 2, 0))
  const magnitudeB = Math.sqrt(axes.reduce((sum, key) => sum + b[key] ** 2, 0))
  if (magnitudeA === 0 || magnitudeB === 0) return 0
  return dotProduct / (magnitudeA * magnitudeB)
}

/**
 * Calculate match percentage (0–100) between a user and a candidate/party.
 */
export function calculateMatch(
  userVector: PolicyVector,
  candidateVector: PolicyVector,
  candidateName: string
): MatchResult {
  const similarity = cosineSimilarity(userVector, candidateVector)
  // Map from [-1, 1] to [0, 100]
  const score = Math.round(((similarity + 1) / 2) * 100)
  const { explanation, alignedPolicies } = generateExplanation(userVector, candidateVector)
  return { candidate: candidateName, score, explanation, alignedPolicies }
}

/**
 * Generate a human-readable explanation of policy alignment.
 * Returns top 2–3 aligned policies.
 */
export function generateExplanation(
  userVector: PolicyVector,
  candidateVector: PolicyVector
): { explanation: string; alignedPolicies: string[] } {
  const axes = Object.keys(userVector) as (keyof PolicyVector)[]

  // Calculate difference per axis (lower = more aligned)
  const diffs = axes
    .map(key => ({
      key,
      label: AXIS_LABELS[key],
      diff: Math.abs(userVector[key] - candidateVector[key]),
      userVal: userVector[key],
      candVal: candidateVector[key],
    }))
    .sort((a, b) => a.diff - b.diff)

  const top = diffs.slice(0, 3)
  const alignedPolicies = top.map(d => d.label)

  const descriptions = top.map(d => {
    const both = (d.userVal > 0.3 && d.candVal > 0.3)
      ? `${d.label}の拡充`
      : (d.userVal < -0.3 && d.candVal < -0.3)
      ? `${d.label}の縮小`
      : `${d.label}への中立的立場`
    return both
  })

  const explanation = `あなたとこの候補者は${descriptions.join('、')}について近い立場を持っています。`
  return { explanation, alignedPolicies }
}

/**
 * Convert a 5-axis policy vector into a 2D ideology map position.
 * X = economic axis (economy)
 * Y = social axis (avg of welfare, environment, governance)
 */
export function calculateIdeologyPosition(vector: PolicyVector): IdeologyPosition {
  const x = vector.economy
  const y = (vector.welfare + vector.environment + vector.governance) / 3
  return { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) }
}

/**
 * Tag a speech text with relevant policy categories using keyword matching.
 */
export function tagSpeechWithPolicies(speechText: string): (keyof PolicyVector)[] {
  const tags: (keyof PolicyVector)[] = []
  const lowerText = speechText.toLowerCase()

  for (const [axis, keywords] of Object.entries(POLICY_KEYWORDS) as [keyof PolicyVector, string[]][]) {
    const matched = keywords.some(kw => lowerText.includes(kw))
    if (matched) tags.push(axis)
  }

  return tags
}

/**
 * Rank all parties/candidates against a user vector.
 * Returns sorted array from highest to lowest match.
 */
export function rankCandidates(
  userVector: PolicyVector,
  candidates: Record<string, PolicyVector>
): MatchResult[] {
  return Object.entries(candidates)
    .map(([name, vector]) => calculateMatch(userVector, vector, name))
    .sort((a, b) => b.score - a.score)
}

/**
 * Normalize a raw score object into a PolicyVector.
 * Clamps all values to [-1, 1].
 */
export function normalizePolicyVector(raw: Record<string, number>): PolicyVector {
  const clamp = (v: number) => Math.max(-1, Math.min(1, v))
  return {
    economy: clamp(raw.economy ?? 0),
    welfare: clamp(raw.welfare ?? 0),
    environment: clamp(raw.environment ?? 0),
    diplomacy: clamp(raw.diplomacy ?? 0),
    governance: clamp(raw.governance ?? 0),
  }
}
