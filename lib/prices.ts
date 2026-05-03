import type { PriceMap, PricePoint } from "@/lib/disenchant";

const PRICES_URL =
  "https://raw.githubusercontent.com/MalteNilsson/WoWCraft/refs/heads/main/src/data/prices/Thunderstrike_alliance.json";
const COMMIT_URL =
  "https://api.github.com/repos/MalteNilsson/WoWCraft/commits?path=src/data/prices/Thunderstrike_alliance.json&per_page=1";

type PriceRow = {
  itemId: number;
  minBuyout: number;
  marketValue: number;
  quantity?: number;
};

type CommitResponse = Array<{
  commit?: {
    author?: {
      date?: string;
    };
  };
}>;

export type PricesPayload = {
  priceMap: PriceMap;
  lastUpdatedAt: string | null;
};

const toPricePoint = (row: PriceRow): PricePoint => ({
  minBuyout: row.minBuyout > 0 ? row.minBuyout : row.marketValue,
  marketValue: row.marketValue,
  quantity: row.quantity,
});

export const fetchPrices = async (): Promise<PricesPayload> => {
  const [pricesResponse, commitResponse] = await Promise.all([
    fetch(PRICES_URL, { cache: "no-store" }),
    fetch(COMMIT_URL, { cache: "no-store" }),
  ]);

  if (!pricesResponse.ok) {
    throw new Error("Failed to fetch price payload");
  }

  const rows = (await pricesResponse.json()) as PriceRow[];
  const priceMap: PriceMap = new Map();

  rows.forEach((row) => {
    if (typeof row.itemId === "number") {
      priceMap.set(row.itemId, toPricePoint(row));
    }
  });

  let lastUpdatedAt: string | null = null;
  if (commitResponse.ok) {
    const commits = (await commitResponse.json()) as CommitResponse;
    lastUpdatedAt = commits[0]?.commit?.author?.date ?? null;
  }

  return { priceMap, lastUpdatedAt };
};
