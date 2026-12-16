import { ServiceError } from "../Types/index.ts";
import type {
  GitHubUserActivity,
  GitHubUserAll,
  GitHubUserIssue,
  GitHubUserPullRequest,
  GitHubUserRepository,
  UserInfo,
} from "../user_info.ts";

export abstract class GithubRepository {
  abstract requestUserInfo(username: string): Promise<UserInfo | ServiceError>;
  abstract requestUserAll(
    username: string,
  ): Promise<GitHubUserAll | ServiceError>;
  abstract requestUserActivity(
    username: string,
  ): Promise<GitHubUserActivity | ServiceError>;
  abstract requestUserIssue(
    username: string,
  ): Promise<GitHubUserIssue | ServiceError>;
  abstract requestUserPullRequest(
    username: string,
  ): Promise<GitHubUserPullRequest | ServiceError>;
  abstract requestUserRepository(
    username: string,
  ): Promise<GitHubUserRepository | ServiceError>;
}

export class GithubRepositoryService {
  public repository: GithubRepository;

  constructor(repository: GithubRepository) {
    this.repository = repository;
  }
}
