import { PriceDisplay } from "@/components/atoms/PriceDisplay";

type PriceColumnsProps = {
  minBuyoutValue: number;
  marketValue: number;
};

export const PriceColumns = ({ minBuyoutValue, marketValue }: PriceColumnsProps) => (
  <div className="grid gap-2 sm:grid-cols-2">
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)]">
        minBuyout DE value
      </p>
      <PriceDisplay copper={minBuyoutValue} />
    </div>
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)]">
        marketValue DE value
      </p>
      <PriceDisplay copper={marketValue} />
    </div>
  </div>
);
