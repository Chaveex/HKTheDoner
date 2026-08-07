export function Footer() {
  return (
    <footer className="px-4 py-6 border-t border-hk-gold-dark text-sm text-neutral-400 mt-12 text-center">
      <p className="font-display text-gold-gradient text-base mb-1">HK Snack — Kebab by Hakan</p>
      <p>
        <a href="tel:0766508383" className="hover:text-hk-gold">07 66 50 83 83</a>
      </p>
      <p>
        <a
          href="https://www.google.com/maps/search/?api=1&query=71+Rue+Lucien+Michel,+54560+Audun-le-Roman"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-hk-gold"
        >
          71 Rue Lucien Michel, 54560 Audun-le-Roman
        </a>
      </p>
      <div className="mt-3">
        <p className="text-white font-semibold">Horaires</p>
        <p>Lundi — Samedi : 11h30 – 14h30 / 18h00 – 22h00</p>
        <p>Dimanche et jours fériés : 18h00 – 22h00</p>
      </div>
    </footer>
  )
}
