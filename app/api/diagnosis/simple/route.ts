import { NextRequest, NextResponse } from 'next/server';
import { generateText } from 'ai';
import policiesData from '@/data/policies.json';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { answers, sliderValues } = body;

    // Normalize answers to -1 to 1 range
    const answersArray = Array.isArray(answers) ? answers : Object.values(answers || {});
    const normalizedAnswers = answersArray.map((val: number) => {
      // Clamp to -1 to 1 range
      const clamped = Math.max(-1, Math.min(1, (val || 0) / 100));
      return clamped;
    });

    const avgScore = normalizedAnswers.length > 0
      ? normalizedAnswers.reduce((a: number, b: number) => a + b, 0) / normalizedAnswers.length
      : 0;

    // Build vector from normalized answers and sliders
    const vector = {
      economy: normalizedAnswers[2] ? -normalizedAnswers[2] : 0, // Economic answer inverted
      government: avgScore, // Government: avg of all answers
      society: normalizedAnswers[1] || 0, // Society: change vs tradition
      national: normalizedAnswers[3] || 0, // National: international vs national
      reform: (sliderValues?.change || 0), // Reform: from slider
    };

    // Clamp vector values to -1 to 1
    Object.keys(vector).forEach(key => {
      vector[key as keyof typeof vector] = Math.max(-1, Math.min(1, vector[key as keyof typeof vector]));
    });

    console.log('[v0] Simple diagnosis user vector:', vector);

    // Generate AI reasoning
    const reasoning = await generateText({
      model: 'openai/gpt-4o-mini',
      system: '生活感覚診断の結果から、ユーザーの政治的スタンスを簡潔に説明するAIです。3～4文で分析してください。日本語で回答してください。',
      prompt: `ユーザーの生活感覚診断スコア（-1～1に正規化）: 
- 経済: ${(vector.economy).toFixed(2)}
- 政府規模: ${(vector.government).toFixed(2)}
- 社会価値: ${(vector.society).toFixed(2)}
- 国家観: ${(vector.national).toFixed(2)}
- 改革姿勢: ${(vector.reform).toFixed(2)}

このスコアから、ユーザーの政治的スタンスを分析してください。`,
    });

    // Calculate party matching
    const parties = (policiesData as any).parties || {};
    const partyRankings = Object.entries(parties)
      .map(([name, partyData]: [string, any]) => {
        const pVector = partyData.vector || {
          economy: 0,
          government: 0,
          society: 0,
          national: 0,
          reform: 0,
        };

        // Calculate Euclidean distance
        const distance = Math.sqrt(
          Math.pow(vector.economy - pVector.economy, 2) +
          Math.pow(vector.government - pVector.government, 2) +
          Math.pow(vector.society - pVector.society, 2) +
          Math.pow(vector.national - pVector.national, 2) +
          Math.pow(vector.reform - pVector.reform, 2)
        );

        // Convert distance to 0-100 match score
        // Max distance in 5D space with -1 to 1 range = sqrt(5 * 4) = 4.47
        const rawScore = Math.max(0, 100 * (1 - distance / 4.47));
        
        // Round to 1 decimal place for display
        const score = Math.round(rawScore * 10) / 10;

        console.log(`[v0] ${name} - distance: ${distance.toFixed(2)}, score: ${score}`);

        return {
          party: name,
          score,
          explanation: `${name}の政策方向性と比較して、あなたの回答は${score}%の相性度を示しています。`,
          alignedPolicies: partyData.policies?.slice(0, 3) || [],
          color: partyData.color || '#6366f1',
        };
      })
      .sort((a, b) => b.score - a.score);

    return NextResponse.json({
      success: true,
      type: 'simple',
      vector,
      reasoning: reasoning.text,
      partyRankings,
    });
  } catch (error) {
    console.error('[v0] Simple diagnosis API error:', error);
    return NextResponse.json({ success: false, error: 'Diagnosis failed' }, { status: 500 });
  }
}
