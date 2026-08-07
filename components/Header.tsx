'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import { useCart } from '@/lib/cart-context'

function IconePanier() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  )
}

function LienPanier({ nombreArticles, onClick }: { nombreArticles: number; onClick?: () => void }) {
  return (
    <Link
      href="/panier"
      onClick={onClick}
      className="relative flex items-center p-1 text-white"
      aria-label={`Panier${nombreArticles > 0 ? `, ${nombreArticles} article${nombreArticles > 1 ? 's' : ''}` : ''}`}
    >
      <IconePanier />
      {nombreArticles > 0 && (
        <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-hk-gold text-xs font-bold text-black">
          {nombreArticles}
        </span>
      )}
    </Link>
  )
}

export function Header() {
  const { articles } = useCart()
  const [menuOuvert, setMenuOuvert] = useState(false)
  const nombreArticles = articles.reduce((total, article) => total + article.quantite, 0)

  return (
    <header className="relative border-b border-hk-gold-dark">
      <div className="flex items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/logo.jpg" alt="" width={44} height={44} className="rounded-full shrink-0" priority />
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg text-gold-gradient tracking-wide">HK Snack</span>
            <span className="text-xs text-hk-gold">by Hakan</span>
          </span>
        </Link>

        <nav className="hidden sm:flex items-center gap-6 text-sm">
          <Link href="/menu">Menu</Link>
          <Link href="/contact">Contact</Link>
          <LienPanier nombreArticles={nombreArticles} />
        </nav>

        <div className="flex items-center gap-2 sm:hidden">
          <LienPanier nombreArticles={nombreArticles} />
          <button
            onClick={() => setMenuOuvert(prev => !prev)}
            aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOuvert}
            className="flex flex-col gap-1.5 p-2"
          >
            <span className={`block h-0.5 w-6 bg-white transition-transform ${menuOuvert ? 'translate-y-2 rotate-45' : ''}`} />
            <span className={`block h-0.5 w-6 bg-white transition-opacity ${menuOuvert ? 'opacity-0' : ''}`} />
            <span className={`block h-0.5 w-6 bg-white transition-transform ${menuOuvert ? '-translate-y-2 -rotate-45' : ''}`} />
          </button>
        </div>
      </div>

      {menuOuvert && (
        <nav className="flex flex-col bg-hk-noir border-t border-hk-gold-dark sm:hidden">
          <Link href="/menu" className="px-4 py-3 border-b border-hk-gold-dark" onClick={() => setMenuOuvert(false)}>
            Menu
          </Link>
          <Link href="/contact" className="px-4 py-3" onClick={() => setMenuOuvert(false)}>
            Contact
          </Link>
        </nav>
      )}
    </header>
  )
}
