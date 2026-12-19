import {Language} from '@/components/studio/language'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import {ServiceWorker} from '@/components/shell/service-worker'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Trading Academy Haïti — Aprann trading, san riske kòb ou', template: '%s · Trading Academy Haïti' },
  description:
    'Akademi trading edikatif an kreyòl ayisyen: edikasyon finansye, jesyon risk, simulateur ak lajan fiktif, jounal ak kesyonè. Okenn lajan reyèl, okenn siyal.',
  applicationName: 'Trading Academy Haïti',
  authors: [{ name: 'Braintechken' }],
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon-192.png', apple: '/icon-192.png' },
  appleWebApp: { capable: true, title: 'TA Haïti', statusBarStyle: 'black-translucent' },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0b1423' },
    { media: '(prefers-color-scheme: light)', color: '#f4f7fc' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ht" suppressHydrationWarning className={`${geist.variable} ${geistMono.variable} bg-background`}>
      <body className="min-h-dvh font-sans">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <Language>{children}</Language>
          <Toaster richColors position="top-center" /><ServiceWorker/>
        </ThemeProvider>
      </body>
    </html>
  )
}
