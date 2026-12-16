import { assertEquals, test } from "../../test_deps.ts";
import { UserInfo } from "../user_info.ts";

test("UserInfo calculates total stargazers", () => {
  const userInfo = new UserInfo(
    {
      createdAt: "2025-01-01T00:00:00Z",
      contributionsCollection: {
        restrictedContributionsCount: 0,
        totalCommitContributions: 0,
        totalPullRequestReviewContributions: 0,
      },
      organizations: { totalCount: 0 },
      followers: { totalCount: 0 },
    },
    {
      openIssues: { totalCount: 0 },
      closedIssues: { totalCount: 0 },
    },
    { pullRequests: { totalCount: 0 } },
    {
      repositories: {
        totalCount: 2,
        nodes: [
          {
            languages: { nodes: [] },
            stargazerCount: 3,
            createdAt: "2025-01-01T00:00:00Z",
          },
          {
            languages: { nodes: [] },
            stargazerCount: 5,
            createdAt: "2025-01-02T00:00:00Z",
          },
        ],
      },
    },
  );

  assertEquals(userInfo.totalStargazers, 8);
});

test("UserInfo tolerates invalid repository dates", () => {
  const userInfo = new UserInfo(
    {
      createdAt: "not-a-date",
      contributionsCollection: {
        restrictedContributionsCount: 0,
        totalCommitContributions: 5,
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
            stargazerCount: 0,
            createdAt: "garbage",
          },
        ],
      },
    },
  );
  assertEquals(Number.isNaN(userInfo.durationYear), false);
  assertEquals(Number.isNaN(userInfo.durationDays), false);
});

test("UserInfo tolerates null language and star fields", () => {
  const userInfo = new UserInfo(
    {
      createdAt: "2020-01-01T00:00:00Z",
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
            languages: null,
            stargazerCount: null,
            createdAt: "2020-01-01T00:00:00Z",
          },
        ],
      },
    },
  );
  assertEquals(userInfo.totalStargazers, 0);
  assertEquals(userInfo.languageCount, 0);
});
