import { supabaseAdmin } from '@/lib/supabase'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import AdminDashboard from '@/components/admin/AdminDashboard'
import { DEFAULT_THEME, DEFAULT_SPACING } from '@/lib/fonts'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const userRole = (session?.user as Record<string, unknown>)?.role as string | undefined

  const [profileRes, socialsRes, sectionsRes, linksRes, themeRes] = await Promise.all([
    supabaseAdmin.from('profiles').select('*').single(),
    supabaseAdmin.from('socials').select('*').order('sort_order'),
    supabaseAdmin.from('sections').select('*').order('sort_order'),
    supabaseAdmin.from('links').select('*').order('sort_order'),
    supabaseAdmin.from('theme_settings').select('settings').eq('id', 1).single(),
  ])

  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0)
  const { count: monthClicks } = await supabaseAdmin
    .from('clicks')
    .select('*', { count: 'exact', head: true })
    .gte('clicked_at', monthStart.toISOString())

  const stored = themeRes.data?.settings ?? {}
  const themeSettings = {
    ...DEFAULT_THEME,
    ...stored,
    spacing: { ...DEFAULT_SPACING, ...(stored.spacing ?? {}) },
  }

  return (
    <AdminDashboard
      initialProfile={profileRes.data}
      initialSocials={socialsRes.data ?? []}
      initialSections={sectionsRes.data ?? []}
      initialLinks={linksRes.data ?? []}
      monthClicks={monthClicks ?? 0}
      initialTheme={themeSettings}
      userRole={userRole}
    />
  )
}
