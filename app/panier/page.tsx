import { getProduits } from '@/lib/sheets/produits'
import { getSupplements } from '@/lib/sheets/supplements'
import { PanierContenu } from '@/components/PanierContenu'

export default async function PanierPage() {
  const [produits, supplements] = await Promise.all([getProduits(), getSupplements()])
  return <PanierContenu produits={produits} supplements={supplements} />
}
