type PriceDisplayProps = {
  copper: number;
};

const COPPER_PER_SILVER = 100;
const COPPER_PER_GOLD = 10000;

export const PriceDisplay = ({ copper }: PriceDisplayProps) => {
  const safeCopper = Number.isFinite(copper) ? Math.max(0, Math.round(copper)) : 0;
  const gold = Math.floor(safeCopper / COPPER_PER_GOLD);
  const silver = Math.floor((safeCopper % COPPER_PER_GOLD) / COPPER_PER_SILVER);
  const copperRemainder = safeCopper % COPPER_PER_SILVER;

  return (
    <div className="inline-flex items-center gap-2 rounded-md bg-[var(--md-sys-color-surface-container)] px-2 py-1 text-sm font-semibold">
      <span>
        {gold}
        <span className="text-yellow-400">g</span>
      </span>
      <span>
        {silver}
        <span className="text-slate-300">s</span>
      </span>
      <span>
        {copperRemainder}
        <span className="text-orange-400">c</span>
      </span>
    </div>
  );
};
