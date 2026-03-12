import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')

    const supabase = await createClient()

    let query = supabase
      .from('policies')
      .select('*')
      .order('created_at', { ascending: false })

    if (category) {
      query = query.eq('category', category)
    }

    const { data: policies, error } = await query

    if (error) throw error

    return NextResponse.json({
      success: true,
      policies,
      total: policies?.length || 0,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[API] Policies fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch policies', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
