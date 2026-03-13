import { NextRequest, NextResponse } from 'next/server'
import { calculateIdeologyPosition } from '@/lib/politicalAnalysis'
import policiesData from '@/data/policies.json'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { parties } = body as { parties: string[] }

    if (!parties || !Array.isArray(parties) || parties.length === 0) {
      return NextResponse.json(
        { success: false, error: '政党名の配列が必要です' },
        { status: 400 }
      )
    }

    const axes = ['economy', 'government', 'society', 'national', 'reform'] as const

    // Validate requested parties exist
    const validParties = parties.filter(p => p in policiesData.parties)
    if (validParties.length === 0) {
      return NextResponse.json(
        { success: false, error: '有効な政党が見つかりませんでした' },
        { status: 404 }
      )
    }

    const partyData = policiesData.parties as Record<string, any>

    // Radar chart format: { axis: [value1, value2, ...] }
    const radarData: Record<string, number[]> = {}
    for (const axis of axes) {
      radarData[axis] = validParties.map(p => partyData[p]?.vector?.[axis] ?? 0)
    }

    // Per-party details including ideology position
    const partyDetails = validParties.map(name => {
      const data = partyData[name]
      const vector = data.vector || {
        economy: 0,
        government: 0,
        society: 0,
        national: 0,
        reform: 0,
      }
      return {
        name,
        shortName: data.shortName ?? name,
        color: data.color ?? '#6366f1',
        vector,
        ideologyPosition: calculateIdeologyPosition(vector),
      }
    })

    // Axis metadata for chart labels
    const axisMetadata = axes.map(axis => {
      const axisInfo = policiesData.axes?.[axis]
      return {
        axis,
        label: axisInfo?.label ?? axis,
        negative: axisInfo?.negative ?? '左派',
        positive: axisInfo?.positive ?? '右派',
      }
    })

    return NextResponse.json({
      success: true,
      parties: validParties,
      radarData,
      partyDetails,
      axisMetadata,
    })
  } catch (error) {
    console.error('[v0] Policies compare error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : '比較に失敗しました' },
      { status: 500 }
    )
  }
}

// GET returns all available parties and their data
export async function GET() {
  try {
    const partyData = policiesData.parties as Record<string, any>
    const axes = ['economy', 'welfare', 'environment', 'diplomacy', 'governance'] as const

    const parties = Object.entries(partyData).map(([name, data]) => {
      const vector = {
        economy: data.economy,
        welfare: data.welfare,
        environment: data.environment,
        diplomacy: data.diplomacy,
        governance: data.governance,
      }
      return {
        name,
        shortName: data.shortName ?? name,
        color: data.color ?? '#6366f1',
        vector,
        ideologyPosition: calculateIdeologyPosition(vector),
      }
    })

    const axisMetadata = axes.map(axis => ({
      axis,
      label: policiesData.axes[axis].label,
      negative: policiesData.axes[axis].negative,
      positive: policiesData.axes[axis].positive,
    }))

    return NextResponse.json({
      success: true,
      parties,
      axisMetadata,
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: '政党データの取得に失敗しました' },
      { status: 500 }
    )
  }
}
