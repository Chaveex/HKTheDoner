import Image from 'next/image'
import Link from 'next/link'

const SPECIALITES = [
  { src: '/kebab_classic.jpeg', label: 'Kebab' },
  { src: '/gallery-durum.jpg', label: 'Dürüm' },
  { src: '/tacos.jpg', label: 'Tacos' },
  { src: '/gallery-assiette.jpg', label: 'Assiette' },
]

export default function AccueilPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-16 text-center">
      <h1 className="font-display text-4xl text-gold-gradient mb-2 tracking-wide">HK Snack by Hakan</h1>
      <p className="text-neutral-300 mb-8">
        Kebab, tacos, sandwichs — configurez votre commande en ligne, récupérez sur place.
      </p>

      <Link href="/menu" className="inline-block">
        <Image src="/hero-menu.png" alt="Notre menu" width={280} height={260} priority className="mx-auto" />
      </Link>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12">
        {SPECIALITES.map(item => (
          <div key={item.src} className="rounded-lg overflow-hidden border border-hk-gold-dark">
            <div className="relative aspect-square">
              <Image src={item.src} alt={item.label} fill sizes="(min-width: 640px) 25vw, 50vw" className="object-cover" />
            </div>
            <p className="font-display bg-hk-noir text-gold-gradient text-sm py-2">{item.label}</p>
          </div>
        ))}
      </div>
    </main>
  )
}
