import { GithubRepository } from "../Repository/GithubRepository.ts";
import {
  type GitHubUserActivity,
  type GitHubUserAll,
  type GitHubUserIssue,
  type GitHubUserPullRequest,
  type GitHubUserRepository,
  UserInfo,
} from "../user_info.ts";
import {
  queryUserActivity,
  queryUserAll,
  queryUserIssue,
  queryUserPullRequest,
  queryUserRepository,
} from "../Schemas/index.ts";
import { Retry } from "../Helpers/Retry.ts";
import { getEnv } from "../runtime/env.ts";
import { CONSTANTS } from "../utils.ts";
import { EServiceKindError, ServiceError } from "../Types/index.ts";
import { Logger } from "../Helpers/Logger.ts";
import { requestGithubData } from "./request.ts";

// Only tokens that were actually configured. GitHub tokens are optional, and an
// unset one used to be tried as `bearer undefined`: GitHub answers 401 "Bad
// credentials" for that, which then masked the real result (valid users looked
// missing, real 404s looked like auth failures). Filtering here means a missing
// token produces a single request rather than a bogus second attempt.
export const TOKENS: string[] = [
  getEnv("GITHUB_TOKEN1"),
  getEnv("GITHUB_TOKEN2"),
]
  .filter((token): token is string =>
    typeof token === "string" && token.length > 0
  );

/** Tokens to try: the configured ones, or a single anonymous attempt. */
const attemptTokens: Array<string | undefined> = TOKENS.length > 0
  ? TOKENS
  : [undefined];

export class GithubApiService extends GithubRepository {
  async requestUserAll(
    username: string,
  ): Promise<GitHubUserAll | ServiceError> {
    return await this.executeQuery<GitHubUserAll>(queryUserAll, {
      username,
    });
  }
  async requestUserRepository(
    username: string,
  ): Promise<GitHubUserRepository | ServiceError> {
    return await this.executeQuery<GitHubUserRepository>(queryUserRepository, {
      username,
    });
  }
  async requestUserActivity(
    username: string,
  ): Promise<GitHubUserActivity | ServiceError> {
    return await this.executeQuery<GitHubUserActivity>(queryUserActivity, {
      username,
    });
  }
  async requestUserIssue(
    username: string,
  ): Promise<GitHubUserIssue | ServiceError> {
    return await this.executeQuery<GitHubUserIssue>(queryUserIssue, {
      username,
    });
  }
  async requestUserPullRequest(
    username: string,
  ): Promise<GitHubUserPullRequest | ServiceError> {
    return await this.executeQuery<GitHubUserPullRequest>(
      queryUserPullRequest,
      { username },
    );
  }
  async requestUserInfo(username: string): Promise<UserInfo | ServiceError> {
    // Use single combined query instead of 4 separate queries to reduce Function Duration
    try {
      const result = await this.requestUserAll(username);
      if (result instanceof ServiceError) {
        return result;
      }
      return UserInfo.fromCombined(result);
    } catch (error) {
      // Preserve the classification instead of flattening every failure into a
      // misleading "user not found".
      if (error instanceof ServiceError) {
        return error;
      }
      if (error instanceof Error && error.cause instanceof ServiceError) {
        return error.cause;
      }
      Logger.error(`Error fetching user info for username: ${username}`);
      return new ServiceError("Not found", EServiceKindError.NOT_FOUND);
    }
  }

  async executeQuery<T = unknown>(
    query: string,
    variables: { [key: string]: string },
  ) {
    try {
      const retry = new Retry(
        attemptTokens.length,
        CONSTANTS.DEFAULT_GITHUB_RETRY_DELAY,
      );
      return await retry.fetch<Promise<T>>(async ({ attempt }) => {
        return await requestGithubData(
          query,
          variables,
          // An undefined token means "no Authorization header"; the client omits
          // it rather than sending the literal string "undefined".
          attemptTokens[attempt],
        );
      });
    } catch (error) {
      // `requestGithubData` throws a ServiceError directly, whose `cause` is the
      // kind string. The old check looked for a ServiceError inside `cause`,
      // which never matched, so every failure was blurred into one bucket.
      if (error instanceof ServiceError) {
        Logger.error(error.message);
        return error;
      }
      if (error instanceof Error && error.cause instanceof ServiceError) {
        Logger.error(error.cause.message);
        return error.cause;
      }
      if (error instanceof Error && error.cause) {
        Logger.error(JSON.stringify(error.cause, null, 2));
      } else {
        Logger.error(error);
      }
      return new ServiceError("not found", EServiceKindError.NOT_FOUND);
    }
  }
}
