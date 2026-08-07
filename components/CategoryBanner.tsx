import { FedoraIcon, CardFanIcon } from './icons/PokerIcons'

export function CategoryBanner({ titre }: { titre: string }) {
  return (
    <div className="flex items-center justify-center gap-3 mb-4">
      <FedoraIcon className="w-8 h-8 text-hk-gold shrink-0" />
      <h2 className="font-display text-2xl sm:text-3xl text-gold-gradient text-center tracking-wide">{titre}</h2>
      <CardFanIcon className="w-8 h-8 text-hk-gold shrink-0" />
    </div>
  )
}
