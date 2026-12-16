import { assertEquals, test } from "../../test_deps.ts";
import { TrophyList } from "../trophy_list.ts";
import { UserInfo } from "../user_info.ts";

function makeUserInfo(overrides: {
  commits?: number;
  followers?: number;
  issues?: number;
  prs?: number;
  repos?: number;
  reviews?: number;
  languages?: string[];
  createdAt?: string;
} = {}): UserInfo {
  const createdAt = overrides.createdAt ?? "2020-01-01T00:00:00Z";
  return new UserInfo(
    {
      createdAt,
      contributionsCollection: {
        restrictedContributionsCount: 0,
        totalCommitContributions: overrides.commits ?? 1,
        totalPullRequestReviewContributions: overrides.reviews ?? 0,
      },
      organizations: { totalCount: 0 },
      followers: { totalCount: overrides.followers ?? 0 },
    },
    {
      openIssues: { totalCount: overrides.issues ?? 0 },
      closedIssues: { totalCount: 0 },
    },
    { pullRequests: { totalCount: overrides.prs ?? 0 } },
    {
      repositories: {
        totalCount: overrides.repos ?? 1,
        nodes: (overrides.languages ?? []).map((name) => ({
          languages: { nodes: [{ name }] },
          stargazerCount: 0,
          createdAt,
        })),
      },
    },
  );
}

// A user whose total stars land them at a specific rank, for rank tests.
function userWithStars(stars: number): UserInfo {
  return new UserInfo(
    {
      createdAt: "2010-01-01T00:00:00Z",
      contributionsCollection: {
        restrictedContributionsCount: 0,
        totalCommitContributions: 1,
        totalPullRequestReviewContributions: 0,
      },
      organizations: { totalCount: 0 },
      followers: { totalCount: 0 },
    },
    { openIssues: { totalCount: 0 }, closedIssues: { totalCount: 0 } },
    { pullRequests: { totalCount: 0 } },
    {
      repositories: {
        totalCount: 1,
        nodes: [
          {
            languages: { nodes: [] },
            stargazerCount: stars,
            createdAt: "2010-01-01T00:00:00Z",
          },
        ],
      },
    },
  );
}

function titles(list: TrophyList): string[] {
  return list.getArray.map((trophy) => trophy.title);
}

test("filterByTitles keeps only requested titles", () => {
  const list = new TrophyList(makeUserInfo());
  list.filterByTitles(["Stars", "Commits"]);
  assertEquals(titles(list), ["Stars", "Commits"]);
});

test("filterByExclusionTitles removes the excluded titles", () => {
  const list = new TrophyList(makeUserInfo());
  const before = titles(list).length;
  list.filterByExclusionTitles(["-Stars"]);
  const after = titles(list);
  assertEquals(after.length, before - 1);
  assertEquals(after.includes("Stars"), false);
});

test("filterByTitles matches aliases, not just the display title", () => {
  const list = new TrophyList(makeUserInfo());
  list.filterByTitles(["PR"]);
  assertEquals(titles(list), ["PullRequest"]);
});

test("filterByRanks includes only the given ranks", () => {
  const list = new TrophyList(userWithStars(100));
  list.filterByRanks(["A"]);
  for (const trophy of list.getArray) {
    assertEquals(trophy.rank, "A");
  }
});

test("filterByRanks with a -prefix excludes the given ranks", () => {
  const list = new TrophyList(userWithStars(100));
  list.filterByRanks(["-A"]);
  for (const trophy of list.getArray) {
    assertEquals(trophy.rank === "A", false);
  }
});

test("filterByHidden drops unreached secret trophies", () => {
  const list = new TrophyList(makeUserInfo());
  const before = list.length;
  list.filterByHidden();
  assertEquals(list.length < before, true);
  for (const trophy of list.getArray) {
    assertEquals(trophy.hidden ? trophy.rank !== "?" : true, true);
  }
});

test("sortByRank orders from SECRET through the lower ranks", () => {
  const list = new TrophyList(userWithStars(5000));
  list.filterByHidden();
  list.sortByRank();
  const order = ["SECRET", "SSS", "SS", "S", "AAA", "AA", "A", "B", "C", "?"];
  const ranks = list.getArray.map((trophy) => trophy.rank);
  for (let i = 1; i < ranks.length; i++) {
    assertEquals(
      order.indexOf(ranks[i - 1]) <= order.indexOf(ranks[i]),
      true,
    );
  }
});

test("filterByExclusionTitles matches aliases too", () => {
  // `title=-PR` must behave like `title=PR`; exclusion used to only check the
  // display title, so excluding an alias was a silent no-op.
  for (const alias of ["-PR", "-PullRequest", "-Pulls"]) {
    const list = new TrophyList(makeUserInfo());
    list.filterByExclusionTitles([alias]);
    assertEquals(
      titles(list).includes("PullRequest"),
      false,
      `${alias} should exclude PullRequest`,
    );
  }
});

test("filterByRanks applies includes and excludes together", () => {
  // A mixed list must apply the positive filter, not ignore it.
  const mixed = new TrophyList(userWithStars(200));
  mixed.filterByHidden();
  mixed.filterByRanks(["S", "-C"]);
  assertEquals(mixed.getArray.every((t) => t.rank === "S"), true);
  assertEquals(mixed.length > 0, true);
});

test("NaN scores never reach a trophy", () => {
  const list = new TrophyList(makeUserInfo());
  for (const trophy of list.getArray) {
    assertEquals(trophy.bottomMessage.includes("NaN"), false);
  }
});
