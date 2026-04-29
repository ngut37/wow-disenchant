export const MATERIAL_IDS = {
  dust: {
    strange: 10940,
    soul: 11083,
    vision: 11137,
    dream: 11176,
    illusion: 16204,
    arcane: 22445,
  },
  essence: {
    lesserMagic: 10938,
    greaterMagic: 10939,
    lesserAstral: 10998,
    greaterAstral: 11082,
    lesserMystic: 11134,
    greaterMystic: 11135,
    lesserNether: 11174,
    greaterNether: 11175,
    lesserEternal: 16202,
    greaterEternal: 16203,
    lesserPlanar: 22447,
    greaterPlanar: 22446,
  },
  shard: {
    smallGlimmering: 10978,
    largeGlimmering: 11084,
    smallGlowing: 11138,
    largeGlowing: 11139,
    smallRadiant: 11177,
    largeRadiant: 11178,
    smallBrilliant: 14343,
    largeBrilliant: 14344,
    nexus: 20725,
    smallPrismatic: 22448,
    largePrismatic: 22449,
  },
  crystal: {
    nexus: 20725,
    void: 22450,
  },
} as const;

export type PriceKey = "minBuyout" | "marketValue";
