import Link from 'next/link'

export default function AccueilPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-16 text-center">
      <h1 className="text-4xl font-extrabold text-hk-orange mb-4">HK Snack by Hakan</h1>
      <p className="text-neutral-300 mb-8">
        Kebab, tacos, sandwichs — configurez votre commande en ligne, récupérez sur place.
      </p>
      <Link href="/menu" className="inline-block px-6 py-3 bg-hk-orange rounded-lg font-bold text-black">
        Commander en ligne
      </Link>
    </main>
  )
}
