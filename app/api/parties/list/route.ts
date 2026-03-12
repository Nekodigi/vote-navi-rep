import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get parties from Supabase
    const { data: parties, error } = await supabase
      .from('parties')
      .select('*')
      .order('name');

    if (error) {
      console.log('[v0] Parties API error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch parties' },
        { status: 500 }
      );
    }

    return NextResponse.json({ parties }, { 
      headers: { 'Cache-Control': 'max-age=3600' } 
    });
  } catch (error) {
    console.log('[v0] Parties API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch parties' },
      { status: 500 }
    );
  }
}
