type Language = { name: string };
type Repository = {
  languages: { nodes: Language[] } | null;
  stargazerCount: number | null;
  createdAt: string | null;
};
export type GitHubUserRepository = {
  repositories: {
    totalCount: number;
    nodes: Repository[];
  };
};

export type GitHubUserIssue = {
  openIssues: {
    totalCount: number;
  };
  closedIssues: {
    totalCount: number;
  };
};

export type GitHubUserPullRequest = {
  pullRequests: {
    totalCount: number;
  };
};

export type GitHubUserActivity = {
  createdAt: string;
  contributionsCollection: {
    totalCommitContributions: number;
    restrictedContributionsCount: number;
    totalPullRequestReviewContributions: number;
  };
  organizations: {
    totalCount: number;
  };
  followers: {
    totalCount: number;
  };
};

export type GitHubUserAll =
  & GitHubUserActivity
  & GitHubUserIssue
  & GitHubUserPullRequest
  & GitHubUserRepository;
export class UserInfo {
  public readonly totalCommits: number;
  public readonly totalFollowers: number;
  public readonly totalIssues: number;
  public readonly totalOrganizations: number;
  public readonly totalPullRequests: number;
  public readonly totalReviews: number;
  public readonly totalStargazers: number;
  public readonly totalRepositories: number;
  public readonly languageCount: number;
  public readonly durationYear: number;
  public readonly durationDays: number;
  public readonly ancientAccount: number;
  public readonly joined2020: number;
  public readonly ogAccount: number;

  static fromCombined(data: GitHubUserAll): UserInfo {
    return new UserInfo(data, data, data, data);
  }

  constructor(
    userActivity: GitHubUserActivity,
    userIssue: GitHubUserIssue,
    userPullRequest: GitHubUserPullRequest,
    userRepository: GitHubUserRepository,
  ) {
    const totalCommits =
      userActivity.contributionsCollection.restrictedContributionsCount +
      userActivity.contributionsCollection.totalCommitContributions;
    // GitHub can return null for fields it could not resolve; default them to
    // zero rather than letting null coerce to NaN (and then "NaNpt").
    const totalStargazers = userRepository.repositories.nodes.reduce(
      (prev: number, node: Repository) => {
        return prev + (node.stargazerCount ?? 0);
      },
      0,
    );

    const languages = new Set<string>();
    userRepository.repositories.nodes.forEach((node: Repository) => {
      // `languages` is null for repositories GitHub cannot introspect.
      if (node.languages?.nodes != undefined) {
        node.languages.nodes.forEach((language: Language) => {
          if (language?.name != undefined) {
            languages.add(language.name);
          }
        });
      }
    });

    // Find the earliest valid repository creation date, falling back to the
    // account creation date. Invalid dates must be skipped: they used to make
    // the duration NaN.
    const parsedAccount = new Date(userActivity.createdAt).getTime();
    let earliestRepoTime = Number.isNaN(parsedAccount)
      ? Date.now()
      : parsedAccount;
    for (const node of userRepository.repositories.nodes) {
      if (!node.createdAt) continue;
      const time = new Date(node.createdAt).getTime();
      if (!Number.isNaN(time) && time < earliestRepoTime) {
        earliestRepoTime = time;
      }
    }
    const earliestRepoDate = new Date(earliestRepoTime);

    const durationTime = Math.max(0, Date.now() - earliestRepoTime);
    const durationYear = new Date(durationTime).getUTCFullYear() - 1970;
    const durationDays = Math.floor(
      durationTime / (1000 * 60 * 60 * 24) / 100,
    );
    const earliestYear = earliestRepoDate.getUTCFullYear();
    const ancientAccount = earliestYear <= 2010 ? 1 : 0;
    const joined2020 = earliestYear === 2020 ? 1 : 0;
    const ogAccount = earliestYear <= 2008 ? 1 : 0;

    this.totalCommits = totalCommits;
    this.totalFollowers = userActivity.followers.totalCount;
    this.totalIssues = userIssue.openIssues.totalCount +
      userIssue.closedIssues.totalCount;
    this.totalOrganizations = userActivity.organizations.totalCount;
    this.totalPullRequests = userPullRequest.pullRequests.totalCount;
    this.totalReviews =
      userActivity.contributionsCollection.totalPullRequestReviewContributions;
    this.totalStargazers = totalStargazers;
    this.totalRepositories = userRepository.repositories.totalCount;
    this.languageCount = languages.size;
    this.durationYear = durationYear;
    this.durationDays = durationDays;
    this.ancientAccount = ancientAccount;
    this.joined2020 = joined2020;
    this.ogAccount = ogAccount;
  }
}
