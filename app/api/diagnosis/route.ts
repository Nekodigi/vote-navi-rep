import { analyzeStance } from '@/lib/ai-service';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { userInput } = await request.json();

    if (!userInput || typeof userInput !== 'string' || userInput.trim().length === 0) {
      return NextResponse.json(
        { error: 'Invalid input: userInput is required and must be non-empty' },
        { status: 400 }
      );
    }

    // Call Vertex AI to analyze stance
    const userScores = await analyzeStance(userInput);

    return NextResponse.json({
      success: true,
      userScores,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Diagnosis API error:', error);
    return NextResponse.json(
      { error: 'Failed to process diagnosis', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
