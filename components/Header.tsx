import Link from 'next/link'

export function Header() {
  return (
    <header className="flex items-center justify-between px-4 py-4 border-b border-neutral-800">
      <Link href="/" className="flex items-baseline gap-2">
        <span className="text-2xl font-extrabold text-white">HK</span>
        <span className="text-white">Snack</span>
        <span className="text-xs text-hk-orange">by Hakan</span>
      </Link>
      <nav className="flex gap-4 text-sm">
        <Link href="/menu">Menu</Link>
        <Link href="/panier">Panier</Link>
        <Link href="/contact">Contact</Link>
      </nav>
    </header>
  )
}
