import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'CONX Links | Connecting Culture, Capital, and Technology',
  description: 'CONX, your trust-based mainnet for culture & finance.',
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'https://stagelink-seven.vercel.app'),
  themeColor: '#080612',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
