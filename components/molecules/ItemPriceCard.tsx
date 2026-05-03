"use client";

import { MarginIndicator } from "@/components/atoms/MarginIndicator";
import { PriceDisplay } from "@/components/atoms/PriceDisplay";
import type { PriceMap, PricePoint } from "@/lib/disenchant";
import { usePrices } from "@/lib/pricesContext";

type ItemPriceCardProps = {
  itemId: number;
  name: string;
  imagePath: string;
  showMargin?: boolean;
  /** Herb cards: quantity, minimal buyout, market value, then margin (same styling as DE). */
  showAuctionHouseFields?: boolean;
};

const getPrice = (priceMap: PriceMap, itemId: number, key: "minBuyout" | "marketValue"): number =>
  priceMap.get(itemId)?.[key] ?? 0;

/** Same chrome as `PriceDisplay` for a plain integer (quantity is stack count, not copper). */
const QuantityDisplay = ({ value }: { value: number | undefined }) => {
  if (value === undefined || Number.isNaN(value)) {
    return <span className="text-sm text-[var(--md-sys-color-on-surface-variant)]">—</span>;
  }
  const n = Math.round(value);
  return (
    <div className="inline-flex items-center gap-2 rounded-md bg-[var(--md-sys-color-surface-container)] px-2 py-1 text-sm font-semibold">
      {String(n)}
    </div>
  );
};

const HerbPriceRows = ({ point }: { point: PricePoint | undefined }) => {
  const minBuyout = point?.minBuyout ?? 0;
  const marketValue = point?.marketValue ?? 0;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span>Quantity</span>
        <QuantityDisplay value={point?.quantity} />
      </div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span>Minimal buyout</span>
        <PriceDisplay copper={minBuyout} />
      </div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span>Market value</span>
        <PriceDisplay copper={marketValue} />
      </div>
      <div className="border-t border-[var(--md-sys-color-outline-variant)] pt-1" />
      <div className="flex items-center justify-between gap-2 text-xs">
        <span>Margin</span>
        <MarginIndicator
          marginCopper={minBuyout - marketValue}
          percentageBaseCopper={marketValue}
          help="minimal_buyout_price - market_value_price = margin"
          numeric={`${Math.round(minBuyout)} - ${Math.round(marketValue)} = ${Math.round(minBuyout - marketValue)}`}
        />
      </div>
    </div>
  );
};

export const ItemPriceCard = ({
  itemId,
  name,
  imagePath,
  showMargin = false,
  showAuctionHouseFields = false,
}: ItemPriceCardProps) => {
  const { priceMap } = usePrices();
  const point = priceMap.get(itemId);
  const minBuyout = getPrice(priceMap, itemId, "minBuyout");
  const marketValue = getPrice(priceMap, itemId, "marketValue");

  return (
    <div className="rounded-md bg-[var(--md-sys-color-surface-container)] p-2">
      <div className="mb-1 flex min-w-0 items-center gap-2">
        <img
          src={imagePath}
          alt=""
          className="h-4 w-4 shrink-0 rounded-sm"
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
        <p className="truncate text-xs font-medium text-[var(--md-sys-color-on-surface)]">{name}</p>
      </div>
      {showAuctionHouseFields ? (
        <HerbPriceRows point={point} />
      ) : (
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span>Minimal buyout</span>
            <PriceDisplay copper={minBuyout} />
          </div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span>Market value</span>
            <PriceDisplay copper={marketValue} />
          </div>
          {showMargin ? (
            <>
              <div className="border-t border-[var(--md-sys-color-outline-variant)] pt-1" />
              <div className="flex items-center justify-between gap-2 text-xs">
                <span>Margin</span>
                <MarginIndicator
                  marginCopper={minBuyout - marketValue}
                  percentageBaseCopper={marketValue}
                  help="minimal_buyout_price - market_value_price = margin"
                  numeric={`${Math.round(minBuyout)} - ${Math.round(marketValue)} = ${Math.round(minBuyout - marketValue)}`}
                />
              </div>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
};
