// app/menu/page.tsx
import { getProduits } from '@/lib/sheets/produits'
import { getSupplements } from '@/lib/sheets/supplements'
import { ProductCard } from '@/components/ProductCard'
import { CategoryBanner } from '@/components/CategoryBanner'
import { Categorie, Produit, Supplement } from '@/lib/sheets/types'

const ORDRE_CATEGORIES: Categorie[] = [
  'durum', 'tacos', 'sandwich', 'pizza', 'assiette', 'barquette', 'side', 'menu_enfant', 'dessert', 'boisson',
]

const LABELS_CATEGORIES: Record<Categorie, string> = {
  durum: 'Dürüm',
  tacos: 'Tacos',
  sandwich: 'Sandwichs',
  pizza: 'Pizza',
  assiette: 'Assiettes',
  barquette: 'Barquettes',
  side: 'Sides',
  menu_enfant: 'Menu Enfant',
  dessert: 'Desserts',
  boisson: 'Boissons',
}

export default async function MenuPage() {
  let produits: Produit[]
  let supplements: Supplement[]
  try {
    ;[produits, supplements] = await Promise.all([getProduits(), getSupplements()])
  } catch (erreur) {
    console.error('Échec chargement menu:', erreur)
    return (
      <main className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-neutral-300">
          Menu temporairement indisponible. Réessaie dans quelques minutes ou appelle-nous directement au 07 66 50 83 83.
        </p>
      </main>
    )
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      {ORDRE_CATEGORIES.map(categorie => {
        const produitsCategorie = produits.filter(p => p.categorie === categorie)
        if (produitsCategorie.length === 0) return null
        return (
          <section key={categorie} className="mb-8">
            <CategoryBanner titre={LABELS_CATEGORIES[categorie]} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {produitsCategorie.map(produit => (
                <ProductCard key={produit.id} produit={produit} supplements={supplements} />
              ))}
            </div>
          </section>
        )
      })}
    </main>
  )
}
