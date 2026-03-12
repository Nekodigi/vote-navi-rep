import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const candidateId = searchParams.get('candidate_id')

    const supabase = await createClient()

    let query = supabase
      .from('parliamentary_records')
      .select('*')
      .order('date', { ascending: false })

    if (candidateId) {
      query = query.eq('candidate_id', candidateId)
    }

    const { data: records, error } = await query.limit(50)

    if (error) throw error

    return NextResponse.json({ records })
  } catch (error) {
    console.error('[API] Parliamentary records fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch parliamentary records' },
      { status: 500 }
    )
  }
}
