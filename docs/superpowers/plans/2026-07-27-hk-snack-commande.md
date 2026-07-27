# HK Snack — Site vitrine + commande en ligne Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js + Tailwind ordering site for HK Snack (kebab/snack, Audun-le-Roman) where clients order pre-configured dishes from the real menu, lightly adjust sauces/légumes/fromage/extras, and submit via a Google-Sheets-backed order that redirects to a pre-filled WhatsApp message to the owner.

**Architecture:** Next.js App Router on Vercel. Google Sheets (via a GCP service account) is the only backend — three sheets (`produits`, `supplements`, `commandes`) read/written exclusively through Server Actions, never from the client. Cart state lives client-side (React Context + localStorage). Order submission recomputes price server-side from Sheets data (never trusts the client total), appends a row to `commandes`, and returns a `wa.me` link.

**Tech Stack:** Next.js (App Router, TypeScript), Tailwind CSS, `googleapis` (Google Sheets API v4), Vitest (unit tests for pure logic only), `tsx` (seed script runner), Vercel hosting.

## Global Constraints

- Full spec: `docs/superpowers/specs/2026-07-27-hk-snack-commande-design.md` — every task below implements a section of it.
- No automated UI/e2e test suite (explicit spec decision — MVP, low volume). Automated tests are limited to pure logic (`pricing.ts`, `whatsapp.ts`, Sheets row parsers). Everything else is verified manually via `npm run dev`.
- All Sheets API calls happen only in Server Actions / server-side data functions — credentials must never reach client bundles.
- Cache Sheets reads (produits/supplements) for 60s via `unstable_cache` — never call the Sheets API on every page load.
- `prix_total` written to `commandes` is always recomputed server-side from Sheets prices — never trust a client-submitted total.
- WhatsApp number: `07 66 50 83 83` → international format for `wa.me` links: `33766508383`.
- Address (footer/contact, verbatim): `71 Rue Lucien Michel, 54560 Audun-le-Roman`.
- Anti no-show message (verbatim): "Toute commande non récupérée sous 20 minutes après l'heure indiquée pourra être annulée."
- Palette: fond noir (`#0a0a0a`), accent orange (`#F5821F`), texte blanc. Mobile-first.
- Product/pricing data must match the real menu in the spec's Annexe exactly — no invented dishes or prices.
- UI copy and variable/function names are in French, matching the spec's vocabulary (`produits`, `supplements`, `commandes`, `categorie`, etc.) — keep this consistent across all tasks.

---

### Task 1: Project scaffold + Tailwind theme

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`, `app/globals.css`, `app/layout.tsx` (minimal placeholder), `app/page.tsx` (minimal placeholder), `.gitignore`

**Interfaces:**
- Consumes: nothing (first task).
- Produces: working Next.js dev server; Tailwind classes `bg-hk-noir`, `text-hk-orange` available project-wide via `tailwind.config.ts` theme colors.

- [ ] **Step 1: Scaffold with create-next-app**

Run:
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --yes
```

- [ ] **Step 2: Add theme colors to `tailwind.config.ts`**

```ts
import type { Config } from 'tailwindcss'

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'hk-noir': '#0a0a0a',
        'hk-orange': '#F5821F',
      },
    },
  },
  plugins: [],
} satisfies Config
```

- [ ] **Step 3: Set base body styling in `app/globals.css`**

Ensure the Tailwind directives are present, then append:
```css
body {
  background-color: #0a0a0a;
  color: #ffffff;
}
```

- [ ] **Step 4: Verify dev server**

Run: `npm run dev`
Expected: server starts on `http://localhost:3000`, default page renders with black background (open in browser and confirm visually).

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json tsconfig.json next.config.ts tailwind.config.ts postcss.config.mjs app .gitignore
git commit -m "chore: scaffold Next.js project with Tailwind theme"
```

---

### Task 2: Static layout & pages (Header, Footer, Accueil, Contact)

**Files:**
- Create: `components/Header.tsx`, `components/Footer.tsx`
- Modify: `app/layout.tsx`, `app/page.tsx`
- Create: `app/contact/page.tsx`

**Interfaces:**
- Consumes: Tailwind theme colors from Task 1.
- Produces: `<Header />`, `<Footer />` components rendered in root layout; `/` and `/contact` routes.

- [ ] **Step 1: Header component**

```tsx
// components/Header.tsx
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
```

- [ ] **Step 2: Footer component**

```tsx
// components/Footer.tsx
export function Footer() {
  return (
    <footer className="px-4 py-6 border-t border-neutral-800 text-sm text-neutral-400 mt-12">
      <p>HK Snack — Kebab by Hakan</p>
      <p>07 66 50 83 83</p>
      <p>71 Rue Lucien Michel, 54560 Audun-le-Roman</p>
    </footer>
  )
}
```

- [ ] **Step 3: Wire into root layout**

```tsx
// app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'

export const metadata: Metadata = {
  title: 'HK Snack — Kebab by Hakan',
  description: 'Commandez en ligne votre kebab, tacos, sandwich à Audun-le-Roman',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="bg-hk-noir text-white">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  )
}
```

- [ ] **Step 4: Accueil page**

```tsx
// app/page.tsx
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
```

- [ ] **Step 5: Contact page**

```tsx
// app/contact/page.tsx
export default function ContactPage() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-16">
      <h1 className="text-2xl font-bold text-hk-orange mb-4">Contact</h1>
      <p>Téléphone : 07 66 50 83 83</p>
      <p>Adresse : 71 Rue Lucien Michel, 54560 Audun-le-Roman</p>
    </main>
  )
}
```

- [ ] **Step 6: Manual verification**

Run: `npm run dev`
Expected: `/` shows hero with "Commander en ligne" CTA; `/contact` shows phone + address; header/footer present on both, nav links work (menu/panier will 404 until later tasks — expected for now).

- [ ] **Step 7: Commit**

```bash
git add components/Header.tsx components/Footer.tsx app/layout.tsx app/page.tsx app/contact/page.tsx
git commit -m "feat: add header, footer, accueil and contact pages"
```

---

### Task 3: Sheets types & row parsers (Vitest setup)

**Files:**
- Create: `lib/sheets/types.ts`, `lib/sheets/parse.ts`, `lib/sheets/parse.test.ts`, `vitest.config.ts`
- Modify: `package.json` (add `test` script and Vitest dev dependency)

**Interfaces:**
- Consumes: nothing.
- Produces: `Produit`, `Supplement`, `SupplementCategorie`, `ArticlePanier`, `CommandeInput` types; `parseProduitRow(row: string[]): Produit`; `parseSupplementRow(row: string[]): Supplement`. All later tasks import these from `@/lib/sheets/types` and `@/lib/sheets/parse`.

- [ ] **Step 1: Install Vitest**

```bash
npm install -D vitest
```

- [ ] **Step 2: Vitest config**

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
  },
})
```

- [ ] **Step 3: Add test script to `package.json`**

```json
"scripts": {
  "test": "vitest run"
}
```

- [ ] **Step 4: Define shared types**

```ts
// lib/sheets/types.ts
export type Categorie =
  | 'durum' | 'tacos' | 'sandwich' | 'pizza' | 'assiette'
  | 'barquette' | 'side' | 'menu_enfant' | 'dessert' | 'boisson'

export type Produit = {
  id: string
  nomAffiche: string
  prix: number
  disponible: boolean
  categorie: Categorie
  ingredientsDefaut: string[]
}

export type SupplementCategorie = 'sauce' | 'legume' | 'fromage' | 'extra' | 'menu'

export type Supplement = {
  nom: string
  prix: number
  categorie: SupplementCategorie
  categorieAssociee: string[]
}

export type ArticlePanier = {
  produitId: string
  supplementsChoisis: string[]
  menuChoisi: string | null
  quantite: number
}

export type CommandeInput = {
  articles: ArticlePanier[]
  nomClient: string
  telephoneClient: string
  heureRetrait: string
}
```

- [ ] **Step 5: Write failing tests for the row parsers**

```ts
// lib/sheets/parse.test.ts
import { describe, expect, it } from 'vitest'
import { parseProduitRow, parseSupplementRow } from './parse'

describe('parseProduitRow', () => {
  it('parses a fully populated row', () => {
    const produit = parseProduitRow(['sandwich-kebab', 'Kebab', '6.00', 'oui', 'sandwich', 'salade,tomate,oignon'])
    expect(produit).toEqual({
      id: 'sandwich-kebab',
      nomAffiche: 'Kebab',
      prix: 6.0,
      disponible: true,
      categorie: 'sandwich',
      ingredientsDefaut: ['salade', 'tomate', 'oignon'],
    })
  })

  it('treats anything other than "oui" as unavailable', () => {
    const produit = parseProduitRow(['pizza-turc', 'Pizza Turc', '5.50', 'non', 'pizza', ''])
    expect(produit.disponible).toBe(false)
  })

  it('returns an empty ingredientsDefaut array when the column is blank', () => {
    const produit = parseProduitRow(['pizza-turc', 'Pizza Turc', '5.50', 'oui', 'pizza', ''])
    expect(produit.ingredientsDefaut).toEqual([])
  })
})

describe('parseSupplementRow', () => {
  it('parses a fully populated row', () => {
    const supplement = parseSupplementRow(['Menu (+frites+boisson)', '3.50', 'menu', 'durum'])
    expect(supplement).toEqual({
      nom: 'Menu (+frites+boisson)',
      prix: 3.5,
      categorie: 'menu',
      categorieAssociee: ['durum'],
    })
  })

  it('splits a multi-value categorieAssociee', () => {
    const supplement = parseSupplementRow(['Frites seules', '1.50', 'menu', 'durum,sandwich'])
    expect(supplement.categorieAssociee).toEqual(['durum', 'sandwich'])
  })

  it('returns an empty categorieAssociee for non-menu rows', () => {
    const supplement = parseSupplementRow(['Sauce Blanche', '0', 'sauce', ''])
    expect(supplement.categorieAssociee).toEqual([])
  })
})
```

- [ ] **Step 6: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL — `./parse` module not found.

- [ ] **Step 7: Implement the parsers**

```ts
// lib/sheets/parse.ts
import { Produit, Supplement } from './types'

export function parseProduitRow(row: string[]): Produit {
  const [id, nomAffiche, prix, disponible, categorie, ingredientsDefaut] = row
  return {
    id,
    nomAffiche,
    prix: Number(prix),
    disponible: disponible?.trim().toLowerCase() === 'oui',
    categorie: categorie as Produit['categorie'],
    ingredientsDefaut: ingredientsDefaut
      ? ingredientsDefaut.split(',').map(s => s.trim()).filter(Boolean)
      : [],
  }
}

export function parseSupplementRow(row: string[]): Supplement {
  const [nom, prix, categorie, categorieAssociee] = row
  return {
    nom,
    prix: Number(prix),
    categorie: categorie as Supplement['categorie'],
    categorieAssociee: categorieAssociee
      ? categorieAssociee.split(',').map(s => s.trim()).filter(Boolean)
      : [],
  }
}
```

- [ ] **Step 8: Run tests to verify they pass**

Run: `npm test`
Expected: PASS — 6 tests passing.

- [ ] **Step 9: Commit**

```bash
git add lib/sheets/types.ts lib/sheets/parse.ts lib/sheets/parse.test.ts vitest.config.ts package.json package-lock.json
git commit -m "feat: add Sheets types and row parsers with tests"
```

---

### Task 4: Pricing pure functions

**Files:**
- Create: `lib/pricing.ts`, `lib/pricing.test.ts`

**Interfaces:**
- Consumes: `Produit`, `Supplement`, `ArticlePanier` from `@/lib/sheets/types` (Task 3).
- Produces: `calculerPrixArticle(article: ArticlePanier, produits: Produit[], supplements: Supplement[]): number`; `calculerPrixTotal(articles: ArticlePanier[], produits: Produit[], supplements: Supplement[]): number`. Used by `ConfigurateurModal` (Task 10), `PanierContenu` (Task 12), and `createCommande` (Task 12).

- [ ] **Step 1: Write failing tests**

```ts
// lib/pricing.test.ts
import { describe, expect, it } from 'vitest'
import { calculerPrixArticle, calculerPrixTotal } from './pricing'
import { Produit, Supplement, ArticlePanier } from './sheets/types'

const produits: Produit[] = [
  { id: 'sandwich-kebab', nomAffiche: 'Kebab', prix: 6.0, disponible: true, categorie: 'sandwich', ingredientsDefaut: ['salade', 'tomate', 'oignon'] },
  { id: 'durum-kebab', nomAffiche: 'Kebab', prix: 6.5, disponible: true, categorie: 'durum', ingredientsDefaut: ['salade', 'tomate', 'oignon'] },
]

const supplements: Supplement[] = [
  { nom: 'salade', prix: 0, categorie: 'legume', categorieAssociee: [] },
  { nom: 'Bacon', prix: 1.0, categorie: 'extra', categorieAssociee: [] },
  { nom: 'Menu (+frites+boisson)', prix: 3.5, categorie: 'menu', categorieAssociee: ['durum'] },
  { nom: 'Menu (+frites+boisson)', prix: 3.0, categorie: 'menu', categorieAssociee: ['sandwich'] },
]

describe('calculerPrixArticle', () => {
  it('returns the base price with no extras', () => {
    const article: ArticlePanier = { produitId: 'sandwich-kebab', supplementsChoisis: [], menuChoisi: null, quantite: 1 }
    expect(calculerPrixArticle(article, produits, supplements)).toBe(6.0)
  })

  it('adds the price of chosen paid supplements', () => {
    const article: ArticlePanier = { produitId: 'sandwich-kebab', supplementsChoisis: ['Bacon'], menuChoisi: null, quantite: 1 }
    expect(calculerPrixArticle(article, produits, supplements)).toBe(7.0)
  })

  it('adds the menu add-on scoped to the correct categorie', () => {
    const article: ArticlePanier = { produitId: 'durum-kebab', supplementsChoisis: [], menuChoisi: 'Menu (+frites+boisson)', quantite: 1 }
    expect(calculerPrixArticle(article, produits, supplements)).toBe(10.0)
  })

  it('throws when the menu add-on does not apply to the categorie', () => {
    const article: ArticlePanier = { produitId: 'sandwich-kebab', supplementsChoisis: [], menuChoisi: 'Menu (+frites+boisson) inexistant', quantite: 1 }
    expect(() => calculerPrixArticle(article, produits, supplements)).toThrow()
  })

  it('multiplies by quantite', () => {
    const article: ArticlePanier = { produitId: 'sandwich-kebab', supplementsChoisis: [], menuChoisi: null, quantite: 3 }
    expect(calculerPrixArticle(article, produits, supplements)).toBe(18.0)
  })
})

describe('calculerPrixTotal', () => {
  it('sums the price of all articles', () => {
    const articles: ArticlePanier[] = [
      { produitId: 'sandwich-kebab', supplementsChoisis: [], menuChoisi: null, quantite: 1 },
      { produitId: 'durum-kebab', supplementsChoisis: ['Bacon'], menuChoisi: null, quantite: 2 },
    ]
    expect(calculerPrixTotal(articles, produits, supplements)).toBe(21.0)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL — `./pricing` module not found.

- [ ] **Step 3: Implement pricing**

```ts
// lib/pricing.ts
import { Produit, Supplement, ArticlePanier } from './sheets/types'

export function calculerPrixArticle(
  article: ArticlePanier,
  produits: Produit[],
  supplements: Supplement[]
): number {
  const produit = produits.find(p => p.id === article.produitId)
  if (!produit) throw new Error(`Produit inconnu: ${article.produitId}`)

  let prix = produit.prix

  for (const nomSupplement of article.supplementsChoisis) {
    const supplement = supplements.find(s => s.nom === nomSupplement && s.categorie !== 'menu')
    if (supplement) prix += supplement.prix
  }

  if (article.menuChoisi) {
    const menu = supplements.find(
      s =>
        s.nom === article.menuChoisi &&
        s.categorie === 'menu' &&
        s.categorieAssociee.includes(produit.categorie)
    )
    if (!menu) throw new Error(`Option menu invalide pour ce produit: ${article.menuChoisi}`)
    prix += menu.prix
  }

  return Math.round(prix * article.quantite * 100) / 100
}

export function calculerPrixTotal(
  articles: ArticlePanier[],
  produits: Produit[],
  supplements: Supplement[]
): number {
  const total = articles.reduce((somme, article) => somme + calculerPrixArticle(article, produits, supplements), 0)
  return Math.round(total * 100) / 100
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: PASS — all pricing tests passing.

- [ ] **Step 5: Commit**

```bash
git add lib/pricing.ts lib/pricing.test.ts
git commit -m "feat: add pricing calculation with menu add-on scoping"
```

---

### Task 5: WhatsApp message & link builder

**Files:**
- Create: `lib/whatsapp.ts`, `lib/whatsapp.test.ts`

**Interfaces:**
- Consumes: `CommandeInput`, `Produit`, `Supplement` from `@/lib/sheets/types`; `calculerPrixArticle`, `calculerPrixTotal` from `@/lib/pricing` (Task 4).
- Produces: `construireRecapCommande(commande: CommandeInput, produits: Produit[], supplements: Supplement[]): string`; `construireLienWhatsapp(message: string, numeroWhatsapp: string): string`. Used by `createCommande` (Task 12).

- [ ] **Step 1: Write failing tests**

```ts
// lib/whatsapp.test.ts
import { describe, expect, it } from 'vitest'
import { construireRecapCommande, construireLienWhatsapp } from './whatsapp'
import { Produit, Supplement, CommandeInput } from './sheets/types'

const produits: Produit[] = [
  { id: 'sandwich-kebab', nomAffiche: 'Kebab', prix: 6.0, disponible: true, categorie: 'sandwich', ingredientsDefaut: ['salade'] },
]
const supplements: Supplement[] = [
  { nom: 'Bacon', prix: 1.0, categorie: 'extra', categorieAssociee: [] },
]

describe('construireRecapCommande', () => {
  it('includes client info, articles and total', () => {
    const commande: CommandeInput = {
      articles: [{ produitId: 'sandwich-kebab', supplementsChoisis: ['Bacon'], menuChoisi: null, quantite: 2 }],
      nomClient: 'Sami',
      telephoneClient: '0611223344',
      heureRetrait: '12h30',
    }
    const message = construireRecapCommande(commande, produits, supplements)
    expect(message).toContain('Sami')
    expect(message).toContain('0611223344')
    expect(message).toContain('12h30')
    expect(message).toContain('2x Kebab (Bacon)')
    expect(message).toContain('Total: 14.00€')
  })
})

describe('construireLienWhatsapp', () => {
  it('URL-encodes the message and uses the given number', () => {
    const lien = construireLienWhatsapp('Ligne 1\nLigne 2', '33766508383')
    expect(lien).toBe('https://wa.me/33766508383?text=Ligne%201%0ALigne%202')
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL — `./whatsapp` module not found.

- [ ] **Step 3: Implement whatsapp builder**

```ts
// lib/whatsapp.ts
import { Produit, Supplement, CommandeInput } from './sheets/types'
import { calculerPrixArticle, calculerPrixTotal } from './pricing'

export function construireRecapCommande(
  commande: CommandeInput,
  produits: Produit[],
  supplements: Supplement[]
): string {
  const lignes = commande.articles.map(article => {
    const produit = produits.find(p => p.id === article.produitId)
    const nom = produit ? produit.nomAffiche : article.produitId
    const prix = calculerPrixArticle(article, produits, supplements)
    const extras = [...article.supplementsChoisis, ...(article.menuChoisi ? [article.menuChoisi] : [])]
    const detailExtras = extras.length > 0 ? ` (${extras.join(', ')})` : ''
    return `- ${article.quantite}x ${nom}${detailExtras} — ${prix.toFixed(2)}€`
  })

  const total = calculerPrixTotal(commande.articles, produits, supplements)

  return [
    'Nouvelle commande HK Snack',
    `Client: ${commande.nomClient}`,
    `Tel: ${commande.telephoneClient}`,
    `Retrait souhaité: ${commande.heureRetrait}`,
    '',
    ...lignes,
    '',
    `Total: ${total.toFixed(2)}€`,
  ].join('\n')
}

export function construireLienWhatsapp(message: string, numeroWhatsapp: string): string {
  return `https://wa.me/${numeroWhatsapp}?text=${encodeURIComponent(message)}`
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: PASS — all whatsapp tests passing.

- [ ] **Step 5: Commit**

```bash
git add lib/whatsapp.ts lib/whatsapp.test.ts
git commit -m "feat: add WhatsApp recap message and link builders"
```

---

### Task 6: Google Sheets API client + service account setup

**Files:**
- Create: `lib/sheets/client.ts`, `.env.example`
- Modify: `.gitignore` (ensure `.env` and `.env.local` are ignored)

**Interfaces:**
- Consumes: `GOOGLE_SHEETS_CLIENT_EMAIL`, `GOOGLE_SHEETS_PRIVATE_KEY`, `GOOGLE_SHEETS_SPREADSHEET_ID` env vars.
- Produces: `getSheetValues(range: string): Promise<string[][]>`; `appendSheetRow(range: string, row: (string | number)[]): Promise<void>`; `appendSheetRows(range: string, rows: (string | number)[][]): Promise<void>`. Used by Task 7 (reads) and Task 8/12 (writes).

- [ ] **Step 1: Install googleapis**

```bash
npm install googleapis
```

- [ ] **Step 2: Create the Google Sheet and service account (manual, one-time, do before writing code)**

1. Go to `console.cloud.google.com`, create (or reuse) a project.
2. Enable the "Google Sheets API" for that project (APIs & Services → Library → search "Google Sheets API" → Enable).
3. Create a service account (APIs & Services → Credentials → Create Credentials → Service Account). No roles needed at the project level.
4. Open the service account → Keys → Add Key → Create new key → JSON. Download it.
5. From the JSON, note `client_email` and `private_key`.
6. Create a new Google Sheet (sheets.google.com) named e.g. "HK Snack — Commandes". Create 3 tabs named exactly `produits`, `supplements`, `commandes`.
7. In `produits!A1:F1`, header row: `id`, `nom_affiche`, `prix`, `disponible`, `categorie`, `ingredients_defaut`.
8. In `supplements!A1:D1`, header row: `nom`, `prix`, `categorie`, `categorie_associee`.
9. In `commandes!A1:E1`, header row: `date_heure`, `detail_commande`, `prix_total`, `telephone_client`, `statut`.
10. Click "Share" on the sheet, share it with the service account's `client_email` as **Editor**.
11. Copy the spreadsheet ID from its URL (`https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`).

- [ ] **Step 3: Write `.env.example`**

```
GOOGLE_SHEETS_CLIENT_EMAIL=service-account@projet.iam.gserviceaccount.com
GOOGLE_SHEETS_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nAAAA...\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEETS_SPREADSHEET_ID=1AbCdEfGhIjKlMnOpQrStUvWxYz
WHATSAPP_NUMERO_COMMERCANT=33766508383
```

Then copy it locally (not committed): `cp .env.example .env.local` and fill in real values from Step 2.

- [ ] **Step 4: Implement the Sheets client**

```ts
// lib/sheets/client.ts
import { google } from 'googleapis'

function getAuthClient() {
  return new google.auth.JWT({
    email: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
    key: (process.env.GOOGLE_SHEETS_PRIVATE_KEY ?? '').replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
}

export async function getSheetValues(range: string): Promise<string[][]> {
  const sheets = google.sheets({ version: 'v4', auth: getAuthClient() })
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID,
    range,
  })
  return response.data.values ?? []
}

export async function appendSheetRows(range: string, rows: (string | number)[][]): Promise<void> {
  const sheets = google.sheets({ version: 'v4', auth: getAuthClient() })
  await sheets.spreadsheets.values.append({
    spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID,
    range,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: rows },
  })
}

export async function appendSheetRow(range: string, row: (string | number)[]): Promise<void> {
  return appendSheetRows(range, [row])
}
```

- [ ] **Step 5: Confirm `.gitignore` excludes local env files**

Ensure `.gitignore` contains `.env`, `.env.local` (create-next-app's default `.gitignore` already includes these — verify, don't duplicate).

- [ ] **Step 6: Manual verification**

Create a temporary throwaway file `lib/sheets/_manual-test.ts` (not committed) with:
```ts
import 'dotenv/config'
import { getSheetValues, appendSheetRow } from './client'

async function main() {
  console.log(await getSheetValues('produits!A1:F1'))
  await appendSheetRow('produits!A2', ['test-id', 'Test', '1.00', 'non', 'boisson', ''])
  console.log('Append OK — vérifie la ligne dans le sheet, puis supprime-la manuellement.')
}

main()
```
Run: `npm install -D dotenv tsx` then `npx tsx lib/sheets/_manual-test.ts`
Expected: logs the header row, appends a test row visible in the real Google Sheet. Delete the test row from the Sheet and delete `_manual-test.ts` afterward.

- [ ] **Step 7: Commit**

```bash
git add lib/sheets/client.ts .env.example .gitignore package.json package-lock.json
git commit -m "feat: add Google Sheets API client (service account auth)"
```

---

### Task 7: Data access functions (getProduits / getSupplements)

**Files:**
- Create: `lib/sheets/produits.ts`, `lib/sheets/supplements.ts`

**Interfaces:**
- Consumes: `getSheetValues` from `@/lib/sheets/client` (Task 6); `parseProduitRow`, `parseSupplementRow` from `@/lib/sheets/parse` (Task 3).
- Produces: `getProduits(): Promise<Produit[]>` (only `disponible === true` rows); `getSupplements(): Promise<Supplement[]>`. Used by Task 11 (`/menu`), Task 12 (`/panier` and `createCommande`).

- [ ] **Step 1: Implement `getProduits`**

```ts
// lib/sheets/produits.ts
import { unstable_cache } from 'next/cache'
import { getSheetValues } from './client'
import { parseProduitRow } from './parse'
import { Produit } from './types'

export const getProduits = unstable_cache(
  async (): Promise<Produit[]> => {
    const rows = await getSheetValues('produits!A2:F')
    return rows.map(parseProduitRow).filter(p => p.disponible)
  },
  ['produits'],
  { revalidate: 60 }
)
```

- [ ] **Step 2: Implement `getSupplements`**

```ts
// lib/sheets/supplements.ts
import { unstable_cache } from 'next/cache'
import { getSheetValues } from './client'
import { parseSupplementRow } from './parse'
import { Supplement } from './types'

export const getSupplements = unstable_cache(
  async (): Promise<Supplement[]> => {
    const rows = await getSheetValues('supplements!A2:D')
    return rows.map(parseSupplementRow)
  },
  ['supplements'],
  { revalidate: 60 }
)
```

- [ ] **Step 3: Manual verification**

Temporarily render the result in `app/page.tsx` (or a scratch route) with `console.log(await getProduits())` inside a Server Component, run `npm run dev`, check the terminal output shows parsed rows from the real Sheet (requires Task 6's Sheet to have at least the header row — add one real product row manually to the Sheet first, e.g. `durum-kebab,Kebab,6.50,oui,durum,"salade,tomate,oignon"`). Remove the temporary `console.log` afterward.

- [ ] **Step 4: Commit**

```bash
git add lib/sheets/produits.ts lib/sheets/supplements.ts
git commit -m "feat: add cached getProduits/getSupplements data access"
```

---

### Task 8: Seed script — real menu & supplements

**Files:**
- Create: `scripts/seed-sheets.ts`

**Interfaces:**
- Consumes: `appendSheetRows` from `@/lib/sheets/client` (Task 6).
- Produces: populated `produits` and `supplements` sheets matching the spec Annexe exactly (65 produits rows, 22 supplements rows).

- [ ] **Step 1: Install script runner**

```bash
npm install -D tsx dotenv
```
(Skip if already installed from Task 6's manual verification.)

- [ ] **Step 2: Write the seed script**

```ts
// scripts/seed-sheets.ts
import 'dotenv/config'
import { appendSheetRows } from '../lib/sheets/client'

const DEFAUT_SALADE = 'salade,tomate,oignon'

const produits: (string | number)[][] = [
  ['durum-kebab', 'Kebab', 6.5, 'oui', 'durum', DEFAUT_SALADE],

  ['tacos-simple-x1', 'Tacos Simple — Viande x1', 7.0, 'oui', 'tacos', DEFAUT_SALADE],
  ['tacos-simple-x2', 'Tacos Simple — Viande x2', 9.0, 'oui', 'tacos', DEFAUT_SALADE],
  ['tacos-simple-x3', 'Tacos Simple — Viande x3', 12.0, 'oui', 'tacos', DEFAUT_SALADE],
  ['tacos-double-x1', 'Tacos Double — Viande x1', 9.5, 'oui', 'tacos', DEFAUT_SALADE],
  ['tacos-double-x2', 'Tacos Double — Viande x2', 12.0, 'oui', 'tacos', DEFAUT_SALADE],
  ['tacos-double-x3', 'Tacos Double — Viande x3', 14.0, 'oui', 'tacos', DEFAUT_SALADE],

  ['sandwich-kebab', 'Kebab', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-double-kebab', 'Double Kebab', 10.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-saucisse-turc', 'Saucisse Turc', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-cheese', 'Cheese', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-kofte', 'Köfte', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-brochette', 'Brochette', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-vegetarien', 'Végétarien', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-falafel', 'Falafel', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-special-kofte-maison', 'Spécial Köfte Maison', 7.5, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-oeufs-gruyere', 'Œufs Gruyère', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],
  ['sandwich-hamburger', 'Hamburger', 6.0, 'oui', 'sandwich', DEFAUT_SALADE],

  ['pizza-turc', 'Pizza Turc', 5.5, 'oui', 'pizza', ''],
  ['pizza-kebab', 'Pizza Kebab', 6.5, 'oui', 'pizza', ''],

  ['assiette-kebab', 'Kebab', 11.0, 'oui', 'assiette', DEFAUT_SALADE],
  ['assiette-kofte', 'Köfte', 12.0, 'oui', 'assiette', DEFAUT_SALADE],
  ['assiette-saucisse-turc', 'Saucisse Turc', 11.0, 'oui', 'assiette', DEFAUT_SALADE],
  ['assiette-poulet-brochette', 'Poulet Brochette', 12.0, 'oui', 'assiette', DEFAUT_SALADE],
  ['assiette-mixte', 'Mixte', 14.0, 'oui', 'assiette', DEFAUT_SALADE],
  ['assiette-hamburger', 'Hamburger', 11.0, 'oui', 'assiette', DEFAUT_SALADE],
  ['assiette-cheeseburger', 'Cheeseburger', 12.0, 'oui', 'assiette', DEFAUT_SALADE],

  ['barquette-box', 'Box (Viande + Frite)', 7.5, 'oui', 'barquette', ''],
  ['barquette-viande-kebab-petite', 'Viande Kebab — Petite', 5.0, 'oui', 'barquette', ''],
  ['barquette-viande-kebab-grande', 'Viande Kebab — Grande', 7.0, 'oui', 'barquette', ''],
  ['barquette-viande-poulet-petite', 'Viande Poulet — Petite', 6.0, 'oui', 'barquette', ''],
  ['barquette-viande-poulet-grande', 'Viande Poulet — Grande', 8.0, 'oui', 'barquette', ''],
  ['barquette-frite-petite', 'Frite — Petite', 3.0, 'oui', 'barquette', ''],
  ['barquette-frite-grande', 'Frite — Grande', 4.0, 'oui', 'barquette', ''],
  ['barquette-bulgur-petite', 'Bulgur — Petite', 3.5, 'oui', 'barquette', ''],
  ['barquette-bulgur-grande', 'Bulgur — Grande', 4.5, 'oui', 'barquette', ''],

  ['side-tenders-x4', 'Tenders x4', 5.5, 'oui', 'side', ''],
  ['side-tenders-x6', 'Tenders x6', 7.5, 'oui', 'side', ''],
  ['side-tenders-x9', 'Tenders x9', 9.5, 'oui', 'side', ''],
  ['side-tenders-x12', 'Tenders x12', 13.5, 'oui', 'side', ''],
  ['side-nuggets-x6', 'Nuggets x6', 5.0, 'oui', 'side', ''],
  ['side-nuggets-x9', 'Nuggets x9', 7.0, 'oui', 'side', ''],
  ['side-nuggets-x12', 'Nuggets x12', 9.0, 'oui', 'side', ''],
  ['side-falafel-x6', 'Falafel x6', 5.5, 'oui', 'side', ''],
  ['side-falafel-x9', 'Falafel x9', 8.0, 'oui', 'side', ''],
  ['side-falafel-x12', 'Falafel x12', 9.5, 'oui', 'side', ''],
  ['side-mozza-stick-x6', 'Mozza Stick x6', 5.5, 'oui', 'side', ''],
  ['side-mozza-stick-x9', 'Mozza Stick x9', 7.0, 'oui', 'side', ''],
  ['side-mozza-stick-x12', 'Mozza Stick x12', 9.5, 'oui', 'side', ''],
  ['side-jalapenos-x6', 'Jalapeños x6', 5.5, 'oui', 'side', ''],
  ['side-jalapenos-x9', 'Jalapeños x9', 7.0, 'oui', 'side', ''],
  ['side-jalapenos-x12', 'Jalapeños x12', 9.5, 'oui', 'side', ''],
  ['side-onion-rings-x6', 'Onion Rings x6', 5.0, 'oui', 'side', ''],
  ['side-onion-rings-x9', 'Onion Rings x9', 7.0, 'oui', 'side', ''],
  ['side-onion-rings-x12', 'Onion Rings x12', 9.9, 'oui', 'side', ''],

  ['menu-enfant', 'Kebab ou Nuggets + Frites + Boisson + Surprise', 7.0, 'oui', 'menu_enfant', ''],

  ['dessert-tiramisu', 'Tiramisu', 3.0, 'oui', 'dessert', ''],
  ['dessert-baklava', 'Baklava (3 pièces)', 4.0, 'oui', 'dessert', ''],
  ['dessert-cheesecake', 'Cheese Cake', 4.0, 'oui', 'dessert', ''],

  ['boisson-33cl', 'Boisson 33 cl', 2.0, 'oui', 'boisson', ''],
  ['boisson-50cl', 'Boisson 50 cl', 3.0, 'oui', 'boisson', ''],
  ['boisson-150cl', 'Boisson 1,5 L', 4.0, 'oui', 'boisson', ''],
  ['boisson-eau', 'Eau', 2.0, 'oui', 'boisson', ''],
  ['boisson-cafe', 'Café', 2.0, 'oui', 'boisson', ''],
  ['boisson-redbull', 'Red Bull', 3.0, 'oui', 'boisson', ''],
]

const supplements: (string | number)[][] = [
  ['Sauce Blanche', 0, 'sauce', ''],
  ['Sauce Algérienne', 0, 'sauce', ''],
  ['Sauce Samouraï', 0, 'sauce', ''],
  ['Sauce Harissa', 0, 'sauce', ''],
  ['Sauce Barbecue', 0, 'sauce', ''],
  ['Sauce Ketchup', 0, 'sauce', ''],
  ['Sauce Mayonnaise', 0, 'sauce', ''],
  ['Sauce Fromagère', 0, 'sauce', ''],

  ['salade', 0, 'legume', ''],
  ['tomate', 0, 'legume', ''],
  ['oignon', 0, 'legume', ''],
  ['Oignons Crispy', 0.5, 'legume', ''],
  ['Cornichons', 0, 'legume', ''],
  ['Chou', 0, 'legume', ''],

  ['Fromage Râpé', 0, 'fromage', ''],
  ['Fromage Fondu', 0, 'fromage', ''],
  ['Cheddar Tranche', 0.5, 'fromage', ''],

  ['Bacon', 1.0, 'extra', ''],
  ['Œuf', 1.0, 'extra', ''],

  ['Menu (+frites+boisson)', 3.5, 'menu', 'durum'],
  ['Menu (+frites+boisson)', 3.0, 'menu', 'sandwich'],
  ['Frites seules', 1.5, 'menu', 'durum,sandwich'],
]

async function main() {
  await appendSheetRows('produits!A2', produits)
  await appendSheetRows('supplements!A2', supplements)
  console.log(`Seed terminé: ${produits.length} produits, ${supplements.length} suppléments.`)
}

main().catch(erreur => {
  console.error('Échec seed:', erreur)
  process.exit(1)
})
```

- [ ] **Step 3: Add npm script**

```json
"scripts": {
  "seed": "tsx scripts/seed-sheets.ts"
}
```

- [ ] **Step 4: Run the seed against the real Sheet**

Run: `npm run seed`
Expected: console logs "Seed terminé: 65 produits, 22 suppléments." Open the Google Sheet and confirm both tabs are populated starting row 2, matching the spec Annexe.

Note: extra/fromage prices (Bacon, Œuf, Cheddar Tranche, Oignons Crispy) are placeholders — the spec's ingredient list had no listed prices for these. Flag to the owner to adjust directly in Sheets if wrong.

- [ ] **Step 5: Commit**

```bash
git add scripts/seed-sheets.ts package.json package-lock.json
git commit -m "feat: add seed script for real HK Snack menu and supplements"
```

---

### Task 9: Cart context (CartProvider / useCart)

**Files:**
- Create: `lib/cart-context.tsx`
- Modify: `app/layout.tsx` (wrap children in `<CartProvider>`)

**Interfaces:**
- Consumes: `ArticlePanier` from `@/lib/sheets/types` (Task 3).
- Produces: `<CartProvider>` component; `useCart(): { articles: ArticlePanier[], ajouterArticle: (article: ArticlePanier) => void, retirerArticle: (index: number) => void, viderPanier: () => void }`. Used by `ConfigurateurModal` (Task 10) and `PanierContenu` (Task 12).

- [ ] **Step 1: Implement the context**

```tsx
// lib/cart-context.tsx
'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { ArticlePanier } from '@/lib/sheets/types'

type CartContextValue = {
  articles: ArticlePanier[]
  ajouterArticle: (article: ArticlePanier) => void
  retirerArticle: (index: number) => void
  viderPanier: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

const CLE_STOCKAGE = 'hksnack-panier'

export function CartProvider({ children }: { children: ReactNode }) {
  const [articles, setArticles] = useState<ArticlePanier[]>([])
  const [hydrate, setHydrate] = useState(false)

  useEffect(() => {
    const stocke = localStorage.getItem(CLE_STOCKAGE)
    if (stocke) setArticles(JSON.parse(stocke))
    setHydrate(true)
  }, [])

  useEffect(() => {
    if (hydrate) localStorage.setItem(CLE_STOCKAGE, JSON.stringify(articles))
  }, [articles, hydrate])

  function ajouterArticle(article: ArticlePanier) {
    setArticles(prev => [...prev, article])
  }

  function retirerArticle(index: number) {
    setArticles(prev => prev.filter((_, i) => i !== index))
  }

  function viderPanier() {
    setArticles([])
  }

  return (
    <CartContext.Provider value={{ articles, ajouterArticle, retirerArticle, viderPanier }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart doit être utilisé dans CartProvider')
  return ctx
}
```

The `hydrate` flag prevents the initial empty-array render from immediately overwriting `localStorage` before the stored value has been read.

- [ ] **Step 2: Wrap the app in `CartProvider`**

```tsx
// app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'
import { CartProvider } from '@/lib/cart-context'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'

export const metadata: Metadata = {
  title: 'HK Snack — Kebab by Hakan',
  description: 'Commandez en ligne votre kebab, tacos, sandwich à Audun-le-Roman',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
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
```

- [ ] **Step 3: Manual verification**

Temporarily add a button in `app/page.tsx` calling `useCart().ajouterArticle(...)` with a dummy article (requires converting the page to a client component temporarily, or add a small throwaway client test component). Click it, reload the page, confirm the article persists (localStorage). Revert the temporary test code afterward — `app/page.tsx` stays as written in Task 2.

- [ ] **Step 4: Commit**

```bash
git add lib/cart-context.tsx app/layout.tsx
git commit -m "feat: add cart context with localStorage persistence"
```

---

### Task 10: ProductCard + ConfigurateurModal

**Files:**
- Create: `components/ProductCard.tsx`, `components/ConfigurateurModal.tsx`

**Interfaces:**
- Consumes: `Produit`, `Supplement` from `@/lib/sheets/types`; `calculerPrixArticle` from `@/lib/pricing` (Task 4); `useCart` from `@/lib/cart-context` (Task 9).
- Produces: `<ProductCard produit={Produit} supplements={Supplement[]} />`. Used by `/menu` page (Task 11).

- [ ] **Step 1: Implement the configurator modal**

```tsx
// components/ConfigurateurModal.tsx
'use client'

import { useMemo, useState } from 'react'
import { Produit, Supplement, ArticlePanier } from '@/lib/sheets/types'
import { calculerPrixArticle } from '@/lib/pricing'
import { useCart } from '@/lib/cart-context'

type Props = {
  produit: Produit
  supplements: Supplement[]
  onFermer: () => void
}

export function ConfigurateurModal({ produit, supplements, onFermer }: Props) {
  const [choisis, setChoisis] = useState<string[]>(produit.ingredientsDefaut)
  const [menuChoisi, setMenuChoisi] = useState<string | null>(null)
  const { ajouterArticle } = useCart()

  const supplementsPersonnalisables = supplements.filter(s =>
    ['sauce', 'legume', 'fromage', 'extra'].includes(s.categorie)
  )
  const optionsMenu = supplements.filter(
    s => s.categorie === 'menu' && s.categorieAssociee.includes(produit.categorie)
  )

  const article: ArticlePanier = useMemo(
    () => ({ produitId: produit.id, supplementsChoisis: choisis, menuChoisi, quantite: 1 }),
    [produit.id, choisis, menuChoisi]
  )

  const prix = calculerPrixArticle(article, [produit], supplements)

  function basculer(nom: string) {
    setChoisis(prev => (prev.includes(nom) ? prev.filter(n => n !== nom) : [...prev, nom]))
  }

  function confirmer() {
    ajouterArticle(article)
    onFermer()
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
      <div className="bg-neutral-900 text-white p-6 rounded-lg max-w-md w-full max-h-[85vh] overflow-y-auto">
        <h2 className="text-xl font-bold text-hk-orange">{produit.nomAffiche}</h2>
        {supplementsPersonnalisables.map(s => (
          <label key={s.nom} className="flex items-center gap-2 py-1">
            <input type="checkbox" checked={choisis.includes(s.nom)} onChange={() => basculer(s.nom)} />
            {s.nom} {s.prix > 0 ? `(+${s.prix.toFixed(2)}€)` : ''}
          </label>
        ))}
        {optionsMenu.map(m => (
          <label key={m.nom} className="flex items-center gap-2 py-1">
            <input
              type="checkbox"
              checked={menuChoisi === m.nom}
              onChange={() => setMenuChoisi(menuChoisi === m.nom ? null : m.nom)}
            />
            {m.nom} (+{m.prix.toFixed(2)}€)
          </label>
        ))}
        <p className="mt-4 text-lg font-bold text-hk-orange">Total: {prix.toFixed(2)}€</p>
        <div className="flex gap-2 mt-4">
          <button onClick={onFermer} className="px-4 py-2 border border-white rounded flex-1">
            Annuler
          </button>
          <button onClick={confirmer} className="px-4 py-2 bg-hk-orange rounded font-bold text-black flex-1">
            Ajouter au panier
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Implement the product card**

```tsx
// components/ProductCard.tsx
'use client'

import { useState } from 'react'
import { Produit, Supplement } from '@/lib/sheets/types'
import { ConfigurateurModal } from './ConfigurateurModal'

export function ProductCard({ produit, supplements }: { produit: Produit; supplements: Supplement[] }) {
  const [ouvert, setOuvert] = useState(false)

  return (
    <div className="border border-neutral-800 rounded-lg p-4 bg-neutral-900">
      <h3 className="font-bold text-white">{produit.nomAffiche}</h3>
      <p className="text-hk-orange font-bold">{produit.prix.toFixed(2)}€</p>
      <button onClick={() => setOuvert(true)} className="mt-2 px-3 py-1 bg-hk-orange rounded text-sm font-bold text-black">
        Ajouter
      </button>
      {ouvert && <ConfigurateurModal produit={produit} supplements={supplements} onFermer={() => setOuvert(false)} />}
    </div>
  )
}
```

- [ ] **Step 3: Manual verification**

Deferred to Task 11 (needs the `/menu` page to render `ProductCard` with real data).

- [ ] **Step 4: Commit**

```bash
git add components/ProductCard.tsx components/ConfigurateurModal.tsx
git commit -m "feat: add product card and configurator modal"
```

---

### Task 11: `/menu` page

**Files:**
- Create: `app/menu/page.tsx`

**Interfaces:**
- Consumes: `getProduits`, `getSupplements` from `@/lib/sheets/produits` and `@/lib/sheets/supplements` (Task 7); `ProductCard` from `@/components/ProductCard` (Task 10); `Categorie` from `@/lib/sheets/types`.
- Produces: `/menu` route rendering all available products grouped by category.

- [ ] **Step 1: Implement the menu page**

```tsx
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
```

- [ ] **Step 2: Manual verification**

Run: `npm run dev`, visit `/menu`. Requires the real Sheet to be seeded (Task 8). Expected: sections in the order above, only sections with available products shown; opening a product's configurator shows salade/tomate/oignon pre-checked for durum/tacos/sandwich/assiette items, unchecked for others; price updates live when toggling checkboxes; "+Menu"/"+Frites" only appear on `durum`/`sandwich` items; "Ajouter au panier" closes the modal.

- [ ] **Step 3: Commit**

```bash
git add app/menu/page.tsx
git commit -m "feat: add /menu page grouped by category"
```

---

### Task 12: createCommande Server Action + Panier/Checkout page

**Files:**
- Create: `app/actions/commande.ts`, `components/PanierContenu.tsx`, `app/panier/page.tsx`

**Interfaces:**
- Consumes: `getProduits`, `getSupplements` (Task 7); `appendSheetRow` from `@/lib/sheets/client` (Task 6); `calculerPrixArticle`, `calculerPrixTotal` from `@/lib/pricing` (Task 4); `construireRecapCommande`, `construireLienWhatsapp` from `@/lib/whatsapp` (Task 5); `useCart` from `@/lib/cart-context` (Task 9); `CommandeInput` from `@/lib/sheets/types`.
- Produces: `createCommande(commande: CommandeInput): Promise<{ succes: true; lienWhatsapp: string } | { succes: false; erreur: string }>`; `/panier` route.

- [ ] **Step 1: Implement the Server Action**

```ts
// app/actions/commande.ts
'use server'

import { appendSheetRow } from '@/lib/sheets/client'
import { getProduits } from '@/lib/sheets/produits'
import { getSupplements } from '@/lib/sheets/supplements'
import { calculerPrixTotal } from '@/lib/pricing'
import { construireRecapCommande, construireLienWhatsapp } from '@/lib/whatsapp'
import { CommandeInput } from '@/lib/sheets/types'

export type ResultatCommande =
  | { succes: true; lienWhatsapp: string }
  | { succes: false; erreur: string }

export async function createCommande(commande: CommandeInput): Promise<ResultatCommande> {
  const numeroWhatsapp = process.env.WHATSAPP_NUMERO_COMMERCANT
  if (!numeroWhatsapp) {
    console.error('WHATSAPP_NUMERO_COMMERCANT manquant')
    return { succes: false, erreur: 'Configuration du site incomplète, appelle-nous au 07 66 50 83 83' }
  }

  try {
    const [produits, supplements] = await Promise.all([getProduits(), getSupplements()])
    const total = calculerPrixTotal(commande.articles, produits, supplements)
    const message = construireRecapCommande(commande, produits, supplements)

    await appendSheetRow('commandes!A:E', [
      new Date().toISOString(),
      message,
      total,
      commande.telephoneClient,
      'en attente',
    ])

    return { succes: true, lienWhatsapp: construireLienWhatsapp(message, numeroWhatsapp) }
  } catch (erreur) {
    console.error('Échec createCommande:', erreur)
    return {
      succes: false,
      erreur: 'Commande non enregistrée, réessaie ou appelle-nous directement au 07 66 50 83 83',
    }
  }
}
```

- [ ] **Step 2: Implement the cart contents / checkout UI**

```tsx
// components/PanierContenu.tsx
'use client'

import { useState } from 'react'
import { useCart } from '@/lib/cart-context'
import { createCommande } from '@/app/actions/commande'
import { calculerPrixArticle, calculerPrixTotal } from '@/lib/pricing'
import { Produit, Supplement } from '@/lib/sheets/types'

export function PanierContenu({ produits, supplements }: { produits: Produit[]; supplements: Supplement[] }) {
  const { articles, retirerArticle, viderPanier } = useCart()
  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [heureRetrait, setHeureRetrait] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoiEnCours, setEnvoiEnCours] = useState(false)

  const total = calculerPrixTotal(articles, produits, supplements)

  async function valider() {
    if (!telephone.trim()) {
      setErreur('Numéro de téléphone obligatoire')
      return
    }
    setEnvoiEnCours(true)
    setErreur(null)
    const resultat = await createCommande({ articles, nomClient: nom, telephoneClient: telephone, heureRetrait })
    setEnvoiEnCours(false)
    if (!resultat.succes) {
      setErreur(resultat.erreur)
      return
    }
    viderPanier()
    window.location.href = resultat.lienWhatsapp
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-8 text-white">
      <h1 className="text-2xl font-bold text-hk-orange mb-4">Mon panier</h1>
      {articles.length === 0 && <p className="text-neutral-400">Panier vide.</p>}
      {articles.map((article, i) => {
        const produit = produits.find(p => p.id === article.produitId)
        const prixArticle = calculerPrixArticle(article, produits, supplements)
        return (
          <div key={i} className="flex justify-between border-b border-neutral-800 py-2">
            <span>
              {article.quantite}x {produit?.nomAffiche ?? article.produitId} — {prixArticle.toFixed(2)}€
            </span>
            <button onClick={() => retirerArticle(i)} className="text-hk-orange">
              Retirer
            </button>
          </div>
        )
      })}
      <p className="mt-4 text-lg font-bold text-hk-orange">Total: {total.toFixed(2)}€</p>
      <div className="mt-6 space-y-2">
        <input
          placeholder="Nom"
          value={nom}
          onChange={e => setNom(e.target.value)}
          className="w-full p-2 rounded bg-neutral-900 border border-neutral-700"
        />
        <input
          placeholder="Téléphone *"
          value={telephone}
          onChange={e => setTelephone(e.target.value)}
          className="w-full p-2 rounded bg-neutral-900 border border-neutral-700"
        />
        <input
          placeholder="Heure de retrait souhaitée"
          value={heureRetrait}
          onChange={e => setHeureRetrait(e.target.value)}
          className="w-full p-2 rounded bg-neutral-900 border border-neutral-700"
        />
        <p className="text-sm text-neutral-400">
          Toute commande non récupérée sous 20 minutes après l'heure indiquée pourra être annulée.
        </p>
        {erreur && <p className="text-red-500">{erreur}</p>}
        <button
          onClick={valider}
          disabled={envoiEnCours || articles.length === 0}
          className="w-full py-3 bg-hk-orange rounded font-bold text-black disabled:opacity-50"
        >
          {envoiEnCours ? 'Envoi...' : 'Valider ma commande'}
        </button>
      </div>
    </main>
  )
}
```

- [ ] **Step 3: Implement the panier page (Server Component wrapper)**

```tsx
// app/panier/page.tsx
import { getProduits } from '@/lib/sheets/produits'
import { getSupplements } from '@/lib/sheets/supplements'
import { PanierContenu } from '@/components/PanierContenu'

export default async function PanierPage() {
  const [produits, supplements] = await Promise.all([getProduits(), getSupplements()])
  return <PanierContenu produits={produits} supplements={supplements} />
}
```

- [ ] **Step 4: Manual end-to-end verification**

Run: `npm run dev`. Full flow: go to `/menu`, add 2 different articles (one with extras, one with a "+Menu" add-on) → go to `/panier` → confirm line items and total match manual calculation → fill in nom/téléphone/heure → click "Valider ma commande". Expected: redirected to `web.whatsapp.com` or `wa.me` with the pre-filled recap message; a new row appears in the `commandes` sheet with `statut = en attente` and a `prix_total` matching what was displayed. Then test the error path: temporarily set an invalid `GOOGLE_SHEETS_SPREADSHEET_ID` in `.env.local`, restart dev server, repeat checkout — expected: red error message shown, no redirect, no crash. Restore the correct value afterward.

- [ ] **Step 5: Commit**

```bash
git add app/actions/commande.ts components/PanierContenu.tsx app/panier/page.tsx
git commit -m "feat: add createCommande action and panier/checkout page"
```

---

### Task 13: Commerçant README + deploy instructions

**Files:**
- Create: `README.md` (commerçant-facing, non-technical), `DEPLOY.md` (developer-facing deploy steps)

**Interfaces:**
- Consumes: nothing (documentation only).
- Produces: `README.md`, `DEPLOY.md` at project root.

- [ ] **Step 1: Write the commerçant README**

```markdown
# Guide HK Snack — gérer ton menu

Ton menu et tes prix sont dans un Google Sheet (comme un fichier Excel), pas besoin de toucher au code.

## Changer un prix

1. Ouvre le Google Sheet (lien donné par le développeur).
2. Va dans l'onglet "produits".
3. Trouve la ligne du plat, change la colonne "prix".
4. Le site se met à jour tout seul dans la minute qui suit (pas besoin de rien redémarrer).

## Retirer un plat de la vente (rupture de stock)

1. Onglet "produits", trouve la ligne du plat.
2. Colonne "disponible" : mets "non" au lieu de "oui".
3. Le plat disparaît du site en moins d'une minute. Remets "oui" quand il revient en stock.

## Ajouter une sauce ou un supplément

1. Onglet "supplements".
2. Ajoute une nouvelle ligne : nom (ex: "Sauce Poivre"), prix (0 si gratuit), categorie (sauce / legume / fromage / extra).
3. Elle apparaît automatiquement dans le configurateur de tous les plats concernés.

## Attention en éditant

- Ne renomme pas "salade", "tomate", "oignon" dans l'onglet "supplements" sans le signaler au développeur — ce sont les ingrédients pré-cochés par défaut sur les kebabs/tacos/sandwichs/assiettes, et ils doivent avoir exactement le même nom dans la colonne "ingredients_defaut" de l'onglet "produits".
- Ne supprime pas la ligne d'en-tête (ligne 1) de chaque onglet.

## Suivre les commandes

Onglet "commandes" : chaque commande validée par un client y ajoute une ligne (date, détail, prix, téléphone, statut). Tu peux marquer une commande "récupérée" ou "annulée" en changeant la colonne "statut" — c'est juste pour ton suivi, ça n'affecte pas le site.

## Numéro WhatsApp de réception des commandes

Configuré par le développeur (variable `WHATSAPP_NUMERO_COMMERCANT`). Préviens-le si ce numéro doit changer.
```

- [ ] **Step 2: Write the deploy instructions**

```markdown
# Déploiement HK Snack

## Prérequis

- Compte Vercel (gratuit) : vercel.com
- Google Sheet + service account déjà configurés (voir Task 6 du plan d'implémentation, ou demande au développeur).
- Domaine `hksnack.fr` (à acheter/configurer séparément si pas déjà fait).

## Déployer sur Vercel

1. Pousse ce projet sur un repo GitHub.
2. Sur vercel.com, "Add New Project" → importe le repo.
3. Dans les paramètres du projet Vercel → "Environment Variables", ajoute les 4 variables de `.env.example` avec les vraies valeurs :
   - `GOOGLE_SHEETS_CLIENT_EMAIL`
   - `GOOGLE_SHEETS_PRIVATE_KEY` (garde les `\n` littéraux, Vercel les gère correctement dans le champ texte)
   - `GOOGLE_SHEETS_SPREADSHEET_ID`
   - `WHATSAPP_NUMERO_COMMERCANT`
4. Déploie. Vercel donne une URL `*.vercel.app` — vérifie que `/`, `/menu`, `/panier`, `/contact` fonctionnent dessus.

## Connecter le domaine hksnack.fr

1. Vercel → Project → Settings → Domains → ajoute `hksnack.fr`.
2. Vercel indique les enregistrements DNS à créer (A/CNAME) chez le registrar du domaine.
3. Ajoute-les côté registrar, attends la propagation (jusqu'à 24-48h), Vercel confirme automatiquement une fois actif.

## Après déploiement

- Lance `npm run seed` une seule fois (en local, avec les vraies variables d'env dans `.env.local`) pour peupler le Google Sheet avec le menu réel — ne pas relancer ensuite, ça dupliquerait les lignes.
- Toute modification de prix/dispo se fait ensuite directement dans le Google Sheet (voir `README.md`), aucun redéploiement nécessaire.
```

- [ ] **Step 3: Manual verification**

Read both files end-to-end, confirm every step matches what was actually implemented in Tasks 1–12 (variable names, script names, sheet tab names).

- [ ] **Step 4: Commit**

```bash
git add README.md DEPLOY.md
git commit -m "docs: add commerçant guide and deploy instructions"
```

---

## Self-Review Notes

- **Spec coverage:** Architecture (Task 6/7), modèle de données produits/supplements/commandes (Tasks 3, 7, 8), composants & pages (Tasks 2, 10, 11, 12), flow commande (Task 12), gestion des erreurs (Task 12 Step 1/4), anti no-show (Task 12 Step 2), tests/validation manuelle (documented per task, no heavy suite), livrables 1–6 (Tasks 1–13 collectively; livrable 6 in Task 13's `DEPLOY.md`).
- **Placeholder scan:** no TBD/TODO; the one flagged approximation (extra/fromage supplement prices) is called out explicitly in Task 8 Step 4 as a known placeholder the owner must confirm, not a plan gap.
- **Type consistency:** `Categorie`, `Produit`, `Supplement`, `ArticlePanier`, `CommandeInput` defined once in Task 3 and referenced identically (names and shapes) in every later task; `calculerPrixArticle`/`calculerPrixTotal` signatures from Task 4 match their usage in Tasks 5, 10, 12; `getProduits`/`getSupplements` from Task 7 match their usage in Tasks 11, 12; `construireRecapCommande`/`construireLienWhatsapp` from Task 5 match usage in Task 12.
