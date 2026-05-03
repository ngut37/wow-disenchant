import type { PriceKey } from "@/lib/itemIds";
import type { Yield } from "@/lib/yieldTable";

export type PricePoint = {
  minBuyout: number;
  marketValue: number;
  quantity?: number;
};
export type PriceMap = Map<number, PricePoint>;

export const PROBABILITIES = {
  uncommonArmor: { dust: 0.75, essence: 0.2, shard: 0.05 },
  uncommonWeapon: { dust: 0.2, essence: 0.75, shard: 0.05 },
  rare: { shard: 0.995, crystal: 0.005 },
  epic: { crystal: 1 },
} as const;

type UncommonSlot = { dust: Yield; essence: Yield; shard: Yield };
type RareSlot = { shard: Yield; crystal?: Yield };
type EpicSlot = { crystal: Yield };

const getPrice = (prices: PriceMap, itemId: number, key: PriceKey): number => {
  const point = prices.get(itemId);
  if (!point) {
    return 0;
  }
  return point[key];
};

export const calculateUncommonArmorValue = (
  slot: UncommonSlot,
  prices: PriceMap,
  key: PriceKey,
): number =>
  PROBABILITIES.uncommonArmor.dust * slot.dust.avgQty * getPrice(prices, slot.dust.itemId, key) +
  PROBABILITIES.uncommonArmor.essence * slot.essence.avgQty * getPrice(prices, slot.essence.itemId, key) +
  PROBABILITIES.uncommonArmor.shard * slot.shard.avgQty * getPrice(prices, slot.shard.itemId, key);

export const calculateUncommonWeaponValue = (
  slot: UncommonSlot,
  prices: PriceMap,
  key: PriceKey,
): number =>
  PROBABILITIES.uncommonWeapon.dust * slot.dust.avgQty * getPrice(prices, slot.dust.itemId, key) +
  PROBABILITIES.uncommonWeapon.essence * slot.essence.avgQty * getPrice(prices, slot.essence.itemId, key) +
  PROBABILITIES.uncommonWeapon.shard * slot.shard.avgQty * getPrice(prices, slot.shard.itemId, key);

export const calculateRareValue = (slot: RareSlot, prices: PriceMap, key: PriceKey): number => {
  const shardValue = PROBABILITIES.rare.shard * slot.shard.avgQty * getPrice(prices, slot.shard.itemId, key);
  const crystalValue = slot.crystal
    ? PROBABILITIES.rare.crystal * slot.crystal.avgQty * getPrice(prices, slot.crystal.itemId, key)
    : 0;

  return shardValue + crystalValue;
};

export const calculateEpicValue = (slot: EpicSlot, prices: PriceMap, key: PriceKey): number =>
  PROBABILITIES.epic.crystal * slot.crystal.avgQty * getPrice(prices, slot.crystal.itemId, key);

export const calculateDEValue = (
  slot: UncommonSlot | RareSlot | EpicSlot,
  kind: "uncommonArmor" | "uncommonWeapon" | "rare" | "epic",
  prices: PriceMap,
  key: PriceKey,
): number => {
  if (kind === "uncommonArmor") {
    return calculateUncommonArmorValue(slot as UncommonSlot, prices, key);
  }
  if (kind === "uncommonWeapon") {
    return calculateUncommonWeaponValue(slot as UncommonSlot, prices, key);
  }
  if (kind === "rare") {
    return calculateRareValue(slot as RareSlot, prices, key);
  }
  return calculateEpicValue(slot as EpicSlot, prices, key);
};
