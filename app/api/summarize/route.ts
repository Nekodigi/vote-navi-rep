import { generateText } from 'ai'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    const { text, maxLength = 50 } = await request.json()

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: '入力テキストが必要です' }, { status: 400 })
    }

    const { text: summary } = await generateText({
      model: 'openai/gpt-4o-mini',
      system: `日本語のテキストを簡潔に${maxLength}字以内で要約してください。句点を含む。`,
      prompt: text,
    })

    return NextResponse.json({ success: true, summary })
  } catch (error) {
    return NextResponse.json(
      { error: '要約生成に失敗しました', details: error instanceof Error ? error.message : '不明なエラー' },
      { status: 500 }
    )
  }
}
