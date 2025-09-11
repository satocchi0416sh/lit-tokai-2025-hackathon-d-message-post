'use client'

import '../globals.css'
import { useDarkMode } from '@/hooks/useDarkMode'
import ThemeToggleButton from '@/components/ui/ThemeToggleButton'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  useDarkMode()

  return (
    <html lang="ja">
      <body>
        {children}
        <ThemeToggleButton />
      </body>
    </html>
  )
}