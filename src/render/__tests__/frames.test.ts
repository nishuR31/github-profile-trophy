import { assert, test } from "../../../test_deps.ts";
import { renderBlockPanel, renderFrame, tierForRank } from "../../blocks.ts";
import { spriteFor } from "../../sprites.ts";

const PANEL = 110;

function pathCoords(svg: string): number[] {
  const path = svg.match(/<path d="([^"]+)"/)![1];
  return [...path.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
}

test("advanced frame shapes map to the right tier", () => {
  const normal = renderFrame(tierForRank("B"), PANEL, false, "n");
  assert(normal.includes(" H "), "B should be a square normal frame");

  const goal = renderFrame(tierForRank("AAA"), PANEL, false, "g");
  assert(goal.includes(" Q "), "AAA should be a rounded goal frame");

  const challenge = renderFrame(tierForRank("SSS"), PANEL, false, "c");
  assert(challenge.includes("M 17.46 10.96"), "SSS should be a spiked frame");
});

test("frame ink stays inside the panel with room to breathe", () => {
  for (const rank of ["C", "B", "A", "AA", "AAA", "S", "SS", "SSS"]) {
    const tier = tierForRank(rank);
    const svg = renderFrame(tier, PANEL, false, `t-${rank}`);
    const width = Number(svg.match(/stroke-width="([\d.]+)"/)![1]);
    const coords = pathCoords(svg);
    const min = Math.min(...coords);
    const max = Math.max(...coords);
    const inset = min - width / 2;
    assert(
      inset >= 3,
      `${rank} frame is only ${inset.toFixed(2)}px from the edge`,
    );
    assert(
      max + width / 2 <= PANEL - 3,
      `${rank} frame reaches ${max + width / 2}px in a ${PANEL}px panel`,
    );
    // Two adjacent panels leave at least a 6px gap between their frames.
    assert(inset * 2 >= 6, `${rank} panels would touch or overlap`);
  }
});

test("panel header is clipped to the advancement shape", () => {
  const tier = tierForRank("SSS");
  const svg = renderBlockPanel(PANEL, { noBackground: false, tier }, "u");
  assert(svg.includes("clipPath"), "challenge panel should define a clip");
  assert(
    svg.includes('clip-path="url(#panel-clip-u)"'),
    "panel body should be clipped to the frame",
  );
});

test("every frame has a 1px inner bevel", () => {
  for (const rank of ["C", "AA", "SSS"]) {
    const svg = renderFrame(tierForRank(rank), PANEL, false, `b-${rank}`);
    assert(
      svg.includes('stroke="#111111" stroke-width="1"'),
      `${rank} frame is missing its inner bevel`,
    );
  }
});

test("MultiLanguage's top tier uses a distinct template sprite", () => {
  const sprite = spriteFor("multiLanguage", 7);
  assert(sprite.repo === "NetheriteUpgradeSmithingTemplate", "SSS sprite");
  assert(
    spriteFor("multiLanguage", 5).repo === "GlobeBannerPattern",
    "Globe Banner should move to the mid tier, not disappear",
  );
});
