"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Heading } from "@/components/atoms/Heading";
import { MarginIndicator } from "@/components/atoms/MarginIndicator";
import { Modal } from "@/components/atoms/Modal";
import { PriceDisplay } from "@/components/atoms/PriceDisplay";
import { TsmSyncControls } from "@/components/molecules/TsmSyncControls";
import { TierCategoryCard } from "@/components/organisms/TierCategoryCard";
import {
  calculateEpicValue,
  calculateRareValue,
  calculateUncommonArmorValue,
  calculateUncommonWeaponValue,
  PROBABILITIES,
  type PriceMap,
} from "@/lib/disenchant";
import { formatRelativeMinutes, formatSyncedAt } from "@/lib/format";
import { MATERIAL_IDS } from "@/lib/itemIds";
import { getMaterialName } from "@/lib/materialNames";
import { fetchPrices } from "@/lib/prices";
import {
  clearStoredToken,
  fetchTsmPrices,
  loadStoredToken,
  saveStoredToken,
} from "@/lib/tsm";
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

type Source = "classic" | "tsm";

type DashboardState = {
  priceMap: PriceMap;
  lastUpdatedAt: string | null;
  syncedAt: string | null;
  source: Source;
  loading: boolean;
  syncing: boolean;
  error: string | null;
  tsmError: string | null;
  classicCache: PriceMap | null;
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

const emptyPriceMap: PriceMap = new Map();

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
  const [state, setState] = useState<DashboardState>({
    priceMap: emptyPriceMap,
    lastUpdatedAt: null,
    syncedAt: null,
    source: "classic",
    loading: true,
    syncing: false,
    error: null,
    tsmError: null,
    classicCache: null,
  });

  const [tsmEnabled, setTsmEnabled] = useState<boolean>(false);
  const [revertConfirmOpen, setRevertConfirmOpen] = useState<boolean>(false);
  const [prefillToken, setPrefillToken] = useState<string>("");
  const [prefillRemember, setPrefillRemember] = useState<boolean>(false);

  useEffect(() => {
    const run = async () => {
      try {
        const payload = await fetchPrices();
        setState((prev) => ({
          ...prev,
          priceMap: payload.priceMap,
          lastUpdatedAt: payload.lastUpdatedAt,
          loading: false,
          error: null,
          classicCache: payload.priceMap,
        }));
      } catch {
        setState((prev) => ({ ...prev, loading: false, error: "Could not load price data." }));
      }
    };

    void run();
  }, []);

  const handleEnabledChange = useCallback(
    (next: boolean) => {
      if (next) {
        const stored = loadStoredToken();
        setPrefillToken(stored ?? "");
        setPrefillRemember(stored !== null && stored.length > 0);
        setTsmEnabled(true);
        setState((prev) => ({ ...prev, tsmError: null }));
        return;
      }

      if (state.source === "tsm") {
        setRevertConfirmOpen(true);
        return;
      }

      setTsmEnabled(false);
      setState((prev) => ({ ...prev, tsmError: null }));
    },
    [state.source],
  );

  const handleSync = useCallback(async (token: string, remember: boolean) => {
    setState((prev) => ({ ...prev, syncing: true, tsmError: null }));
    try {
      const priceMap = await fetchTsmPrices(token);
      if (remember) {
        saveStoredToken(token);
      } else {
        clearStoredToken();
      }
      setState((prev) => ({
        ...prev,
        priceMap,
        source: "tsm",
        syncedAt: new Date().toISOString(),
        syncing: false,
        tsmError: null,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : "TSM sync failed.";
      setState((prev) => ({ ...prev, syncing: false, tsmError: message }));
    }
  }, []);

  const handleConfirmRevert = useCallback(() => {
    setState((prev) => ({
      ...prev,
      priceMap: prev.classicCache ?? emptyPriceMap,
      source: "classic",
      syncedAt: null,
      tsmError: null,
    }));
    setTsmEnabled(false);
    setRevertConfirmOpen(false);
  }, []);

  const handleCancelRevert = useCallback(() => {
    setRevertConfirmOpen(false);
  }, []);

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
                state.priceMap,
              ),
              buildWeightedLine(
                `${bracket.bracket}-uncommon-armor-essence`,
                PROBABILITIES.uncommonArmor.essence,
                bracket.uncommonArmor.essence.avgQty,
                bracket.uncommonArmor.essence.itemId,
                state.priceMap,
              ),
              buildWeightedLine(
                `${bracket.bracket}-uncommon-armor-shard`,
                PROBABILITIES.uncommonArmor.shard,
                bracket.uncommonArmor.shard.avgQty,
                bracket.uncommonArmor.shard.itemId,
                state.priceMap,
              ),
            ],
            minBuyoutValue: calculateUncommonArmorValue(bracket.uncommonArmor, state.priceMap, "minBuyout"),
            marketValue: calculateUncommonArmorValue(bracket.uncommonArmor, state.priceMap, "marketValue"),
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
                state.priceMap,
              ),
              buildWeightedLine(
                `${bracket.bracket}-uncommon-weapon-essence`,
                PROBABILITIES.uncommonWeapon.essence,
                bracket.uncommonWeapon.essence.avgQty,
                bracket.uncommonWeapon.essence.itemId,
                state.priceMap,
              ),
              buildWeightedLine(
                `${bracket.bracket}-uncommon-weapon-shard`,
                PROBABILITIES.uncommonWeapon.shard,
                bracket.uncommonWeapon.shard.avgQty,
                bracket.uncommonWeapon.shard.itemId,
                state.priceMap,
              ),
            ],
            minBuyoutValue: calculateUncommonWeaponValue(bracket.uncommonWeapon, state.priceMap, "minBuyout"),
            marketValue: calculateUncommonWeaponValue(bracket.uncommonWeapon, state.priceMap, "marketValue"),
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
                state.priceMap,
              ),
              ...(bracket.rare.crystal
                ? [
                    buildWeightedLine(
                      `${bracket.bracket}-rare-crystal`,
                      PROBABILITIES.rare.crystal,
                      bracket.rare.crystal.avgQty,
                      bracket.rare.crystal.itemId,
                      state.priceMap,
                    ),
                  ]
                : []),
            ],
            minBuyoutValue: calculateRareValue(bracket.rare, state.priceMap, "minBuyout"),
            marketValue: calculateRareValue(bracket.rare, state.priceMap, "marketValue"),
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
                state.priceMap,
              ),
            ],
            minBuyoutValue: calculateEpicValue(bracket.epic, state.priceMap, "minBuyout"),
            marketValue: calculateEpicValue(bracket.epic, state.priceMap, "marketValue"),
          });
        }

        return { bracket, rows };
      }),
    [state.priceMap],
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

  const headerStatus =
    state.source === "tsm" && state.syncedAt
      ? formatSyncedAt(state.syncedAt)
      : formatRelativeMinutes(state.lastUpdatedAt);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8">
      <header className="mb-6 flex flex-col gap-1">
        <Heading as="h1" className="text-3xl">
          TBC Disenchanting Profitability Tool
        </Heading>
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">{headerStatus}</p>
      </header>

      <TsmSyncControls
        enabled={tsmEnabled}
        onEnabledChange={handleEnabledChange}
        onSync={handleSync}
        syncing={state.syncing}
        error={state.tsmError}
        initialToken={prefillToken}
        initialRemember={prefillRemember}
      />

      <Modal
        open={revertConfirmOpen}
        title="Revert to wowcraft data?"
        description="Switching off TSM API will replace the synced live data with the classic wowcraft snapshot."
        confirmLabel="Revert"
        cancelLabel="Cancel"
        onConfirm={handleConfirmRevert}
        onCancel={handleCancelRevert}
      />

      {state.loading ? <p>Loading market prices...</p> : null}
      {state.error ? <p className="text-red-400">{state.error}</p> : null}

      {!state.loading && !state.error ? (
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
                        <div key={`${group.title}-${itemId}`} className="rounded-md bg-[var(--md-sys-color-surface-container)] p-2">
                          <div className="mb-1 flex min-w-0 items-center gap-2">
                            <img
                              src={`/items/materials/${itemId}.jpg`}
                              alt=""
                              className="h-4 w-4 shrink-0 rounded-sm"
                              loading="lazy"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                            <p className="truncate text-xs font-medium text-[var(--md-sys-color-on-surface)]">
                              {getMaterialName(itemId)}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span>Minimal buyout</span>
                              <PriceDisplay copper={getPrice(state.priceMap, itemId, "minBuyout")} />
                            </div>
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span>Market value</span>
                              <PriceDisplay copper={getPrice(state.priceMap, itemId, "marketValue")} />
                            </div>
                            <div className="border-t border-[var(--md-sys-color-outline-variant)] pt-1" />
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span>Margin</span>
                              <MarginIndicator
                                marginCopper={
                                  getPrice(state.priceMap, itemId, "minBuyout") - getPrice(state.priceMap, itemId, "marketValue")
                                }
                                percentageBaseCopper={getPrice(state.priceMap, itemId, "marketValue")}
                                help="minimal_buyout_price - market_value_price = margin"
                                numeric={`${Math.round(getPrice(state.priceMap, itemId, "minBuyout"))} - ${Math.round(
                                  getPrice(state.priceMap, itemId, "marketValue"),
                                )} = ${Math.round(
                                  getPrice(state.priceMap, itemId, "minBuyout") -
                                    getPrice(state.priceMap, itemId, "marketValue"),
                                )}`}
                              />
                            </div>
                          </div>
                        </div>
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
