type MarginIndicatorProps = {
  marginCopper: number;
  percentageBaseCopper?: number;
  className?: string;
  help?: string;
  numeric?: string;
};

const COPPER_PER_SILVER = 100;
const COPPER_PER_GOLD = 10000;

export const MarginIndicator = ({ marginCopper, percentageBaseCopper, className, help, numeric }: MarginIndicatorProps) => {
  const roundedMargin = Number.isFinite(marginCopper) ? Math.round(marginCopper) : 0;
  const absoluteCopper = Math.abs(roundedMargin);

  const gold = Math.floor(absoluteCopper / COPPER_PER_GOLD);
  const silver = Math.floor((absoluteCopper % COPPER_PER_GOLD) / COPPER_PER_SILVER);
  const copperRemainder = absoluteCopper % COPPER_PER_SILVER;

  const percentageClass = roundedMargin > 0
    ? "text-green-400"
    : roundedMargin < 0
      ? "text-red-400"
      : "text-[var(--md-sys-color-on-surface-variant)]";
  const hasValidPercentageBase = Number.isFinite(percentageBaseCopper) && percentageBaseCopper !== undefined && percentageBaseCopper !== 0;
  const percentage = hasValidPercentageBase ? (roundedMargin / percentageBaseCopper) * 100 : null;

  return (
    <div className="group relative inline-flex">
      <div
        className={`inline-flex items-center gap-2 text-sm font-semibold text-[var(--md-sys-color-on-surface)] ${className ?? ""}`.trim()}
      >
        <span>
          {roundedMargin < 0 ? "-" : ""}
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
        {percentage !== null ? <span className={percentageClass}>({percentage.toFixed(1)}%)</span> : null}
      </div>
      {help ? (
        <div className="pointer-events-none absolute right-0 bottom-full z-20 mb-2 w-max max-w-[260px] rounded-md border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-2 py-1 text-[11px] text-[var(--md-sys-color-on-surface)] opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
          <code>{help}</code>
          {numeric ? <code className="mt-1 block border-t border-[var(--md-sys-color-outline-variant)] pt-1">{numeric}</code> : null}
        </div>
      ) : null}
    </div>
  );
};
