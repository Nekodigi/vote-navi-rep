import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const candidateId = searchParams.get('candidate_id')
    const limit = parseInt(searchParams.get('limit') || '50')

    const supabase = await createClient()

    let query = supabase
      .from('parliamentary_records')
      .select(`
        *,
        candidate:candidates(id, name, party_id)
      `)
      .order('date', { ascending: false })
      .limit(limit)

    if (candidateId) {
      query = query.eq('candidate_id', candidateId)
    }

    const { data: records, error } = await query

    if (error) throw error

    return NextResponse.json({
      success: true,
      records,
      total: records?.length || 0,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[API] Parliamentary records fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch parliamentary records', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
