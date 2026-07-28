import { getProduits } from '@/lib/sheets/produits'
import { getSupplements } from '@/lib/sheets/supplements'
import { PanierContenu } from '@/components/PanierContenu'
import { Produit, Supplement } from '@/lib/sheets/types'

export default async function PanierPage() {
  let produits: Produit[]
  let supplements: Supplement[]
  try {
    ;[produits, supplements] = await Promise.all([getProduits(), getSupplements()])
  } catch (erreur) {
    console.error('Échec chargement panier:', erreur)
    return (
      <main className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-neutral-300">
          Panier temporairement indisponible. Réessaie dans quelques minutes ou appelle-nous directement au 07 66 50 83 83.
        </p>
      </main>
    )
  }
  return <PanierContenu produits={produits} supplements={supplements} />
}
