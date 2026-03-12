import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const partyId = searchParams.get('party_id')

    const supabase = await createClient()

    let query = supabase
      .from('party_policy_stances')
      .select(`
        *,
        party:parties(id, name, color),
        policy:policies(id, title, category, description)
      `)
      .order('created_at', { ascending: false })

    if (category) {
      query = query.eq('policy.category', category)
    }

    if (partyId) {
      query = query.eq('party_id', partyId)
    }

    const { data: stances, error } = await query

    if (error) throw error

    return NextResponse.json({
      success: true,
      stances,
      total: stances?.length || 0,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[API] Policy stances fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch policy stances', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
