import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { candidateName } = await request.json();

    if (!candidateName) {
      return NextResponse.json(
        { error: 'Candidate name is required' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // First, find the candidate by name
    const { data: candidates, error: candidateError } = await supabase
      .from('candidates')
      .select('id')
      .eq('name', candidateName);

    if (candidateError || !candidates || candidates.length === 0) {
      console.log('[v0] Candidate not found:', candidateName);
      return NextResponse.json({ records: [] }, { 
        headers: { 'Cache-Control': 'max-age=1800' } 
      });
    }

    const candidateId = candidates[0].id;

    // Get parliamentary records for this candidate
    const { data: records, error } = await supabase
      .from('parliamentary_records')
      .select('*')
      .eq('candidate_id', candidateId)
      .order('date', { ascending: false })
      .limit(20);

    if (error) {
      console.log('[v0] Parliamentary records API error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch parliamentary records' },
        { status: 500 }
      );
    }

    return NextResponse.json({ records: records || [] }, { 
      headers: { 'Cache-Control': 'max-age=1800' } 
    });
  } catch (error) {
    console.log('[v0] Parliamentary records API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch parliamentary records' },
      { status: 500 }
    );
  }
}
