import { NextRequest, NextResponse } from 'next/server';
import { generateText } from 'ai';
import policiesData from '@/data/policies.json';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, sliders, freeText, answers, answers: lifeAnswers } = body;

    if (type === 'quick') {
      // Quick diagnosis: convert sliders to vector, normalize from 0-100 to -1 to 1
      const vector = {
        economy: (sliders?.q1 || 0) / 50 - 1,
        government: (sliders?.q2 || 0) / 50 - 1,
        society: (sliders?.q3 || 0) / 50 - 1,
        national: (sliders?.q4 || 0) / 50 - 1,
        reform: (sliders?.q5 || 0) / 50 - 1,
      };

      console.log('[v0] User vector:', vector);
      console.log('[v0] Party vectors:', Object.entries((policiesData as any).parties || {}).map(([name, data]: [string, any]) => ({
        name,
        vector: data.vector
      })));

      // Generate reasoning with AI
      const reasoning = await generateText({
        model: 'openai/gpt-4o-mini',
        system: 'あなたはユーザーの政治的価値観を簡潔に分析するAIです。3～4文で、ユーザーが何を大切にしていて、どのような政治的スタンスを持っているかを説明してください。日本語で回答してください。',
        prompt: `ユーザーが入力した政治軸スライダー値（-1～1に正規化）: 
- 経済: ${(vector.economy).toFixed(2)}
- 政府規模: ${(vector.government).toFixed(2)}
- 社会価値: ${(vector.society).toFixed(2)}
- 国家観: ${(vector.national).toFixed(2)}
- 改革姿勢: ${(vector.reform).toFixed(2)}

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

          console.log(`[v0] Calculating distance for ${name}:`, pVector);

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
      // Simple diagnosis: convert lifestyle answers to vector, normalize to -1 to 1
      const lifeAnswersArray = lifeAnswers || answers || [];
      
      // Normalize each answer from 0-100 to -1 to 1
      const normalizedAnswers = lifeAnswersArray.map((val: number) => (val || 0) / 50 - 1);
      const avgScore = normalizedAnswers.length > 0 
        ? normalizedAnswers.reduce((a: number, b: number) => a + b, 0) / normalizedAnswers.length
        : 0;

      // Normalize sliders values too (assuming 0-100 range)
      const vector = {
        economy: normalizedAnswers[0] || 0,
        government: avgScore,
        society: normalizedAnswers[2] || 0,
        national: normalizedAnswers[3] || 0,
        reform: normalizedAnswers[4] || 0,
      };

      console.log('[v0] Simple diagnosis user vector:', vector);

      // Generate reasoning
      const reasoning = await generateText({
        model: 'openai/gpt-4o-mini',
        system: '生活感覚診断の結果から、ユーザーの政治的スタンスを簡潔に説明するAIです。3～4文で分析してください。日本語で回答してください。',
        prompt: `ユーザーの生活感覚スコア（-1～1に正規化）: ${JSON.stringify({
          economy: (vector.economy).toFixed(2),
          government: (vector.government).toFixed(2),
          society: (vector.society).toFixed(2),
          national: (vector.national).toFixed(2),
          reform: (vector.reform).toFixed(2),
        })}
        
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

          console.log(`[v0] ${name} - distance: ${distance.toFixed(2)}, score: ${score}`);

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
