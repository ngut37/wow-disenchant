import { RarityBadge } from "@/components/atoms/RarityBadge";
import { PriceDisplay } from "@/components/atoms/PriceDisplay";
import { MarginIndicator } from "@/components/atoms/MarginIndicator";
import type { BracketYield } from "@/lib/yieldTable";

type TierRow = {
  label: string;
  rarity: "Uncommon" | "Rare" | "Epic";
  weightedLines: Array<{
    id: string;
    itemId: number;
    label: string;
    probability: number;
    avgQty: number;
    minQty: number;
    maxQty: number;
    unitMinBuyout: number;
    unitMarketValue: number;
    minBuyoutValue: number;
    marketValue: number;
    minBuyoutMinValue: number;
    minBuyoutMaxValue: number;
    marketMinValue: number;
    marketMaxValue: number;
  }>;
  minBuyoutValue: number;
  marketValue: number;
};

type TierCategoryCardProps = {
  bracket: BracketYield;
  rows: TierRow[];
  sectionId?: string;
};

const getRowSectionId = (sectionId: string | undefined, rowLabel: string): string | undefined => {
  if (!sectionId) {
    return undefined;
  }

  return `${sectionId}-${rowLabel.replace(/[^a-zA-Z0-9]+/g, "-").toLowerCase()}`;
};

/** Drop chance this outcome (dust / essence / shard / crystal) is rolled for this DE. */
const formatOutcomeYieldRate = (probability: number): string => {
  const pct = probability * 100;
  const rounded = Math.round(pct * 100) / 100;
  if (Number.isInteger(rounded)) {
    return `${rounded}%`;
  }
  return `${rounded.toFixed(2).replace(/\.?0+$/, "")}%`;
};

const ValueWithTooltip = ({ value, help, numeric }: { value: number; help: string; numeric?: string }) => (
  <div className="group relative">
    <PriceDisplay copper={value} />
    <div className="pointer-events-none absolute right-0 bottom-full z-20 mb-2 w-max max-w-[260px] rounded-md border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-2 py-1 text-[11px] text-[var(--md-sys-color-on-surface)] opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
      <code>{help}</code>
      {numeric ? <code className="mt-1 block border-t border-[var(--md-sys-color-outline-variant)] pt-1">{numeric}</code> : null}
    </div>
  </div>
);

const MaterialLine = ({
  itemId,
  label,
  value,
  minValue,
  maxValue,
  probability,
  avgQty,
  minQty,
  maxQty,
  unitMinBuyout,
  unitMarketValue,
  priceSource,
}: {
  itemId: number;
  label: string;
  value: number;
  minValue: number;
  maxValue: number;
  probability: number;
  avgQty: number;
  minQty: number;
  maxQty: number;
  unitMinBuyout: number;
  unitMarketValue: number;
  priceSource: "minBuyout" | "marketValue";
}) => (
  <div className="rounded-md bg-[var(--md-sys-color-surface-container-low)] p-2">
    <div className="group relative flex min-w-0 items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <img
          src={`/items/materials/${itemId}.jpg`}
          alt=""
          className="h-4 w-4 shrink-0 rounded-sm"
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
        <span className="truncate">{label}</span>
      </div>
      <span
        className="shrink-0 text-xs font-semibold tabular-nums text-[var(--md-sys-color-on-surface-variant)]"
        title="Chance this material type is the disenchant outcome"
      >
        {formatOutcomeYieldRate(probability)}
      </span>
      <div className="pointer-events-none absolute left-0 bottom-full z-20 mb-2 w-max max-w-[260px] rounded-md border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-2 py-1 text-[11px] text-[var(--md-sys-color-on-surface)] opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
        <div className="flex items-center justify-between gap-2">
          <span>Minimal buyout (x1):</span>
          <PriceDisplay copper={unitMinBuyout} />
        </div>
        <div className="mt-1 flex items-center justify-between gap-2">
          <span>Market value (x1):</span>
          <PriceDisplay copper={unitMarketValue} />
        </div>
      </div>
    </div>
    <div className="mt-2 space-y-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
      <div className="flex items-center justify-between gap-2">
        <span>Weighted value</span>
        <ValueWithTooltip
          value={value}
          help="drop_probability * average_quantity * price_of_1 = weighted_value"
          numeric={`${probability} * ${avgQty} * ${
            priceSource === "minBuyout" ? unitMinBuyout : unitMarketValue
          } = ${Math.round(value)}`}
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <span>Min value</span>
        <ValueWithTooltip
          value={minValue}
          help="price_of_1 * min_possible_quantity = min_value"
          numeric={`${priceSource === "minBuyout" ? unitMinBuyout : unitMarketValue} * ${minQty} = ${Math.round(minValue)}`}
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <span>Max value</span>
        <ValueWithTooltip
          value={maxValue}
          help="price_of_1 * max_possible_quantity = max_value"
          numeric={`${priceSource === "minBuyout" ? unitMinBuyout : unitMarketValue} * ${maxQty} = ${Math.round(maxValue)}`}
        />
      </div>
    </div>
  </div>
);

const getRowMinMax = (row: TierRow, key: "minBuyout" | "marketValue") => {
  if (row.weightedLines.length === 0) {
    return { min: 0, max: 0 };
  }

  if (key === "minBuyout") {
    return {
      min: Math.min(...row.weightedLines.map((line) => line.minBuyoutMinValue)),
      max: Math.max(...row.weightedLines.map((line) => line.minBuyoutMaxValue)),
    };
  }

  return {
    min: Math.min(...row.weightedLines.map((line) => line.marketMinValue)),
    max: Math.max(...row.weightedLines.map((line) => line.marketMaxValue)),
  };
};

const getRowExpressionValues = (row: TierRow, key: "minBuyout" | "marketValue", mode: "min" | "max"): number[] =>
  row.weightedLines.map((line) => {
    if (key === "minBuyout") {
      return mode === "min" ? line.minBuyoutMinValue : line.minBuyoutMaxValue;
    }
    return mode === "min" ? line.marketMinValue : line.marketMaxValue;
  });

const getRowWeightedValues = (row: TierRow, key: "minBuyout" | "marketValue"): number[] =>
  row.weightedLines.map((line) => (key === "minBuyout" ? line.minBuyoutValue : line.marketValue));

export const TierCategoryCard = ({ bracket, rows, sectionId }: TierCategoryCardProps) => (
  <section
    id={sectionId}
    className="scroll-mt-4 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 shadow-sm"
  >
    <h2 className="mb-3 text-lg font-semibold text-[var(--md-sys-color-on-surface)]">Level {bracket.bracket}</h2>
    <div className="space-y-4">
      {rows.map((row) => (
        <article
          key={row.label}
          id={getRowSectionId(sectionId, row.label)}
          className="scroll-mt-4 rounded-lg bg-[var(--md-sys-color-surface-container-low)] p-3"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <RarityBadge rarity={row.rarity} />
              {row.rarity === "Uncommon" ? (
                <p className="truncate text-sm font-medium">{row.label.replace("Uncommon ", "")}</p>
              ) : (
                <p className="truncate text-sm font-medium">{row.label}</p>
              )}
            </div>
            <div className="shrink-0">
              <MarginIndicator
                marginCopper={row.minBuyoutValue - row.marketValue}
                percentageBaseCopper={row.marketValue}
                help="minimal_buyout_total - market_value_total = margin"
                numeric={`${Math.round(row.minBuyoutValue)} - ${Math.round(row.marketValue)} = ${Math.round(
                  row.minBuyoutValue - row.marketValue,
                )}`}
              />
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-md bg-[var(--md-sys-color-surface-container)] p-2">
              <div className="mb-1 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold uppercase tracking-wide text-[var(--md-sys-color-on-surface)]">
                  Minimal buyout
                </p>
                <div className="text-base md:text-lg">
                  <ValueWithTooltip
                    value={row.minBuyoutValue}
                    help="sum(material_weighted_values) = minimal_buyout_total"
                    numeric={`sum(${getRowWeightedValues(row, "minBuyout")
                      .map((v) => Math.round(v))
                      .join(" + ")}) = ${Math.round(row.minBuyoutValue)}`}
                  />
                </div>
              </div>
              <div className="mb-2 border-b border-[var(--md-sys-color-outline-variant)]" />
              <div className="mt-2 space-y-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                <div className="flex items-center justify-between gap-2">
                  <span>Minimal DE value</span>
                  <ValueWithTooltip
                    value={getRowMinMax(row, "minBuyout").min}
                    help="minimum(material_min_values) = minimal_DE_value"
                    numeric={`minimum(${getRowExpressionValues(row, "minBuyout", "min")
                      .map((v) => Math.round(v))
                      .join(", ")}) = ${Math.round(getRowMinMax(row, "minBuyout").min)}`}
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Maximal DE value</span>
                  <ValueWithTooltip
                    value={getRowMinMax(row, "minBuyout").max}
                    help="maximum(material_max_values) = maximal_DE_value"
                    numeric={`maximum(${getRowExpressionValues(row, "minBuyout", "max")
                      .map((v) => Math.round(v))
                      .join(", ")}) = ${Math.round(getRowMinMax(row, "minBuyout").max)}`}
                  />
                </div>
              </div>
              <div className="mt-2 space-y-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                {row.weightedLines.map((line) => (
                  <div key={`${line.id}-min`}>
                    <MaterialLine
                      itemId={line.itemId}
                      label={line.label}
                      value={line.minBuyoutValue}
                      minValue={line.minBuyoutMinValue}
                      maxValue={line.minBuyoutMaxValue}
                      probability={line.probability}
                      avgQty={line.avgQty}
                      minQty={line.minQty}
                      maxQty={line.maxQty}
                      unitMinBuyout={line.unitMinBuyout}
                      unitMarketValue={line.unitMarketValue}
                      priceSource="minBuyout"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-md bg-[var(--md-sys-color-surface-container)] p-2">
              <div className="mb-1 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold uppercase tracking-wide text-[var(--md-sys-color-on-surface)]">
                  Market value
                </p>
                <div className="text-base md:text-lg">
                  <ValueWithTooltip
                    value={row.marketValue}
                    help="sum(material_weighted_values) = market_value_total"
                    numeric={`sum(${getRowWeightedValues(row, "marketValue")
                      .map((v) => Math.round(v))
                      .join(" + ")}) = ${Math.round(row.marketValue)}`}
                  />
                </div>
              </div>
              <div className="mb-2 border-b border-[var(--md-sys-color-outline-variant)]" />
              <div className="mt-2 space-y-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                <div className="flex items-center justify-between gap-2">
                  <span>Minimal DE value</span>
                  <ValueWithTooltip
                    value={getRowMinMax(row, "marketValue").min}
                    help="minimum(material_min_values) = minimal_DE_value"
                    numeric={`minimum(${getRowExpressionValues(row, "marketValue", "min")
                      .map((v) => Math.round(v))
                      .join(", ")}) = ${Math.round(getRowMinMax(row, "marketValue").min)}`}
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Maximal DE value</span>
                  <ValueWithTooltip
                    value={getRowMinMax(row, "marketValue").max}
                    help="maximum(material_max_values) = maximal_DE_value"
                    numeric={`maximum(${getRowExpressionValues(row, "marketValue", "max")
                      .map((v) => Math.round(v))
                      .join(", ")}) = ${Math.round(getRowMinMax(row, "marketValue").max)}`}
                  />
                </div>
              </div>
              <div className="mt-2 space-y-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                {row.weightedLines.map((line) => (
                  <div key={`${line.id}-market`}>
                    <MaterialLine
                      itemId={line.itemId}
                      label={line.label}
                      value={line.marketValue}
                      minValue={line.marketMinValue}
                      maxValue={line.marketMaxValue}
                      probability={line.probability}
                      avgQty={line.avgQty}
                      minQty={line.minQty}
                      maxQty={line.maxQty}
                      unitMinBuyout={line.unitMinBuyout}
                      unitMarketValue={line.unitMarketValue}
                      priceSource="marketValue"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  </section>
);
