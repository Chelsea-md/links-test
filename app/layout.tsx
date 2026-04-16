import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'CONX',
  description: 'CONX, your trust-based mainnet for culture & finance.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
