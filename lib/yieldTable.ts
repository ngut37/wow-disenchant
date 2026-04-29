import { MATERIAL_IDS } from "@/lib/itemIds";

export type Yield = { itemId: number; avgQty: number };

export type BracketYield = {
  bracket: string;
  uncommonArmor: { dust: Yield; essence: Yield; shard: Yield };
  uncommonWeapon: { dust: Yield; essence: Yield; shard: Yield };
  rare: { shard: Yield; crystal?: Yield };
  epic?: { crystal: Yield };
};

const makeUncommon = (dust: Yield, essence: Yield, shard: Yield) => ({
  uncommonArmor: { dust, essence, shard },
  uncommonWeapon: { dust, essence, shard },
});

export const YIELD_TABLE: BracketYield[] = [
  {
    bracket: "5-10",
    ...makeUncommon(
      { itemId: MATERIAL_IDS.dust.strange, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.essence.lesserMagic, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.shard.smallGlimmering, avgQty: 1 },
    ),
    rare: { shard: { itemId: MATERIAL_IDS.shard.smallGlimmering, avgQty: 1 } },
  },
  {
    bracket: "11-15",
    ...makeUncommon(
      { itemId: MATERIAL_IDS.dust.strange, avgQty: 2.5 },
      { itemId: MATERIAL_IDS.essence.greaterMagic, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.shard.smallGlimmering, avgQty: 1 },
    ),
    rare: { shard: { itemId: MATERIAL_IDS.shard.smallGlimmering, avgQty: 1 } },
  },
  {
    bracket: "16-20",
    ...makeUncommon(
      { itemId: MATERIAL_IDS.dust.strange, avgQty: 5 },
      { itemId: MATERIAL_IDS.essence.lesserAstral, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.shard.smallGlimmering, avgQty: 1 },
    ),
    rare: { shard: { itemId: MATERIAL_IDS.shard.smallGlimmering, avgQty: 1 } },
  },
  {
    bracket: "21-25",
    ...makeUncommon(
      { itemId: MATERIAL_IDS.dust.soul, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.essence.greaterAstral, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.shard.largeGlimmering, avgQty: 1 },
    ),
    rare: { shard: { itemId: MATERIAL_IDS.shard.largeGlimmering, avgQty: 1 } },
  },
  {
    bracket: "26-30",
    ...makeUncommon(
      { itemId: MATERIAL_IDS.dust.soul, avgQty: 2.5 },
      { itemId: MATERIAL_IDS.essence.lesserMystic, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.shard.smallGlowing, avgQty: 1 },
    ),
    rare: { shard: { itemId: MATERIAL_IDS.shard.smallGlowing, avgQty: 1 } },
  },
  {
    bracket: "31-35",
    ...makeUncommon(
      { itemId: MATERIAL_IDS.dust.vision, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.essence.greaterMystic, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.shard.largeGlowing, avgQty: 1 },
    ),
    rare: { shard: { itemId: MATERIAL_IDS.shard.largeGlowing, avgQty: 1 } },
  },
  {
    bracket: "36-40",
    ...makeUncommon(
      { itemId: MATERIAL_IDS.dust.vision, avgQty: 2.5 },
      { itemId: MATERIAL_IDS.essence.lesserNether, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.shard.smallRadiant, avgQty: 1 },
    ),
    rare: { shard: { itemId: MATERIAL_IDS.shard.smallRadiant, avgQty: 1 } },
  },
  {
    bracket: "41-45",
    ...makeUncommon(
      { itemId: MATERIAL_IDS.dust.dream, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.essence.greaterNether, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.shard.largeRadiant, avgQty: 1 },
    ),
    rare: { shard: { itemId: MATERIAL_IDS.shard.largeRadiant, avgQty: 1 } },
  },
  {
    bracket: "46-50",
    ...makeUncommon(
      { itemId: MATERIAL_IDS.dust.dream, avgQty: 2.5 },
      { itemId: MATERIAL_IDS.essence.lesserEternal, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.shard.smallBrilliant, avgQty: 1 },
    ),
    rare: { shard: { itemId: MATERIAL_IDS.shard.smallBrilliant, avgQty: 1 } },
  },
  {
    bracket: "51-55",
    ...makeUncommon(
      { itemId: MATERIAL_IDS.dust.illusion, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.essence.greaterEternal, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.shard.largeBrilliant, avgQty: 1 },
    ),
    rare: {
      shard: { itemId: MATERIAL_IDS.shard.largeBrilliant, avgQty: 1 },
      crystal: { itemId: MATERIAL_IDS.crystal.nexus, avgQty: 1 },
    },
    epic: { crystal: { itemId: MATERIAL_IDS.crystal.nexus, avgQty: 1 } },
  },
  {
    bracket: "56-60",
    ...makeUncommon(
      { itemId: MATERIAL_IDS.dust.illusion, avgQty: 2.5 },
      { itemId: MATERIAL_IDS.essence.greaterEternal, avgQty: 2 },
      { itemId: MATERIAL_IDS.shard.largeBrilliant, avgQty: 1 },
    ),
    rare: {
      shard: { itemId: MATERIAL_IDS.shard.largeBrilliant, avgQty: 1 },
      crystal: { itemId: MATERIAL_IDS.crystal.nexus, avgQty: 1 },
    },
    epic: { crystal: { itemId: MATERIAL_IDS.crystal.nexus, avgQty: 1 } },
  },
  {
    bracket: "57-63",
    ...makeUncommon(
      { itemId: MATERIAL_IDS.dust.arcane, avgQty: 2 },
      { itemId: MATERIAL_IDS.essence.lesserPlanar, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.shard.smallPrismatic, avgQty: 1 },
    ),
    rare: {
      shard: { itemId: MATERIAL_IDS.shard.smallPrismatic, avgQty: 1 },
      crystal: { itemId: MATERIAL_IDS.crystal.void, avgQty: 1 },
    },
    epic: { crystal: { itemId: MATERIAL_IDS.crystal.void, avgQty: 1 } },
  },
  {
    bracket: "64-70",
    ...makeUncommon(
      { itemId: MATERIAL_IDS.dust.arcane, avgQty: 3.5 },
      { itemId: MATERIAL_IDS.essence.greaterPlanar, avgQty: 1.5 },
      { itemId: MATERIAL_IDS.shard.largePrismatic, avgQty: 1 },
    ),
    rare: {
      shard: { itemId: MATERIAL_IDS.shard.largePrismatic, avgQty: 1 },
      crystal: { itemId: MATERIAL_IDS.crystal.void, avgQty: 1 },
    },
    epic: { crystal: { itemId: MATERIAL_IDS.crystal.void, avgQty: 1 } },
  },
];
