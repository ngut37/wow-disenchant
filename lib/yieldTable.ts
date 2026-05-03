import { MATERIAL_IDS } from '@/lib/itemIds';

/** Quantity range when this material drops; EV uses `expectedYieldQty`. */
export type Yield = { itemId: number; min: number; max: number };

/** Uniform integer quantity in \[min, max\] inclusive (WoW-style roll). */
export function expectedYieldQty(y: Pick<Yield, 'min' | 'max'>): number {
  return (y.min + y.max) / 2;
}

export type UncommonSlotYields = {
  dust: Yield;
  essence: Yield;
  shard: Yield;
};

export type RareYields = {
  shard: Yield;
  crystal?: Yield;
};

export type EpicYields = {
  crystal: Yield;
};

export type BracketYield = {
  bracket: string;
  uncommonArmor: UncommonSlotYields;
  uncommonWeapon: UncommonSlotYields;
  /** When false, uncommon armor/weapon never yield a shard; dust/essence odds sum to 100%. */
  hasUncommonShard?: boolean;
  /** Omitted when rare items in this bracket cannot be disenchanted (e.g. ilvl 5–10). */
  rare?: RareYields;
  epic?: EpicYields;
};

export const BRACKET_IDS = [
  '5-10',
  '11-15',
  '16-20',
  '21-25',
  '26-30',
  '31-35',
  '36-40',
  '41-45',
  '46-50',
  '51-55',
  '56-60',
  '57-63',
  '64-70',
] as const;

export type BracketId = (typeof BRACKET_IDS)[number];

/**
 * Canonical uncommon DE yields per bracket. Armor and weapon share the same
 * material min/max; only dust vs essence vs shard probabilities differ (`disenchant.ts`).
 */
export const UNCOMMON_YIELDS: Record<BracketId, UncommonSlotYields> = {
  '5-10': {
    dust: { itemId: MATERIAL_IDS.dust.strange, min: 1, max: 2 },
    essence: { itemId: MATERIAL_IDS.essence.lesserMagic, min: 1, max: 2 },
    shard: { itemId: MATERIAL_IDS.shard.smallGlimmering, min: 0, max: 0 },
  },
  '11-15': {
    dust: { itemId: MATERIAL_IDS.dust.strange, min: 2, max: 3 },
    essence: { itemId: MATERIAL_IDS.essence.greaterMagic, min: 1, max: 2 },
    shard: { itemId: MATERIAL_IDS.shard.smallGlimmering, min: 1, max: 1 },
  },
  '16-20': {
    dust: { itemId: MATERIAL_IDS.dust.strange, min: 4, max: 6 },
    essence: { itemId: MATERIAL_IDS.essence.lesserAstral, min: 1, max: 2 },
    shard: { itemId: MATERIAL_IDS.shard.smallGlimmering, min: 1, max: 1 },
  },
  '21-25': {
    dust: { itemId: MATERIAL_IDS.dust.soul, min: 1, max: 2 },
    essence: { itemId: MATERIAL_IDS.essence.greaterAstral, min: 1, max: 2 },
    shard: { itemId: MATERIAL_IDS.shard.largeGlimmering, min: 1, max: 1 },
  },
  '26-30': {
    dust: { itemId: MATERIAL_IDS.dust.soul, min: 2, max: 5 },
    essence: { itemId: MATERIAL_IDS.essence.lesserMystic, min: 1, max: 2 },
    shard: { itemId: MATERIAL_IDS.shard.smallGlowing, min: 1, max: 1 },
  },
  '31-35': {
    dust: { itemId: MATERIAL_IDS.dust.vision, min: 1, max: 2 },
    essence: { itemId: MATERIAL_IDS.essence.greaterMystic, min: 1, max: 2 },
    shard: { itemId: MATERIAL_IDS.shard.largeGlowing, min: 1, max: 1 },
  },
  '36-40': {
    dust: { itemId: MATERIAL_IDS.dust.vision, min: 2, max: 5 },
    essence: { itemId: MATERIAL_IDS.essence.lesserNether, min: 1, max: 2 },
    shard: { itemId: MATERIAL_IDS.shard.smallRadiant, min: 1, max: 1 },
  },
  '41-45': {
    dust: { itemId: MATERIAL_IDS.dust.dream, min: 1, max: 2 },
    essence: { itemId: MATERIAL_IDS.essence.greaterNether, min: 1, max: 2 },
    shard: { itemId: MATERIAL_IDS.shard.largeRadiant, min: 1, max: 1 },
  },
  '46-50': {
    dust: { itemId: MATERIAL_IDS.dust.dream, min: 2, max: 5 },
    essence: { itemId: MATERIAL_IDS.essence.lesserEternal, min: 1, max: 2 },
    shard: { itemId: MATERIAL_IDS.shard.smallBrilliant, min: 1, max: 1 },
  },
  '51-55': {
    dust: { itemId: MATERIAL_IDS.dust.illusion, min: 1, max: 2 },
    essence: { itemId: MATERIAL_IDS.essence.greaterEternal, min: 1, max: 2 },
    shard: { itemId: MATERIAL_IDS.shard.largeBrilliant, min: 1, max: 1 },
  },
  '56-60': {
    dust: { itemId: MATERIAL_IDS.dust.illusion, min: 2, max: 5 },
    essence: { itemId: MATERIAL_IDS.essence.greaterEternal, min: 2, max: 3 },
    shard: { itemId: MATERIAL_IDS.shard.largeBrilliant, min: 1, max: 1 },
  },
  '57-63': {
    dust: { itemId: MATERIAL_IDS.dust.arcane, min: 2, max: 3 },
    essence: { itemId: MATERIAL_IDS.essence.lesserPlanar, min: 2, max: 3 },
    shard: { itemId: MATERIAL_IDS.shard.smallPrismatic, min: 1, max: 1 },
  },
  '64-70': {
    dust: { itemId: MATERIAL_IDS.dust.arcane, min: 2, max: 5 },
    essence: { itemId: MATERIAL_IDS.essence.greaterPlanar, min: 1, max: 2 },
    shard: { itemId: MATERIAL_IDS.shard.largePrismatic, min: 1, max: 1 },
  },
};

/** Rare — omit a bracket entirely when rare gear cannot be DE’d at that ilvl. */
export const RARE_YIELDS: Partial<Record<BracketId, RareYields>> = {
  '11-15': {
    shard: { itemId: MATERIAL_IDS.shard.smallGlimmering, min: 1, max: 1 },
  },
  '16-20': {
    shard: { itemId: MATERIAL_IDS.shard.smallGlimmering, min: 1, max: 1 },
  },
  '21-25': {
    shard: { itemId: MATERIAL_IDS.shard.largeGlimmering, min: 1, max: 1 },
  },
  '26-30': {
    shard: { itemId: MATERIAL_IDS.shard.smallGlowing, min: 1, max: 1 },
  },
  '31-35': {
    shard: { itemId: MATERIAL_IDS.shard.largeGlowing, min: 1, max: 1 },
  },
  '36-40': {
    shard: { itemId: MATERIAL_IDS.shard.smallRadiant, min: 1, max: 1 },
  },
  '41-45': {
    shard: { itemId: MATERIAL_IDS.shard.largeRadiant, min: 1, max: 1 },
  },
  '46-50': {
    shard: { itemId: MATERIAL_IDS.shard.smallBrilliant, min: 1, max: 1 },
  },
  '51-55': {
    shard: { itemId: MATERIAL_IDS.shard.largeBrilliant, min: 1, max: 1 },
    crystal: { itemId: MATERIAL_IDS.crystal.nexus, min: 1, max: 1 },
  },
  '56-60': {
    shard: { itemId: MATERIAL_IDS.shard.largeBrilliant, min: 1, max: 1 },
    crystal: { itemId: MATERIAL_IDS.crystal.nexus, min: 1, max: 1 },
  },
  '57-63': {
    shard: { itemId: MATERIAL_IDS.shard.smallPrismatic, min: 1, max: 1 },
    crystal: { itemId: MATERIAL_IDS.crystal.void, min: 1, max: 1 },
  },
  '64-70': {
    shard: { itemId: MATERIAL_IDS.shard.largePrismatic, min: 1, max: 1 },
    crystal: { itemId: MATERIAL_IDS.crystal.void, min: 1, max: 1 },
  },
};

/** Epic — only brackets where epic DE is modeled. */
export const EPIC_YIELDS: Partial<Record<BracketId, EpicYields>> = {
  '51-55': { crystal: { itemId: MATERIAL_IDS.crystal.nexus, min: 1, max: 1 } },
  '56-60': { crystal: { itemId: MATERIAL_IDS.crystal.nexus, min: 1, max: 1 } },
  '57-63': { crystal: { itemId: MATERIAL_IDS.crystal.void, min: 1, max: 1 } },
  '64-70': { crystal: { itemId: MATERIAL_IDS.crystal.void, min: 1, max: 1 } },
};

const BRACKETS_WITHOUT_UNCOMMON_SHARD = new Set<BracketId>(['5-10']);

function buildBracketYield(bracket: BracketId): BracketYield {
  const rare = RARE_YIELDS[bracket];
  const epic = EPIC_YIELDS[bracket];

  const uncommon = UNCOMMON_YIELDS[bracket];

  return {
    bracket,
    uncommonArmor: uncommon,
    uncommonWeapon: uncommon,
    ...(BRACKETS_WITHOUT_UNCOMMON_SHARD.has(bracket)
      ? { hasUncommonShard: false as const }
      : {}),
    ...(rare !== undefined ? { rare } : {}),
    ...(epic !== undefined ? { epic } : {}),
  };
}

export const YIELD_TABLE: BracketYield[] = BRACKET_IDS.map(buildBracketYield);
