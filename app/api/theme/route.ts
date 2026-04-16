import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import { limits, getIp } from '@/lib/rate-limit'
import { ThemeElementKey, SpacingSettings } from '@/types'
import { FONT_NAMES, DEFAULT_THEME, DEFAULT_SPACING } from '@/lib/fonts'

const ELEMENT_KEYS: ThemeElementKey[] = ['handle', 'bio', 'sectionTitle', 'linkTitle', 'linkSubtitle', 'socialBar']
const SPACING_KEYS: (keyof SpacingSettings)[] = ['headerBottom', 'socialBottom', 'sectionGap', 'linkHeight', 'contentPadding']

function mergeTheme(stored: Record<string, unknown> | null) {
  const base = { ...DEFAULT_THEME }
  if (!stored) return base
  for (const key of ELEMENT_KEYS) {
    if (stored[key]) base[key] = { ...base[key], ...(stored[key] as Record<string, unknown>) } as typeof base[typeof key]
  }
  if (stored.spacing) base.spacing = { ...DEFAULT_SPACING, ...(stored.spacing as Record<string, unknown>) }
  return base
}

export async function GET(req: NextRequest) {
  if (!limits.read(getIp(req)).ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  const { data } = await supabaseAdmin.from('theme_settings').select('settings').eq('id', 1).single()
  return NextResponse.json(mergeTheme(data?.settings))
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!limits.admin(getIp(req)).ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  const body = await req.json().catch(() => ({}))

  // Validate font elements
  const validated: Record<string, unknown> = {}
  for (const key of ELEMENT_KEYS) {
    if (body[key]) {
      const { fontFamily, fontSize } = body[key]
      if (!fontFamily || !FONT_NAMES.includes(fontFamily)) {
        return NextResponse.json({ error: `Invalid fontFamily for ${key}` }, { status: 400 })
      }
      const size = Number(fontSize)
      if (isNaN(size) || size < 8 || size > 72) {
        return NextResponse.json({ error: `fontSize must be 8-72 for ${key}` }, { status: 400 })
      }
      validated[key] = { fontFamily, fontSize: size }
    }
  }

  // Validate spacing
  if (body.spacing) {
    const sp: Record<string, number> = {}
    for (const key of SPACING_KEYS) {
      const val = Number(body.spacing[key])
      if (!isNaN(val) && val >= 0 && val <= 200) sp[key] = val
    }
    validated.spacing = { ...DEFAULT_SPACING, ...sp }
  }

  const merged = { ...DEFAULT_THEME, ...validated, spacing: { ...DEFAULT_SPACING, ...(validated.spacing as Record<string, number> || {}) } }

  const { data, error } = await supabaseAdmin
    .from('theme_settings')
    .upsert({ id: 1, settings: merged, updated_at: new Date().toISOString() })
    .select('settings')
    .single()

  if (error) return NextResponse.json({ error: 'DB error' }, { status: 500 })
  return NextResponse.json(mergeTheme(data?.settings))
}
