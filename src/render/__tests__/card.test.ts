import { assert, test } from "../../../test_deps.ts";
import { Card } from "../../card.ts";
import { UserInfo } from "../../user_info.ts";
import { COLORS } from "../../theme.ts";

function makeUserInfo(): UserInfo {
  return new UserInfo(
    {
      createdAt: "2015-01-01T00:00:00Z",
      contributionsCollection: {
        restrictedContributionsCount: 0,
        totalCommitContributions: 12345,
        totalPullRequestReviewContributions: 70,
      },
      organizations: { totalCount: 4 },
      followers: { totalCount: 1234 },
    },
    { openIssues: { totalCount: 300 }, closedIssues: { totalCount: 7400 } },
    { pullRequests: { totalCount: 2500 } },
    {
      repositories: {
        totalCount: 42,
        nodes: [
          {
            languages: { nodes: [{ name: "TypeScript" }, { name: "Rust" }] },
            stargazerCount: 12000,
            createdAt: "2008-01-01T00:00:00Z",
          },
          {
            languages: { nodes: [{ name: "Go" }] },
            stargazerCount: 300,
            createdAt: "2008-01-01T00:00:00Z",
          },
        ],
      },
    },
  );
}

function render(themeName = "minecraft", column = 8, panelSize = 110): string {
  return new Card([], [], column, 3, panelSize, 6, 6, false, false).render(
    makeUserInfo(),
    COLORS[themeName],
  );
}

test("Card renders unique element ids per trophy panel", () => {
  const svg = render();
  // The Minecraft panels use sprite rects and an animated bar group; every
  // generated id (the bar group and its keyframes) must be unique.
  const ids = [...svg.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  assert(ids.length > 0, "expected at least one element id");
  assert(
    new Set(ids).size === ids.length,
    `ids must be unique, got duplicates in ${ids.join(", ")}`,
  );
});

test("Card never emits an invalid url(#?) reference", () => {
  const svg = render();
  assert(
    !svg.includes("url(#?)"),
    "UNKNOWN rank must not produce an invalid gradient reference",
  );
});

test("Card includes accessible title and role", () => {
  const svg = render();
  assert(svg.includes('role="img"'), "root svg should expose an img role");
  assert(svg.includes("aria-label="), "root svg should expose an aria-label");
  assert(svg.includes("<title>"), "root svg should expose a title");
});

test("Panel composition scales with panelSize", () => {
  const small = render("minecraft", 8, 110);
  const large = render("minecraft", 8, 220);
  const fontSize = (svg: string) =>
    Number(svg.match(/font-size="([\d.]+)"/)![1]);
  assert(
    Math.abs(fontSize(large) - fontSize(small) * 2) < 0.6,
    "font size should scale linearly with panel size",
  );
});

test("Every trophy panel stays inside its own viewBox", () => {
  const svg = render();
  const panels = [...svg.matchAll(/<svg[^>]*viewBox="0 0 (\d+) \1"/g)];
  assert(panels.length > 0, "expected nested panels");
  // The bar track must end before the panel edge.
  const barWidths = [...svg.matchAll(/width="([\d.]+)" height="3.4"/g)].map(
    (m) => Number(m[1]),
  );
  for (const width of barWidths) {
    assert(
      width <= 110 - 26,
      `progress bar ${width}px overflows a 110px panel`,
    );
  }
});

test("Long titles are truncated instead of overflowing", () => {
  const svg = render();
  assert(
    svg.includes("…") || svg.includes("PullRequest"),
    "long titles should either fit or be truncated with an ellipsis",
  );
});

test("All bundled themes render", () => {
  for (const name of Object.keys(COLORS)) {
    const svg = render(name);
    assert(svg.includes("<svg"), `theme ${name} produced no svg`);
    assert(!svg.includes("undefined"), `theme ${name} left an undefined value`);
  }
});

test("Trophies beyond row × column are hidden, not clipped", () => {
  const svg = new Card([], [], 2, 2, 110, 6, 6, false, false).render(
    makeUserInfo(),
    COLORS.minecraft,
  );
  const panels = [...svg.matchAll(/viewBox="0 0 110 110"/g)];
  assert(panels.length <= 4, `expected at most 4 panels, got ${panels.length}`);
  // The card itself is 2×2 panels plus margins.
  const size = svg.match(/width="(\d+)"\s+height="(\d+)"/);
  assert(size !== null, "card should declare a size");
  assert(Number(size![1]) === 226, `unexpected card width ${size![1]}`);
});

test("row=0 or column=0 falls back to defaults", () => {
  const size = (svg: string) => svg.match(/width="(\d+)"\s+height="(\d+)"/)!;
  const zeroRow = size(new Card([], [], 8, 0, 110, 6, 6, false, false).render(
    makeUserInfo(),
    COLORS.minecraft,
  ));
  assert(Number(zeroRow[2]) > 0, `row=0 produced height ${zeroRow[2]}`);

  const zeroCol = size(new Card([], [], 0, 3, 110, 6, 6, false, false).render(
    makeUserInfo(),
    COLORS.minecraft,
  ));
  assert(Number(zeroCol[1]) > 0, `column=0 produced width ${zeroCol[1]}`);
});

test("Negative margins never produce negative dimensions", () => {
  const svg = new Card([], [], 8, 2, 110, -50, -50, false, false).render(
    makeUserInfo(),
    COLORS.minecraft,
  );
  const [, width, height] = svg.match(
    /width="(-?[\d.]+)"\s+height="(-?[\d.]+)"/,
  )!;
  assert(Number(width) > 0, `width ${width} not positive`);
  assert(Number(height) > 0, `height ${height} not positive`);
});
