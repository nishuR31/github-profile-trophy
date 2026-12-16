import { soxa } from "../../deps.ts";
import {
  EServiceKindError,
  type GithubError,
  type QueryDefaultResponse,
  ServiceError,
} from "../Types/index.ts";

// GitHub's REST-style error bodies ("Bad credentials", "API rate limit
// exceeded...") are not GraphQL errors, so they arrive without an `errors`
// array. Matching against these strings is the only signal available for older
// GraphQL failures.
const RATE_LIMIT_MESSAGE = /rate limit/i;
const BAD_CREDENTIALS_MESSAGE = /bad credentials|requires authentication/i;

export async function requestGithubData<T = unknown>(
  query: string,
  variables: { [key: string]: string },
  token?: string,
) {
  const response = await soxa.post("", {}, {
    data: { query, variables },
    // Only send Authorization when a token exists. Sending `bearer undefined`
    // makes GitHub reject an otherwise valid anonymous request with 401.
    headers: token ? { Authorization: `bearer ${token}` } : {},
  }) as QueryDefaultResponse<{ user: T }> & { status?: number };
  const responseData = response.data;

  if (responseData?.errors?.length) {
    throw new ServiceError(
      responseData.errors.map((error) => error.message).join("; "),
      getGraphQLErrorKind(responseData.errors),
    );
  }

  if (responseData?.data?.user) {
    return responseData.data.user;
  }

  throw classifyError(responseData, response.status);
}

function getGraphQLErrorKind(errors: GithubError[]): EServiceKindError {
  const errorTypes = errors.map((error) => error.type);

  if (
    errorTypes.some((type) => type?.includes(EServiceKindError.RATE_LIMIT))
  ) {
    return EServiceKindError.RATE_LIMIT;
  }

  if (errorTypes.every((type) => type === EServiceKindError.NOT_FOUND)) {
    return EServiceKindError.NOT_FOUND;
  }

  return EServiceKindError.UPSTREAM;
}

/**
 * Turns a body without a usable `data.user` into a typed error.
 *
 * A rate-limit message is checked first: GitHub returns "API rate limit
 * exceeded" with a 403, and some proxies forward it with other statuses.
 * Otherwise the upstream HTTP status is authoritative: 401 means the token is
 * bad (a deployment problem, not the visitor's fault), and 5xx means GitHub is
 * down. A body that looks like a normal "no such user" answer stays a 404.
 */
function classifyError(
  responseData: {
    data?: unknown;
    errors?: GithubError[];
    message?: string;
    documentation_url?: string;
  },
  status: number | undefined,
): ServiceError {
  const message = responseData?.message ?? "";

  if (status === 429 || RATE_LIMIT_MESSAGE.test(message)) {
    return new ServiceError(
      "Rate limit exceeded",
      EServiceKindError.RATE_LIMIT,
    );
  }

  if (status === 401 || BAD_CREDENTIALS_MESSAGE.test(message)) {
    return new ServiceError(
      "Upstream rejected the GitHub token",
      EServiceKindError.UNAUTHORIZED,
    );
  }

  // GitHub signals rate limiting with a bare 403 and this message; a 403
  // without it is treated as upstream trouble rather than a missing user.
  if (status === 403) {
    return new ServiceError(
      "GitHub refused the request",
      EServiceKindError.UPSTREAM,
    );
  }

  if (status !== undefined && status >= 500) {
    return new ServiceError(
      "GitHub is unavailable",
      EServiceKindError.UPSTREAM,
    );
  }

  return new ServiceError("unknown error", EServiceKindError.NOT_FOUND);
}
