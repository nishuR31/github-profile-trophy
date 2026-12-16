/**
 * Pixel-art sprites extracted from the Minecraft item set and stored as dense
 * `<rect>` grids. Each category maps its eight rank steps (C,B,A,AA,AAA,S,SS,SSS)
 * to a real item slug; the drawing itself lives in `sprites/mc/`.
 */

import { REPO_SPRITES } from "./sprites/mc/index.ts";

export type SpriteSpec = {
  /** Slug into REPO_SPRITES (an extracted Minecraft item sprite). */
  repo: string;
};

/** Category → eight exact Minecraft sprites (C,B,A,AA,AAA,S,SS,SSS). */
export const TIER_SPRITES: Record<string, SpriteSpec[]> = {
  commits: [
    { repo: "WoodenPickaxe" },
    { repo: "StonePickaxe" },
    { repo: "IronPickaxe" },
    { repo: "GoldenPickaxe" },
    { repo: "DiamondPickaxe" },
    { repo: "Repeater" },
    { repo: "NetheritePickaxe" },
    { repo: "CommandBlockMinecart" },
  ],
  pullRequest: [
    { repo: "OakBoat" },
    { repo: "Minecart" },
    { repo: "ChestMinecart" },
    { repo: "FurnaceMinecart" },
    { repo: "HopperMinecart" },
    { repo: "TntMinecart" },
    { repo: "Elytra" },
    { repo: "WindCharge" },
  ],
  issues: [
    { repo: "WoodenSword" },
    { repo: "StoneSword" },
    { repo: "IronSword" },
    { repo: "CrossbowArrow" },
    { repo: "DiamondSword" },
    { repo: "Trident" },
    { repo: "NetheriteSword" },
    { repo: "Mace" },
  ],
  repositories: [
    { repo: "Bowl" },
    { repo: "Bucket" },
    { repo: "Bundle" },
    { repo: "BundleFilled" },
    { repo: "ShulkerShell" },
    { repo: "NautilusShell" },
    { repo: "HeartOfTheSea" },
    { repo: "EndCrystal" },
  ],
  stars: [
    { repo: "WhiteCandle" },
    { repo: "Lantern" },
    { repo: "SoulLantern" },
    { repo: "GlowstoneDust" },
    { repo: "FireCharge" },
    { repo: "GoldenApple" },
    { repo: "FireworkStar" },
    { repo: "NetherStar" },
  ],
  followers: [
    { repo: "Emerald" },
    { repo: "Bell" },
    { repo: "GoatHorn" },
    { repo: "NameTag" },
    { repo: "TotemOfUndying" },
    { repo: "CreeperBannerPattern" },
    { repo: "MojangBannerPattern" },
    { repo: "SnifferEgg" },
  ],
  reviews: [
    { repo: "Paper" },
    { repo: "WritableBook" },
    { repo: "Spyglass" },
    { repo: "Compass00" },
    { repo: "Clock00" },
    { repo: "EnderEye" },
    { repo: "TrialKey" },
    { repo: "OminousTrialKey" },
  ],
  experience: [
    { repo: "GlassBottle" },
    { repo: "HoneyBottle" },
    { repo: "GlowBerries" },
    { repo: "BrewingStand" },
    { repo: "DragonBreath" },
    { repo: "EnchantedBook" },
    { repo: "KnowledgeBook" },
    { repo: "ExperienceBottle" },
  ],
  multiLanguage: [
    { repo: "Brick" },
    { repo: "NetherBrick" },
    { repo: "ArcherPotterySherd" },
    { repo: "ExplorerPotterySherd" },
    { repo: "RibArmorTrimSmithingTemplate" },
    { repo: "GlobeBannerPattern" },
    { repo: "SilenceArmorTrimSmithingTemplate" },
    { repo: "NetheriteUpgradeSmithingTemplate" },
  ],
  longTime: [
    { repo: "Bone" },
    { repo: "Coal" },
    { repo: "CopperIngot" },
    { repo: "AmethystShard" },
    { repo: "Quartz" },
    { repo: "EchoShard" },
    { repo: "NetheriteScrap" },
    { repo: "NetheriteIngot" },
  ],
};

export function spriteFor(category: string, tierIndex: number): SpriteSpec {
  const list = TIER_SPRITES[category] ?? TIER_SPRITES.repositories;
  return list[Math.min(tierIndex, list.length - 1)];
}

/** Renders an extracted sprite centred on (cx, cy), scaled to a box. */
export function renderSprite(
  spec: SpriteSpec,
  cx: number,
  cy: number,
  box: number,
): string {
  const rects = REPO_SPRITES[spec.repo];
  if (!rects) return "";
  const left = cx - box / 2;
  const top = cy - box / 2;
  return `<g transform="translate(${left},${top}) scale(${
    box / 16
  })" shape-rendering="crispEdges">${rects}</g>`;
}
