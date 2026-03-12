import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const districtCode = searchParams.get('district');

    const supabase = await createClient();

    // Build query with joins
    let query = supabase
      .from('candidates')
      .select(`
        id,
        name,
        bio,
        terms_served,
        website,
        parties(name, color),
        districts(code, name, prefecture)
      `);

    // Filter by district if provided
    if (districtCode) {
      query = query.eq('districts.code', districtCode);
    }

    const { data: candidates, error } = await query.order('name');

    if (error) {
      console.log('[v0] Candidates API error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch candidates' },
        { status: 500 }
      );
    }

    return NextResponse.json({ candidates }, { 
      headers: { 'Cache-Control': 'max-age=3600' } 
    });
  } catch (error) {
    console.log('[v0] Candidates API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch candidates' },
      { status: 500 }
    );
  }
}
