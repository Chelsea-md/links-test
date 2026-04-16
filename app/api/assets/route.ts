import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await supabaseAdmin.storage.from('icons').list('', {
    limit: 200,
    sortBy: { column: 'created_at', order: 'desc' },
  })

  if (error) return NextResponse.json({ error: 'Failed to list assets' }, { status: 500 })

  const assets = (data ?? []).map(file => ({
    name: file.name,
    url: supabaseAdmin.storage.from('icons').getPublicUrl(file.name).data.publicUrl,
    size: file.metadata?.size,
    created: file.created_at,
  }))

  return NextResponse.json(assets)
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json().catch(() => ({}))
  const { name } = body
  if (!name) return NextResponse.json({ error: 'name required' }, { status: 400 })

  const { error } = await supabaseAdmin.storage.from('icons').remove([name])
  if (error) return NextResponse.json({ error: 'Delete failed' }, { status: 500 })

  return NextResponse.json({ ok: true })
}
