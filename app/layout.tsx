import type { Metadata } from 'next'
import { Rye } from 'next/font/google'
import './globals.css'
import { CartProvider } from '@/lib/cart-context'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'

const rye = Rye({ weight: '400', subsets: ['latin'], variable: '--font-rye' })

export const metadata: Metadata = {
  title: 'HK Snack — Kebab by Hakan',
  description: 'Commandez en ligne votre kebab, tacos, sandwich à Audun-le-Roman',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={rye.variable}>
      <body className="bg-hk-noir text-white">
        <CartProvider>
          <Header />
          {children}
          <Footer />
        </CartProvider>
      </body>
    </html>
  )
}
