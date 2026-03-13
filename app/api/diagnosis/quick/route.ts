import { NextRequest, NextResponse } from 'next/server';
import { generateText } from 'ai';
import policiesData from '@/data/policies.json';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, sliderValues, freeText, answers, answers: lifeAnswers } = body;

    if (type === 'quick') {
      // Quick diagnosis: convert sliders to vector
      const vector = {
        economy: sliderValues.economy || 0,
        government: sliderValues.government || 0,
        society: sliderValues.society || 0,
        national: sliderValues.national || 0,
        reform: sliderValues.reform || 0,
      };

      // Generate reasoning with AI
      const reasoning = await generateText({
        model: 'openai/gpt-4o-mini',
        system: 'あなたはユーザーの政治的価値観を簡潔に分析するAIです。3～4文で、ユーザーが何を大切にしていて、どのような政治的スタンスを持っているかを説明してください。日本語で回答してください。',
        prompt: `ユーザーが入力した政治軸スライダー値: 
- 経済: ${sliderValues.economy}
- 政府規模: ${sliderValues.government}
- 社会価値: ${sliderValues.society}
- 国家観: ${sliderValues.national}
- 変化への態度: ${sliderValues.reform}

追加の自由記述: ${freeText || 'なし'}

このユーザーの政治的スタンスを分析してください。`,
      });

      // Calculate party matching
      const parties = (policiesData as any).parties || {};
      const partyRankings = Object.entries(parties)
        .map(([name, partyData]: [string, any]) => {
          const distance = Math.sqrt(
            Math.pow(vector.economy - (partyData.vector?.economy || 0), 2) +
            Math.pow(vector.government - (partyData.vector?.government || 0), 2) +
            Math.pow(vector.society - (partyData.vector?.society || 0), 2) +
            Math.pow(vector.national - (partyData.vector?.national || 0), 2) +
            Math.pow(vector.reform - (partyData.vector?.reform || 0), 2)
          );

          const match = Math.max(0, Math.min(100, (1 / (1 + distance)) * 100));

          return {
            party: name,
            score: match,
            explanation: partyData.matchExplanation || `${name}とは政策的に共通点があります。`,
            alignedPolicies: partyData.policies?.slice(0, 3) || [],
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
      const avgScore = (lifeAnswers || answers)?.reduce((a: number, b: number) => a + b, 0) / ((lifeAnswers || answers)?.length || 1) || 0;

      const vector = {
        economy: (lifeAnswers?.[0] || answers?.[0] || 0) + (sliderValues.economic || 0),
        government: avgScore,
        society: (sliderValues.social || 0),
        national: (lifeAnswers?.[3] || answers?.[3] || 0),
        reform: (sliderValues.change || 0),
      };

      // Generate reasoning
      const reasoning = await generateText({
        model: 'openai/gpt-4o-mini',
        system: '生活感覚診断の結果から、ユーザーの政治的スタンスを簡潔に説明するAIです。3～4文で分析してください。日本語で回答してください。',
        prompt: `ユーザーの生活感覚スコア: ${JSON.stringify(vector)}
        
このスコアから、ユーザーの政治的スタンスを分析してください。`,
      });

      // Calculate party matching (same as quick diagnosis)
      const parties = (policiesData as any).parties || {};
      const partyRankings = Object.entries(parties)
        .map(([name, partyData]: [string, any]) => {
          const distance = Math.sqrt(
            Math.pow(vector.economy - (partyData.vector?.economy || 0), 2) +
            Math.pow(vector.government - (partyData.vector?.government || 0), 2) +
            Math.pow(vector.society - (partyData.vector?.society || 0), 2) +
            Math.pow(vector.national - (partyData.vector?.national || 0), 2) +
            Math.pow(vector.reform - (partyData.vector?.reform || 0), 2)
          );

          const match = Math.max(0, Math.min(100, (1 / (1 + distance)) * 100));

          return {
            party: name,
            score: match,
            explanation: partyData.matchExplanation || `${name}とは政策的に共通点があります。`,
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
    }

    return NextResponse.json({ success: false, error: 'Invalid diagnosis type' });
  } catch (error) {
    console.error('[v0] Diagnosis API error:', error);
    return NextResponse.json({ success: false, error: 'Diagnosis failed' }, { status: 500 });
  }
}
