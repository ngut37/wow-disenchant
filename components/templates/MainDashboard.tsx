"use client";

import { useMemo } from "react";
import { Heading } from "@/components/atoms/Heading";
import { AppHeader } from "@/components/organisms/AppHeader";
import { ItemPriceCard } from "@/components/molecules/ItemPriceCard";
import { TierCategoryCard } from "@/components/organisms/TierCategoryCard";
import {
  calculateEpicValue,
  calculateRareValue,
  calculateUncommonArmorValue,
  calculateUncommonWeaponValue,
  PROBABILITIES,
  type PriceMap,
} from "@/lib/disenchant";
import { MATERIAL_IDS } from "@/lib/itemIds";
import { getMaterialName } from "@/lib/materialNames";
import { usePrices } from "@/lib/pricesContext";
import { YIELD_TABLE } from "@/lib/yieldTable";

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

type NavSubsection = {
  label: string;
  href: string;
  percentage: number | null;
};

type NavLink = {
  label: string;
  href: string;
  subsections?: NavSubsection[];
};

const getPrice = (priceMap: PriceMap, itemId: number, key: "minBuyout" | "marketValue"): number =>
  priceMap.get(itemId)?.[key] ?? 0;

const formatSignedPercentage = (percentage: number | null): string => {
  if (percentage === null) {
    return "N/A";
  }
  const sign = percentage > 0 ? "+" : "";
  return `${sign}${percentage.toFixed(1)}%`;
};

const getMarginToneClass = (percentage: number | null): string => {
  if (percentage === null) {
    return "text-[var(--md-sys-color-on-surface-variant)]";
  }
  if (percentage > 0) {
    return "text-green-400";
  }
  if (percentage < 0) {
    return "text-red-400";
  }
  return "text-[var(--md-sys-color-on-surface-variant)]";
};

const getQuantityRange = (avgQty: number): string => {
  if (avgQty === 1.5) {
    return "1-2";
  }
  if (avgQty === 2.5) {
    return "2-3";
  }
  if (avgQty === 5) {
    return "4-6";
  }
  if (avgQty === 2) {
    return "1-3";
  }
  if (avgQty === 3.5) {
    return "2-5";
  }
  if (avgQty === 1) {
    return "1";
  }
  return `${avgQty}`;
};

const getQuantityBounds = (avgQty: number): { minQty: number; maxQty: number } => {
  if (avgQty === 1.5) {
    return { minQty: 1, maxQty: 2 };
  }
  if (avgQty === 2.5) {
    return { minQty: 2, maxQty: 3 };
  }
  if (avgQty === 5) {
    return { minQty: 4, maxQty: 6 };
  }
  if (avgQty === 2) {
    return { minQty: 1, maxQty: 3 };
  }
  if (avgQty === 3.5) {
    return { minQty: 2, maxQty: 5 };
  }
  return { minQty: avgQty, maxQty: avgQty };
};

const buildWeightedLine = (
  id: string,
  probability: number,
  avgQty: number,
  itemId: number,
  priceMap: PriceMap,
) => {
  const minPrice = getPrice(priceMap, itemId, "minBuyout");
  const marketPrice = getPrice(priceMap, itemId, "marketValue");
  const materialName = getMaterialName(itemId);
  const qtyRange = getQuantityRange(avgQty);
  const { minQty, maxQty } = getQuantityBounds(avgQty);

  return {
    id,
    itemId,
    label: `${materialName} (${qtyRange})`,
    probability,
    avgQty,
    minQty,
    maxQty,
    unitMinBuyout: minPrice,
    unitMarketValue: marketPrice,
    minBuyoutValue: probability * avgQty * minPrice,
    marketValue: probability * avgQty * marketPrice,
    minBuyoutMinValue: minQty * minPrice,
    minBuyoutMaxValue: maxQty * minPrice,
    marketMinValue: minQty * marketPrice,
    marketMaxValue: maxQty * marketPrice,
  };
};

export const MainDashboard = () => {
  const { priceMap, loading, error } = usePrices();

  const cards = useMemo(
    () =>
      YIELD_TABLE.map((bracket) => {
        const rows: TierRow[] = [
          {
            label: "Uncommon Armor",
            rarity: "Uncommon" as const,
            weightedLines: [
              buildWeightedLine(
                `${bracket.bracket}-uncommon-armor-dust`,
                PROBABILITIES.uncommonArmor.dust,
                bracket.uncommonArmor.dust.avgQty,
                bracket.uncommonArmor.dust.itemId,
                priceMap,
              ),
              buildWeightedLine(
                `${bracket.bracket}-uncommon-armor-essence`,
                PROBABILITIES.uncommonArmor.essence,
                bracket.uncommonArmor.essence.avgQty,
                bracket.uncommonArmor.essence.itemId,
                priceMap,
              ),
              buildWeightedLine(
                `${bracket.bracket}-uncommon-armor-shard`,
                PROBABILITIES.uncommonArmor.shard,
                bracket.uncommonArmor.shard.avgQty,
                bracket.uncommonArmor.shard.itemId,
                priceMap,
              ),
            ],
            minBuyoutValue: calculateUncommonArmorValue(bracket.uncommonArmor, priceMap, "minBuyout"),
            marketValue: calculateUncommonArmorValue(bracket.uncommonArmor, priceMap, "marketValue"),
          },
          {
            label: "Uncommon Weapon",
            rarity: "Uncommon" as const,
            weightedLines: [
              buildWeightedLine(
                `${bracket.bracket}-uncommon-weapon-dust`,
                PROBABILITIES.uncommonWeapon.dust,
                bracket.uncommonWeapon.dust.avgQty,
                bracket.uncommonWeapon.dust.itemId,
                priceMap,
              ),
              buildWeightedLine(
                `${bracket.bracket}-uncommon-weapon-essence`,
                PROBABILITIES.uncommonWeapon.essence,
                bracket.uncommonWeapon.essence.avgQty,
                bracket.uncommonWeapon.essence.itemId,
                priceMap,
              ),
              buildWeightedLine(
                `${bracket.bracket}-uncommon-weapon-shard`,
                PROBABILITIES.uncommonWeapon.shard,
                bracket.uncommonWeapon.shard.avgQty,
                bracket.uncommonWeapon.shard.itemId,
                priceMap,
              ),
            ],
            minBuyoutValue: calculateUncommonWeaponValue(bracket.uncommonWeapon, priceMap, "minBuyout"),
            marketValue: calculateUncommonWeaponValue(bracket.uncommonWeapon, priceMap, "marketValue"),
          },
          {
            label: "Rare",
            rarity: "Rare" as const,
            weightedLines: [
              buildWeightedLine(
                `${bracket.bracket}-rare-shard`,
                PROBABILITIES.rare.shard,
                bracket.rare.shard.avgQty,
                bracket.rare.shard.itemId,
                priceMap,
              ),
              ...(bracket.rare.crystal
                ? [
                    buildWeightedLine(
                      `${bracket.bracket}-rare-crystal`,
                      PROBABILITIES.rare.crystal,
                      bracket.rare.crystal.avgQty,
                      bracket.rare.crystal.itemId,
                      priceMap,
                    ),
                  ]
                : []),
            ],
            minBuyoutValue: calculateRareValue(bracket.rare, priceMap, "minBuyout"),
            marketValue: calculateRareValue(bracket.rare, priceMap, "marketValue"),
          },
        ];

        if (bracket.epic) {
          rows.push({
            label: "Epic",
            rarity: "Epic" as const,
            weightedLines: [
              buildWeightedLine(
                `${bracket.bracket}-epic-crystal`,
                PROBABILITIES.epic.crystal,
                bracket.epic.crystal.avgQty,
                bracket.epic.crystal.itemId,
                priceMap,
              ),
            ],
            minBuyoutValue: calculateEpicValue(bracket.epic, priceMap, "minBuyout"),
            marketValue: calculateEpicValue(bracket.epic, priceMap, "marketValue"),
          });
        }

        return { bracket, rows };
      }),
    [priceMap],
  );

  const itemGroups = useMemo(
    () => [
      { title: "Dust", itemIds: Object.values(MATERIAL_IDS.dust) },
      { title: "Essence", itemIds: Object.values(MATERIAL_IDS.essence) },
      { title: "Shard", itemIds: Object.values(MATERIAL_IDS.shard) },
    ],
    [],
  );

  const categoryLinks = useMemo<NavLink[]>(
    () => [
      ...cards.map((card) => {
        const sectionId = `category-${card.bracket.bracket.replace(/[^a-zA-Z0-9]+/g, "-").toLowerCase()}`;
        const subsections = card.rows
          .filter((row) => row.label === "Uncommon Armor" || row.label === "Uncommon Weapon" || row.label === "Rare")
          .map((row) => {
            const margin = row.minBuyoutValue - row.marketValue;
            const percentage = row.marketValue !== 0 ? (margin / row.marketValue) * 100 : null;
            return {
              label: row.label.replace("Uncommon ", ""),
              href: `#${sectionId}-${row.label.replace(/[^a-zA-Z0-9]+/g, "-").toLowerCase()}`,
              percentage,
            };
          });

        return {
          label: `Level ${card.bracket.bracket}`,
          href: `#${sectionId}`,
          subsections,
        };
      }),
      { label: "Disenchant Materials", href: "#category-disenchant-materials" },
    ],
    [cards],
  );

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8">
      <AppHeader />

      <header className="mb-6 flex flex-col gap-1">
        <Heading as="h1" className="text-3xl">
          TBC Disenchanting Profitability Tool
        </Heading>
      </header>

      {loading ? <p>Loading market prices...</p> : null}
      {error ? <p className="text-red-400">{error}</p> : null}

      {!loading && !error ? (
        <div className="space-y-8 lg:grid lg:grid-cols-[220px_1fr] lg:gap-6 lg:space-y-0">
          <aside className="rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto lg:pr-1">
            <p className="mb-2 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Categories</p>
            <nav className="space-y-1 text-sm">
              {categoryLinks.map((link) => (
                <div key={link.href} className="space-y-1">
                  <a
                    href={link.href}
                    className="block rounded px-2 py-1 text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)]"
                  >
                    {link.label}
                  </a>
                  {link.subsections?.map((subsection) => (
                    <a
                      key={subsection.href}
                      href={subsection.href}
                      className="flex items-center justify-between gap-2 rounded px-2 py-1 pl-5 text-xs text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)]"
                    >
                      <span>{subsection.label}</span>
                      <span className={getMarginToneClass(subsection.percentage)}>
                        {formatSignedPercentage(subsection.percentage)}
                      </span>
                    </a>
                  ))}
                </div>
              ))}
            </nav>
          </aside>

          <div className="space-y-8">
            <div className="grid grid-cols-1 gap-4">
              {cards.map((card) => (
                <TierCategoryCard
                  key={card.bracket.bracket}
                  bracket={card.bracket}
                  rows={card.rows}
                  sectionId={`category-${card.bracket.bracket.replace(/[^a-zA-Z0-9]+/g, "-").toLowerCase()}`}
                />
              ))}
            </div>

            <section
              id="category-disenchant-materials"
              className="scroll-mt-4 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 shadow-sm"
            >
              <Heading as="h2" className="mb-4 text-xl">
                Disenchant Materials
              </Heading>
              <div className="grid gap-4 lg:grid-cols-3">
                {itemGroups.map((group) => (
                  <article key={group.title} className="rounded-lg bg-[var(--md-sys-color-surface-container-low)] p-3">
                    <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-[var(--md-sys-color-on-surface)]">
                      {group.title}
                    </h3>
                    <div className="space-y-2">
                      {group.itemIds.map((itemId) => (
                        <ItemPriceCard
                          key={`${group.title}-${itemId}`}
                          itemId={itemId}
                          name={getMaterialName(itemId)}
                          imagePath={`/items/materials/${itemId}.jpg`}
                          showMargin
                        />
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : null}
    </main>
  );
};
