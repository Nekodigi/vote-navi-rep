import { NextRequest, NextResponse } from 'next/server';
import { generateText } from 'ai';
import policiesData from '@/data/policies.json';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, sliders, freeText, answers, answers: lifeAnswers } = body;

    if (type === 'quick') {
      // Quick diagnosis: convert sliders to vector
      const vector = {
        economy: sliders?.q1 || 0,
        government: sliders?.q2 || 0,
        society: sliders?.q3 || 0,
        national: sliders?.q4 || 0,
        reform: sliders?.q5 || 0,
      };

      // Generate reasoning with AI
      const reasoning = await generateText({
        model: 'openai/gpt-4o-mini',
        system: 'あなたはユーザーの政治的価値観を簡潔に分析するAIです。3～4文で、ユーザーが何を大切にしていて、どのような政治的スタンスを持っているかを説明してください。日本語で回答してください。',
        prompt: `ユーザーが入力した政治軸スライダー値: 
- 経済: ${sliders?.q1 || 0}
- 政府規模: ${sliders?.q2 || 0}
- 社会価値: ${sliders?.q3 || 0}
- 国家観: ${sliders?.q4 || 0}
- 変化への態度: ${sliders?.q5 || 0}

追加の自由記述: ${freeText || 'なし'}

このユーザーの政治的スタンスを分析してください。`,
      });

      // Calculate party matching with proper distance-based scoring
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
          // Max distance is sqrt(5 * 4) = 4.47, so normalize by that
          const rawScore = Math.max(0, 100 * (1 - distance / 4.47));
          
          // Round to 1 decimal place for display
          const score = Math.round(rawScore * 10) / 10;

          return {
            party: name,
            score,
            explanation: `${name}の政策方向性と比較して、あなたの回答は${score}%の相性度を示しています。`,
            alignedPolicies: partyData.policies || [],
            color: partyData.color || '#6366f1',
          };
        })
        .sort((a, b) => b.score - a.score);

      return NextResponse.json({
        success: true,
        type: 'quick',
        vector,
        reasoning: reasoning.text,
        partyRankings,
      });
    } else if (type === 'simple') {
      // Simple diagnosis: convert lifestyle answers to vector
      const lifeAnswersArray = lifeAnswers || answers || [];
      const avgScore = lifeAnswersArray.length > 0 
        ? lifeAnswersArray.reduce((a: number, b: number) => a + b, 0) / lifeAnswersArray.length
        : 0;

      const vector = {
        economy: (lifeAnswersArray[0] || 0) + (sliders?.economic || 0),
        government: avgScore,
        society: (sliders?.social || 0),
        national: (lifeAnswersArray[3] || 0),
        reform: (sliders?.change || 0),
      };

      // Generate reasoning
      const reasoning = await generateText({
        model: 'openai/gpt-4o-mini',
        system: '生活感覚診断の結果から、ユーザーの政治的スタンスを簡潔に説明するAIです。3～4文で分析してください。日本語で回答してください。',
        prompt: `ユーザーの生活感覚スコア: ${JSON.stringify(vector)}
        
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
          const rawScore = Math.max(0, 100 * (1 - distance / 4.47));
          const score = Math.round(rawScore * 10) / 10;

          return {
            party: name,
            score,
            explanation: `${name}の政策方向性と比較して、あなたの回答は${score}%の相性度を示しています。`,
            alignedPolicies: partyData.policies || [],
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
    }

    return NextResponse.json({ success: false, error: 'Invalid diagnosis type' });
  } catch (error) {
    console.error('[v0] Diagnosis API error:', error);
    return NextResponse.json({ success: false, error: 'Diagnosis failed' }, { status: 500 });
  }
}
