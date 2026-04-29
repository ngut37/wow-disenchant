import { PriceDisplay } from "@/components/atoms/PriceDisplay";

type YieldBreakdownProps = {
  weightedLines: Array<{
    id: string;
    label: string;
    formula: string;
    minBuyoutValue: number;
    marketValue: number;
  }>;
};

export const YieldBreakdown = ({ weightedLines }: YieldBreakdownProps) => {
  return (
    <div className="space-y-2 text-xs text-[var(--md-sys-color-on-surface-variant)]">
      {weightedLines.map((line) => (
        <div key={line.id} className="rounded-md bg-[var(--md-sys-color-surface-container)] p-2">
          <p className="font-medium text-[var(--md-sys-color-on-surface)]">{line.label}</p>
          <p>{line.formula}</p>
          <div className="mt-1 space-y-1">
            <div className="flex items-center gap-2">
              <span>Weighted minBuyout:</span>
              <PriceDisplay copper={line.minBuyoutValue} />
            </div>
            <div className="flex items-center gap-2">
              <span>Weighted marketValue:</span>
              <PriceDisplay copper={line.marketValue} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
