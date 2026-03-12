import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const district = searchParams.get('district')
    const party = searchParams.get('party')

    const supabase = await createClient()

    let query = supabase
      .from('candidates')
      .select(`
        *,
        party:parties(id, name, color),
        district:districts(id, name, code)
      `)

    if (district) {
      query = query.eq('election_district_id', district)
    }

    if (party) {
      query = query.eq('party_id', party)
    }

    const { data: candidates, error } = await query.order('created_at', { ascending: false })

    if (error) throw error

    return NextResponse.json({
      success: true,
      candidates,
      total: candidates?.length || 0,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[API] Candidates fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch candidates', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
