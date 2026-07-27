// app/menu/page.tsx
import { getProduits } from '@/lib/sheets/produits'
import { getSupplements } from '@/lib/sheets/supplements'
import { ProductCard } from '@/components/ProductCard'
import { Categorie } from '@/lib/sheets/types'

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
  const [produits, supplements] = await Promise.all([getProduits(), getSupplements()])

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      {ORDRE_CATEGORIES.map(categorie => {
        const produitsCategorie = produits.filter(p => p.categorie === categorie)
        if (produitsCategorie.length === 0) return null
        return (
          <section key={categorie} className="mb-8">
            <h2 className="text-2xl font-bold text-hk-orange mb-4">{LABELS_CATEGORIES[categorie]}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
