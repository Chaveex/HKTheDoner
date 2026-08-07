export default function ContactPage() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-16">
      <h1 className="text-2xl font-bold text-hk-orange mb-4">Contact</h1>
      <p>
        Téléphone :{' '}
        <a href="tel:0766508383" className="text-hk-orange hover:underline">
          07 66 50 83 83
        </a>
      </p>
      <p>
        Adresse :{' '}
        <a
          href="https://www.google.com/maps/search/?api=1&query=71+Rue+Lucien+Michel,+54560+Audun-le-Roman"
          target="_blank"
          rel="noopener noreferrer"
          className="text-hk-orange hover:underline"
        >
          71 Rue Lucien Michel, 54560 Audun-le-Roman
        </a>
      </p>
    </main>
  )
}
