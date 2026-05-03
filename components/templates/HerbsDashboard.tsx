"use client";

import { Heading } from "@/components/atoms/Heading";
import { AppHeader } from "@/components/organisms/AppHeader";
import { CollapsibleSection } from "@/components/molecules/CollapsibleSection";
import { ItemPriceCard } from "@/components/molecules/ItemPriceCard";
import { CLASSIC_HERBS, TBC_HERBS } from "@/lib/herbIds";
import { usePrices } from "@/lib/pricesContext";

export const HerbsDashboard = () => {
  const { loading, error } = usePrices();

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8">
      <AppHeader />

      <header className="mb-6 flex flex-col gap-1">
        <Heading as="h1" className="text-3xl">
          Herbs
        </Heading>
      </header>

      {loading ? <p>Loading market prices...</p> : null}
      {error ? <p className="text-red-400">{error}</p> : null}

      {!loading && !error ? (
        <div className="space-y-8 lg:grid lg:grid-cols-[220px_1fr] lg:gap-6 lg:space-y-0">
          <aside className="rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto lg:pr-1">
            <p className="mb-2 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Categories</p>
            <nav className="space-y-1 text-sm">
              <a
                href="#herbs-classic"
                className="block rounded px-2 py-1 text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)]"
              >
                Classic
              </a>
              <a
                href="#herbs-tbc"
                className="block rounded px-2 py-1 text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)]"
              >
                TBC
              </a>
            </nav>
          </aside>

          <div className="space-y-8">
            <CollapsibleSection id="herbs-classic" title="Classic" defaultOpen={false}>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {CLASSIC_HERBS.map((herb) => (
                  <ItemPriceCard
                    key={`${herb.id}-${herb.name}`}
                    itemId={herb.id}
                    name={herb.name}
                    imagePath={`/items/materials/${herb.id}.jpg`}
                    showAuctionHouseFields
                  />
                ))}
              </div>
            </CollapsibleSection>

            <CollapsibleSection id="herbs-tbc" title="TBC" defaultOpen={true}>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {TBC_HERBS.map((herb) => (
                  <ItemPriceCard
                    key={`${herb.id}-${herb.name}`}
                    itemId={herb.id}
                    name={herb.name}
                    imagePath={`/items/materials/${herb.id}.jpg`}
                    showAuctionHouseFields
                  />
                ))}
              </div>
            </CollapsibleSection>
          </div>
        </div>
      ) : null}
    </main>
  );
};
