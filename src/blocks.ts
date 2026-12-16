import { RANK } from "./utils.ts";
import { renderSprite, spriteFor } from "./sprites.ts";

/**
 * Minecraft card styling per rank step (C,B,A,AA,AAA,S,SS,SSS), following the
 * inventory/advancement palette: background, border, header strip, title and XP
 * bar colours all upgrade together.
 */

export type FrameShape = "normal" | "goal" | "challenge";

export type Tier = {
  name: string;
  bg: string;
  border: string;
  borderW: number;
  header: string;
  title: string;
  bar: string;
  glint: boolean;
  frame: FrameShape;
};

const TIERS: Tier[] = [
  {
    name: "C",
    bg: "#1E1B18",
    border: "#6B4C23",
    borderW: 2,
    header: "#332412",
    title: "#A87A3A",
    bar: "#86602B",
    frame: "normal",
    glint: false,
  },
  {
    name: "B",
    bg: "#1E1E1E",
    border: "#7F7F7F",
    borderW: 2,
    header: "#333333",
    title: "#D8D8D8",
    bar: "#9E9E9E",
    frame: "normal",
    glint: false,
  },
  {
    name: "A",
    bg: "#142119",
    border: "#179C43",
    borderW: 2,
    header: "#1B3B26",
    title: "#41F384",
    bar: "#41F384",
    frame: "normal",
    glint: false,
  },
  {
    name: "AA",
    bg: "#211D14",
    border: "#D99B00",
    borderW: 3,
    header: "#3D3112",
    title: "#FFAA00",
    bar: "#FFAA00",
    frame: "goal",
    glint: false,
  },
  {
    name: "AAA",
    bg: "#142024",
    border: "#2CBAA8",
    borderW: 3,
    header: "#16383D",
    title: "#55FFFF",
    bar: "#55FFFF",
    frame: "goal",
    glint: false,
  },
  {
    name: "S",
    bg: "#1D1624",
    border: "#8E44AD",
    borderW: 3,
    header: "#321D42",
    title: "#D187FF",
    bar: "#B388FF",
    frame: "challenge",
    glint: true,
  },
  {
    name: "SS",
    bg: "#1A1618",
    border: "#594F53",
    borderW: 3,
    header: "#2E272A",
    title: "#FF5555",
    bar: "#FF5555",
    frame: "challenge",
    glint: true,
  },
  {
    name: "SSS",
    bg: "#181226",
    border: "#AA00AA",
    borderW: 3,
    header: "#2D164A",
    title: "#FF55FF",
    bar: "#AEEA00",
    frame: "challenge",
    glint: true,
  },
];

/** Rank → tier index: C=0, B=1, A=2, AA=3, AAA=4, S=5, SS=6, SSS=7. */
export function tierForRank(rank: string): Tier {
  if (rank === RANK.SECRET || rank === RANK.SSS) return TIERS[7];
  if (rank === RANK.SS) return TIERS[6];
  if (rank === RANK.S) return TIERS[5];
  if (rank === RANK.AAA) return TIERS[4];
  if (rank === RANK.AA) return TIERS[3];
  if (rank === RANK.A) return TIERS[2];
  if (rank === RANK.B) return TIERS[1];
  return TIERS[0]; // C and UNKNOWN
}

export function tierIndexFor(rank: string): number {
  return TIERS.indexOf(tierForRank(rank));
}

/** Category → item family, matched from the trophy title. */
export function categoryOf(title: string): string {
  if (/commit/i.test(title)) return "commits";
  if (/pull/i.test(title)) return "pullRequest";
  if (/issue/i.test(title)) return "issues";
  if (/repositor/i.test(title)) return "repositories";
  if (/star/i.test(title)) return "stars";
  if (/follower/i.test(title)) return "followers";
  if (/review/i.test(title)) return "reviews";
  if (/experience/i.test(title)) return "experience";
  if (/language/i.test(title)) return "multiLanguage";
  if (/long|account|ancient|og|joined/i.test(title)) return "longTime";
  return "repositories";
}

const ITEM_NAMES: Record<string, string[]> = {
  commits: [
    "Wooden Pickaxe",
    "Stone Pickaxe",
    "Iron Pickaxe",
    "Golden Pickaxe",
    "Diamond Pickaxe",
    "Redstone Repeater",
    "Netherite Pickaxe",
    "Command Block",
  ],
  pullRequest: [
    "Oak Boat",
    "Minecart",
    "Chest Minecart",
    "Furnace Minecart",
    "Hopper Minecart",
    "TNT Minecart",
    "Elytra",
    "Wind Charge",
  ],
  issues: [
    "Wooden Sword",
    "Stone Sword",
    "Iron Sword",
    "Crossbow",
    "Diamond Sword",
    "Trident",
    "Netherite Sword",
    "Mace",
  ],
  repositories: [
    "Bowl",
    "Bucket",
    "Bundle",
    "Filled Bundle",
    "Shulker Shell",
    "Nautilus Shell",
    "Heart of the Sea",
    "End Crystal",
  ],
  stars: [
    "Candle",
    "Lantern",
    "Soul Lantern",
    "Glowstone Dust",
    "Fire Charge",
    "Golden Apple",
    "Firework Star",
    "Nether Star",
  ],
  followers: [
    "Emerald",
    "Bell",
    "Goat Horn",
    "Name Tag",
    "Totem of Undying",
    "Creeper Banner",
    "Mojang Banner",
    "Sniffer Egg",
  ],
  reviews: [
    "Paper",
    "Book and Quill",
    "Spyglass",
    "Compass",
    "Clock",
    "Eye of Ender",
    "Trial Key",
    "Ominous Trial Key",
  ],
  experience: [
    "Glass Bottle",
    "Honey Bottle",
    "Glow Berries",
    "Brewing Stand",
    "Dragon's Breath",
    "Enchanted Book",
    "Knowledge Book",
    "Bottle o' Enchanting",
  ],
  multiLanguage: [
    "Brick",
    "Nether Brick",
    "Archer Pottery Sherd",
    "Explorer Pottery Sherd",
    "Rib Armor Trim",
    "Globe Banner",
    "Silence Armor Trim",
    "Netherite Upgrade",
  ],
  longTime: [
    "Bone",
    "Coal",
    "Copper Ingot",
    "Amethyst Shard",
    "Quartz",
    "Echo Shard",
    "Netherite Scrap",
    "Netherite Ingot",
  ],
};

export function itemNameFor(category: string, tierIndex: number): string {
  const list = ITEM_NAMES[category] ?? ITEM_NAMES.repositories;
  return list[tierIndex] ?? list[list.length - 1];
}

function px(x: number, y: number, w: number, h: number, fill: string): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
}

const INNER_SHADOW = "#2A3B1C";

type FrameGeometry = {
  /** Stroke centreline of the advancement frame. */
  path: string;
  width: number;
};

/**
 * Advancement frame geometry, inset from the panel edge so spikes and rounded
 * corners stay inside the viewBox. The inset also leaves a gap between
 * neighbouring panels, which used to share a single 0px seam.
 */
function frameGeometry(
  tier: Tier,
  panelSize: number,
  extraInset = 0,
): FrameGeometry {
  const s = panelSize / 110;
  const width = Math.max(2, tier.borderW * s);
  const pad = Math.max(3.5, panelSize * 0.036) + extraInset;
  const x0 = pad + width / 2;
  const y0 = x0;
  const x1 = panelSize - x0;
  const y1 = x1;
  const n = (v: number) => Number(v.toFixed(2));

  if (tier.frame === "goal") {
    // Rounded "goal" frame, with enough radius to read as curved at any size.
    const r = Math.min(14 * s, (x1 - x0) / 3);
    const path = [
      `M ${n(x0 + r)} ${n(y0)}`,
      `L ${n(x1 - r)} ${n(y0)}`,
      `Q ${n(x1)} ${n(y0)} ${n(x1)} ${n(y0 + r)}`,
      `L ${n(x1)} ${n(y1 - r)}`,
      `Q ${n(x1)} ${n(y1)} ${n(x1 - r)} ${n(y1)}`,
      `L ${n(x0 + r)} ${n(y1)}`,
      `Q ${n(x0)} ${n(y1)} ${n(x0)} ${n(y1 - r)}`,
      `L ${n(x0)} ${n(y0 + r)}`,
      `Q ${n(x0)} ${n(y0)} ${n(x0 + r)} ${n(y0)}`,
      "Z",
    ].join(" ");
    return { path, width };
  }

  if (tier.frame === "challenge") {
    // Spiked "challenge" frame: diagonal corners and a point at the centre of
    // the top and bottom edges, all inside the padded box.
    const bump = Math.max(4, panelSize * 0.05);
    const half = Math.max(4, panelSize * 0.045);
    const cut = Math.min(12 * s, panelSize * 0.11);
    const top = y0 + bump;
    const bottom = y1 - bump;
    const mid = panelSize / 2;
    const path = [
      `M ${n(x0 + cut)} ${n(top)}`,
      `L ${n(mid - half)} ${n(top)}`,
      `L ${n(mid)} ${n(y0)}`,
      `L ${n(mid + half)} ${n(top)}`,
      `L ${n(x1 - cut)} ${n(top)}`,
      `L ${n(x1)} ${n(y0 + cut)}`,
      `L ${n(x1)} ${n(y1 - cut)}`,
      `L ${n(x1 - cut)} ${n(bottom)}`,
      `L ${n(mid + half)} ${n(bottom)}`,
      `L ${n(mid)} ${n(y1)}`,
      `L ${n(mid - half)} ${n(bottom)}`,
      `L ${n(x0 + cut)} ${n(bottom)}`,
      `L ${n(x0)} ${n(y1 - cut)}`,
      `L ${n(x0)} ${n(y0 + cut)}`,
      "Z",
    ].join(" ");
    return { path, width };
  }

  const path = `M ${n(x0)} ${n(y0)} H ${n(x1)} V ${n(y1)} H ${n(x0)} Z`;
  return { path, width };
}

/**
 * Card body: tier background, a coloured header strip, and a Minecraft-style
 * bevel. Everything is clipped to the advancement frame, so the header can no
 * longer poke past diagonal spikes and corners.
 */
export function renderBlockPanel(
  panelSize: number,
  opts: { noBackground: boolean; tier: Tier },
  uid: string,
): string {
  if (opts.noBackground) return "";
  const tier = opts.tier;
  const u = panelSize / 16;
  const b = Math.max(2, panelSize * 0.018);
  const { path } = frameGeometry(tier, panelSize);
  const clip = `panel-clip-${uid}`;
  return `<defs>
    <clipPath id="${clip}"><path d="${path}"/></clipPath>
  </defs>
  <g clip-path="url(#${clip})" shape-rendering="crispEdges">
    ${px(0, 0, panelSize, panelSize, tier.bg)}
    ${px(0, 0, panelSize, 2.2 * u, tier.header)}
    ${px(0, 2.2 * u, panelSize, 0.3 * u, "#000000")}
    ${px(0, 0, panelSize, b, "#ffffff")}
    ${px(0, 0, b, panelSize, "#ffffff")}
    ${px(0, panelSize - b, panelSize, b, "#000000")}
    ${px(panelSize - b, 0, b, panelSize, "#000000")}
  </g>`;
}

/** Advancement frame outline (normal, goal, challenge) plus the S+ shimmer. */
export function renderFrame(
  tier: Tier,
  panelSize: number,
  noFrame: boolean,
  uid: string,
): string {
  if (noFrame) return "";
  const { path, width } = frameGeometry(tier, panelSize);
  let out = `<path d="${path}" fill="none" stroke="${tier.border}"
    stroke-width="${width}" stroke-linejoin="bevel"/>`;
  if (tier.glint) {
    const clip = `glint-clip-${uid}`;
    out += `
      <defs>
        <clipPath id="${clip}"><path d="${path}"/></clipPath>
        <linearGradient id="glint-${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="20%" stop-color="#AA00AA" stop-opacity="0"/>
          <stop offset="50%" stop-color="#AA00AA" stop-opacity="0.15"/>
          <stop offset="80%" stop-color="#AA00AA" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="${panelSize}" height="${panelSize}"
        fill="url(#glint-${uid})" clip-path="url(#${clip})"/>`;
  }
  // 1px inner bevel, just inside the coloured border: gives the slot the
  // raised 3D edge Minecraft's GUI frames have.
  const bevel = frameGeometry(tier, panelSize, width / 2 + 0.5);
  out +=
    `<path d="${bevel.path}" fill="none" stroke="#111111" stroke-width="1" stroke-linejoin="bevel"/>`;
  return out;
}

/** The category's exact Minecraft sprite for this tier. */
export function renderItemIcon(
  category: string,
  tierIndex: number,
  cx: number,
  cy: number,
  box: number,
): string {
  return renderSprite(spriteFor(category, tierIndex), cx, cy, box);
}

/** Segmented XP bar: 10 boxes, empty #2A3B1C, filled with the tier colour. */
export function renderBlockBar(
  id: string,
  percentage: number,
  color: string,
  x: number,
  y: number,
  width: number,
  height: number,
): string {
  const clamped = Math.max(0, Math.min(1, percentage));
  const segments = 10;
  const gap = 2;
  const sw = (width - gap * (segments - 1)) / segments;
  const filled = Math.round(clamped * segments);

  const cells = Array.from({ length: segments }, (_, i) => {
    const sx = x + i * (sw + gap);
    const on = i < filled;
    return `<rect x="${sx}" y="${y}" width="${sw}" height="${height}" rx="1" fill="${
      on ? color : INNER_SHADOW
    }"/>`;
  }).join("");

  return `
    <style>
    @keyframes ${id}bar { from { opacity: 0.25; } to { opacity: 1; } }
    #${id}-bar { animation: ${id}bar 0.8s steps(2) forwards; }
    @media (prefers-reduced-motion: reduce) { ${id}bar { animation: none; } }
    </style>
    <g id="${id}-bar" shape-rendering="crispEdges">${cells}</g>`;
}
