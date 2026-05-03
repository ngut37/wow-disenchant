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
  getUncommonArmorProbabilities,
  getUncommonWeaponProbabilities,
  PROBABILITIES,
  type PriceMap,
} from "@/lib/disenchant";
import { MATERIAL_IDS } from "@/lib/itemIds";
import { getMaterialName } from "@/lib/materialNames";
import { usePrices } from "@/lib/pricesContext";
import { expectedYieldQty, YIELD_TABLE, type Yield } from "@/lib/yieldTable";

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

const formatQuantityRange = (min: number, max: number): string =>
  min === max ? `${min}` : `${min}-${max}`;

const buildWeightedLine = (
  id: string,
  probability: number,
  materialYield: Yield,
  priceMap: PriceMap,
) => {
  const { itemId, min: minQty, max: maxQty } = materialYield;
  const avgQty = expectedYieldQty(materialYield);
  const minPrice = getPrice(priceMap, itemId, "minBuyout");
  const marketPrice = getPrice(priceMap, itemId, "marketValue");
  const materialName = getMaterialName(itemId);
  const qtyRange = formatQuantityRange(minQty, maxQty);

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
        const hasUncommonShard = bracket.hasUncommonShard !== false;
        const armorProbs = getUncommonArmorProbabilities(hasUncommonShard);
        const weaponProbs = getUncommonWeaponProbabilities(hasUncommonShard);

        const rows: TierRow[] = [
          {
            label: "Uncommon Armor",
            rarity: "Uncommon" as const,
            weightedLines: [
              buildWeightedLine(
                `${bracket.bracket}-uncommon-armor-dust`,
                armorProbs.dust,
                bracket.uncommonArmor.dust,
                priceMap,
              ),
              buildWeightedLine(
                `${bracket.bracket}-uncommon-armor-essence`,
                armorProbs.essence,
                bracket.uncommonArmor.essence,
                priceMap,
              ),
              ...(armorProbs.shard > 0
                ? [
                    buildWeightedLine(
                      `${bracket.bracket}-uncommon-armor-shard`,
                      armorProbs.shard,
                      bracket.uncommonArmor.shard,
                      priceMap,
                    ),
                  ]
                : []),
            ],
            minBuyoutValue: calculateUncommonArmorValue(
              bracket.uncommonArmor,
              priceMap,
              "minBuyout",
              hasUncommonShard,
            ),
            marketValue: calculateUncommonArmorValue(
              bracket.uncommonArmor,
              priceMap,
              "marketValue",
              hasUncommonShard,
            ),
          },
          {
            label: "Uncommon Weapon",
            rarity: "Uncommon" as const,
            weightedLines: [
              buildWeightedLine(
                `${bracket.bracket}-uncommon-weapon-dust`,
                weaponProbs.dust,
                bracket.uncommonWeapon.dust,
                priceMap,
              ),
              buildWeightedLine(
                `${bracket.bracket}-uncommon-weapon-essence`,
                weaponProbs.essence,
                bracket.uncommonWeapon.essence,
                priceMap,
              ),
              ...(weaponProbs.shard > 0
                ? [
                    buildWeightedLine(
                      `${bracket.bracket}-uncommon-weapon-shard`,
                      weaponProbs.shard,
                      bracket.uncommonWeapon.shard,
                      priceMap,
                    ),
                  ]
                : []),
            ],
            minBuyoutValue: calculateUncommonWeaponValue(
              bracket.uncommonWeapon,
              priceMap,
              "minBuyout",
              hasUncommonShard,
            ),
            marketValue: calculateUncommonWeaponValue(
              bracket.uncommonWeapon,
              priceMap,
              "marketValue",
              hasUncommonShard,
            ),
          },
          ...(bracket.rare
            ? [
                {
                  label: "Rare",
                  rarity: "Rare" as const,
                  weightedLines: [
                    buildWeightedLine(
                      `${bracket.bracket}-rare-shard`,
                      PROBABILITIES.rare.shard,
                      bracket.rare.shard,
                      priceMap,
                    ),
                    ...(bracket.rare.crystal
                      ? [
                          buildWeightedLine(
                            `${bracket.bracket}-rare-crystal`,
                            PROBABILITIES.rare.crystal,
                            bracket.rare.crystal,
                            priceMap,
                          ),
                        ]
                      : []),
                  ],
                  minBuyoutValue: calculateRareValue(bracket.rare, priceMap, "minBuyout"),
                  marketValue: calculateRareValue(bracket.rare, priceMap, "marketValue"),
                },
              ]
            : []),
        ];

        if (bracket.epic) {
          rows.push({
            label: "Epic",
            rarity: "Epic" as const,
            weightedLines: [
              buildWeightedLine(
                `${bracket.bracket}-epic-crystal`,
                PROBABILITIES.epic.crystal,
                bracket.epic.crystal,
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
