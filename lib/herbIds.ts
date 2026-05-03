export type Herb = { id: number; name: string };

/** User order through Icecap; Sorrowmoss omitted (same id as Plaguebloom). */
export const CLASSIC_HERBS: Herb[] = [
  { id: 2447, name: "Peacebloom" },
  { id: 765, name: "Silverleaf" },
  { id: 2449, name: "Earthroot" },
  { id: 785, name: "Mageroyal" },
  { id: 2450, name: "Briarthorn" },
  { id: 3820, name: "Stranglekelp" },
  { id: 2453, name: "Bruiseweed" },
  { id: 3355, name: "Wild Steelbloom" },
  { id: 3356, name: "Kingsblood" },
  { id: 3357, name: "Liferoot" },
  { id: 3818, name: "Fadeleaf" },
  { id: 3821, name: "Goldthorn" },
  { id: 3358, name: "Khadgar's Whisker" },
  { id: 3819, name: "Wintersbite" },
  { id: 4625, name: "Firebloom" },
  { id: 8831, name: "Purple Lotus" },
  { id: 8836, name: "Arthas' Tears" },
  { id: 8838, name: "Sungrass" },
  { id: 8839, name: "Blindweed" },
  { id: 8845, name: "Ghost Mushroom" },
  { id: 8846, name: "Gromsblood" },
  { id: 13464, name: "Golden Sansam" },
  { id: 13463, name: "Dreamfoil" },
  { id: 13465, name: "Mountain Silversage" },
  { id: 13466, name: "Plaguebloom" },
  { id: 13467, name: "Icecap" },
];

/** User order from Felweed onward. */
export const TBC_HERBS: Herb[] = [
  { id: 22785, name: "Felweed" },
  { id: 22786, name: "Dreaming Glory" },
  { id: 22789, name: "Terocone" },
  { id: 22790, name: "Ancient Lichen" },
  { id: 22791, name: "Netherbloom" },
  { id: 22792, name: "Nightmare Vine" },
  { id: 22793, name: "Mana Thistle" },
];

export const HERB_NAMES: Record<number, string> = [...CLASSIC_HERBS, ...TBC_HERBS].reduce(
  (acc, herb) => {
    acc[herb.id] = herb.name;
    return acc;
  },
  {} as Record<number, string>,
);
