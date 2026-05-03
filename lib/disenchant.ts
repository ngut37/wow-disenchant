import type { PriceKey } from "@/lib/itemIds";
import { expectedYieldQty, type Yield } from "@/lib/yieldTable";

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

export type UncommonOutcomeProbs = {
  dust: number;
  essence: number;
  shard: number;
};

export const getUncommonArmorProbabilities = (hasShard: boolean): UncommonOutcomeProbs => {
  if (hasShard) {
    return { ...PROBABILITIES.uncommonArmor };
  }
  const base = PROBABILITIES.uncommonArmor.dust + PROBABILITIES.uncommonArmor.essence;
  return {
    dust: PROBABILITIES.uncommonArmor.dust / base,
    essence: PROBABILITIES.uncommonArmor.essence / base,
    shard: 0,
  };
};

export const getUncommonWeaponProbabilities = (hasShard: boolean): UncommonOutcomeProbs => {
  if (hasShard) {
    return { ...PROBABILITIES.uncommonWeapon };
  }
  const base = PROBABILITIES.uncommonWeapon.dust + PROBABILITIES.uncommonWeapon.essence;
  return {
    dust: PROBABILITIES.uncommonWeapon.dust / base,
    essence: PROBABILITIES.uncommonWeapon.essence / base,
    shard: 0,
  };
};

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
  hasShard = true,
): number => {
  const p = getUncommonArmorProbabilities(hasShard);
  return (
    p.dust * expectedYieldQty(slot.dust) * getPrice(prices, slot.dust.itemId, key) +
    p.essence * expectedYieldQty(slot.essence) * getPrice(prices, slot.essence.itemId, key) +
    p.shard * expectedYieldQty(slot.shard) * getPrice(prices, slot.shard.itemId, key)
  );
};

export const calculateUncommonWeaponValue = (
  slot: UncommonSlot,
  prices: PriceMap,
  key: PriceKey,
  hasShard = true,
): number => {
  const p = getUncommonWeaponProbabilities(hasShard);
  return (
    p.dust * expectedYieldQty(slot.dust) * getPrice(prices, slot.dust.itemId, key) +
    p.essence * expectedYieldQty(slot.essence) * getPrice(prices, slot.essence.itemId, key) +
    p.shard * expectedYieldQty(slot.shard) * getPrice(prices, slot.shard.itemId, key)
  );
};

export const calculateRareValue = (slot: RareSlot, prices: PriceMap, key: PriceKey): number => {
  const shardValue =
    PROBABILITIES.rare.shard * expectedYieldQty(slot.shard) * getPrice(prices, slot.shard.itemId, key);
  const crystalValue = slot.crystal
    ? PROBABILITIES.rare.crystal * expectedYieldQty(slot.crystal) * getPrice(prices, slot.crystal.itemId, key)
    : 0;

  return shardValue + crystalValue;
};

export const calculateEpicValue = (slot: EpicSlot, prices: PriceMap, key: PriceKey): number =>
  PROBABILITIES.epic.crystal * expectedYieldQty(slot.crystal) * getPrice(prices, slot.crystal.itemId, key);

export const calculateDEValue = (
  slot: UncommonSlot | RareSlot | EpicSlot,
  kind: "uncommonArmor" | "uncommonWeapon" | "rare" | "epic",
  prices: PriceMap,
  key: PriceKey,
  hasUncommonShard = true,
): number => {
  if (kind === "uncommonArmor") {
    return calculateUncommonArmorValue(slot as UncommonSlot, prices, key, hasUncommonShard);
  }
  if (kind === "uncommonWeapon") {
    return calculateUncommonWeaponValue(slot as UncommonSlot, prices, key, hasUncommonShard);
  }
  if (kind === "rare") {
    return calculateRareValue(slot as RareSlot, prices, key);
  }
  return calculateEpicValue(slot as EpicSlot, prices, key);
};
