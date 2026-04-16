import { LocaleProvider } from '@/lib/locale-context'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <LocaleProvider>{children}</LocaleProvider>
}
