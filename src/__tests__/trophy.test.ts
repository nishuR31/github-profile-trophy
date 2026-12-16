import { assertEquals, test } from "../../test_deps.ts";
import { TotalCommitTrophy } from "../trophy.ts";
import { COLORS } from "../theme.ts";

test("Trophy picks the highest rank whose threshold is met", () => {
  // Commits thresholds: C=1 B=10 A=100 AA=200 AAA=500 S=1000 SS=2000 SSS=4000
  assertEquals(new TotalCommitTrophy(0).rank, "?");
  assertEquals(new TotalCommitTrophy(1).rank, "C");
  assertEquals(new TotalCommitTrophy(99).rank, "B");
  assertEquals(new TotalCommitTrophy(100).rank, "A");
  assertEquals(new TotalCommitTrophy(1999).rank, "S");
  assertEquals(new TotalCommitTrophy(4000).rank, "SSS");
  assertEquals(new TotalCommitTrophy(999999).rank, "SSS");
});

test("Trophy reports the rank message and score", () => {
  const trophy = new TotalCommitTrophy(100);
  assertEquals(trophy.topMessage, "High Committer");
  assertEquals(trophy.bottomMessage, "100pt");
});

test("Trophy progress bar grows toward the next rank", () => {
  const filledOf = (score: number) => {
    const svg = new TotalCommitTrophy(score).render(COLORS.minecraft);
    // The XP bar is 10 segments; empty ones use the shared #2A3B1C colour.
    const group = svg.match(/id="[^"]*-bar"[^>]*>([\s\S]*?)<\/g>/)?.[1] ?? "";
    const segments = (group.match(/rx="1"/g) ?? []).length;
    const empty = (group.match(/#2A3B1C/g) ?? []).length;
    return segments - empty;
  };
  const atThreshold = filledOf(100); // just hit A
  const midway = filledOf(150); // halfway to AA
  const atTop = filledOf(4000); // SSS, full bar
  assertEquals(atThreshold < midway, true);
  assertEquals(midway < atTop, true);
  assertEquals(atTop > 0, true);
});

test("Trophy escapes untrusted score text", () => {
  const trophy = new TotalCommitTrophy(100);
  trophy.title = "<script>alert(1)</script>";
  const svg = trophy.render(COLORS.minecraft);
  assertEquals(svg.includes("<script>"), false);
  assertEquals(svg.includes("&lt;script&gt;"), true);
});

test("Trophy truncates an over-long title", () => {
  const trophy = new TotalCommitTrophy(100);
  trophy.title = "A".repeat(200);
  const svg = trophy.render(COLORS.minecraft);
  assertEquals(svg.includes("…"), true);
});
