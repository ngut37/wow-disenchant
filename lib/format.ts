const COPPER_PER_SILVER = 100;
const COPPER_PER_GOLD = 10000;

export const formatCopper = (copper: number): string => {
  const safeCopper = Number.isFinite(copper) ? Math.max(0, Math.round(copper)) : 0;
  const gold = Math.floor(safeCopper / COPPER_PER_GOLD);
  const silver = Math.floor((safeCopper % COPPER_PER_GOLD) / COPPER_PER_SILVER);
  const copperRemainder = safeCopper % COPPER_PER_SILVER;
  return `${gold}g ${silver}s ${copperRemainder}c`;
};

export const formatRelativeMinutes = (isoDate: string | null): string => {
  if (!isoDate) {
    return "Last updated: unavailable";
  }

  const parsed = new Date(isoDate).getTime();
  if (Number.isNaN(parsed)) {
    return "Last updated: unavailable";
  }

  const diffMs = Date.now() - parsed;
  const diffMinutes = Math.max(0, Math.floor(diffMs / 60000));
  return `Last updated: ${diffMinutes} minutes ago`;
};

export const formatSyncedAt = (isoDate: string | null): string => {
  if (!isoDate) {
    return "Synced at: unavailable";
  }

  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return "Synced at: unavailable";
  }

  return `Synced at: ${parsed.toLocaleString()}`;
};
