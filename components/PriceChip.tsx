export function PriceChip({ prix }: { prix: number }) {
  return (
    <span className="poker-chip w-16 h-16 shrink-0">
      <span className="poker-chip-inner flex-col leading-none">
        <span className="text-hk-gold-light font-bold text-sm">{prix.toFixed(2)}</span>
        <span className="text-hk-gold text-[10px]">€</span>
      </span>
    </span>
  )
}
