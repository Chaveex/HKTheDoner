import type { Metadata } from 'next'
import { Alfa_Slab_One } from 'next/font/google'
import './globals.css'
import { CartProvider } from '@/lib/cart-context'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'

const displayFont = Alfa_Slab_One({ weight: '400', subsets: ['latin'], variable: '--font-display' })

export const metadata: Metadata = {
  title: 'HK Snack — Kebab by Hakan',
  description: 'Commandez en ligne votre kebab, tacos, sandwich à Audun-le-Roman',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={displayFont.variable}>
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
