type Rarity = "Common" | "Uncommon" | "Rare" | "Epic";

const rarityColor: Record<Rarity, string> = {
  Common: "#ffffff",
  Uncommon: "#1eff00",
  Rare: "#0070dd",
  Epic: "#a335ee",
};

type RarityBadgeProps = {
  rarity: Rarity;
};

export const RarityBadge = ({ rarity }: RarityBadgeProps) => (
  <span
    className="inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold"
    style={{ borderColor: rarityColor[rarity], color: rarityColor[rarity] }}
  >
    {rarity}
  </span>
);
