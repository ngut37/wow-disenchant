import type { PriceMap } from "@/lib/disenchant";

const TSM_PROXY_URL = "/api/tsm-prices";

export const TSM_TOKEN_STORAGE_KEY = "tsm.accessToken";

type TsmRow = {
  itemId: number;
  minBuyout?: number;
  quantity?: number;
  marketValue?: number;
};

const stripBearerPrefix = (raw: string): string => {
  const trimmed = raw.trim();
  if (trimmed.toLowerCase().startsWith("bearer ")) {
    return trimmed.slice(7).trim();
  }
  return trimmed;
};

export const fetchTsmPrices = async (accessToken: string): Promise<PriceMap> => {
  const token = stripBearerPrefix(accessToken);
  if (token.length === 0) {
    throw new Error("Missing TSM access token");
  }

  const response = await fetch(TSM_PROXY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
    cache: "no-store",
  });

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error("TSM rejected the access token (check it on tradeskillmaster.com).");
    }
    if (response.status === 429) {
      throw new Error("TSM rate limit reached (100 requests / 24h).");
    }
    throw new Error(`TSM request failed (${response.status}).`);
  }

  const rows = (await response.json()) as TsmRow[];
  const map: PriceMap = new Map();

  rows.forEach((row) => {
    if (typeof row.itemId !== "number") {
      return;
    }
    const market = typeof row.marketValue === "number" ? row.marketValue : 0;
    const minBuy = typeof row.minBuyout === "number" && row.minBuyout > 0 ? row.minBuyout : market;
    map.set(row.itemId, {
      minBuyout: minBuy,
      marketValue: market,
      quantity: row.quantity,
    });
  });

  return map;
};

export const loadStoredToken = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage.getItem(TSM_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

export const saveStoredToken = (token: string): void => {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(TSM_TOKEN_STORAGE_KEY, token);
  } catch {
    // localStorage might be disabled / full; failing silently keeps the in-memory state usable.
  }
};

export const clearStoredToken = (): void => {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.removeItem(TSM_TOKEN_STORAGE_KEY);
  } catch {
    // ignored — see saveStoredToken.
  }
};
