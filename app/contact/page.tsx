export default function ContactPage() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-16">
      <h1 className="font-display text-2xl text-gold-gradient mb-4">Contact</h1>
      <p>
        Téléphone :{' '}
        <a href="tel:0766508383" className="text-hk-gold hover:underline">
          07 66 50 83 83
        </a>
      </p>
      <p>
        Adresse :{' '}
        <a
          href="https://www.google.com/maps/search/?api=1&query=71+Rue+Lucien+Michel,+54560+Audun-le-Roman"
          target="_blank"
          rel="noopener noreferrer"
          className="text-hk-gold hover:underline"
        >
          71 Rue Lucien Michel, 54560 Audun-le-Roman
        </a>
      </p>
      <div className="mt-6 rounded-lg overflow-hidden border border-neutral-800 aspect-video">
        <iframe
          title="Localisation HK Snack"
          src="https://www.google.com/maps?q=71+Rue+Lucien+Michel,+54560+Audun-le-Roman&output=embed"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </main>
  )
}
