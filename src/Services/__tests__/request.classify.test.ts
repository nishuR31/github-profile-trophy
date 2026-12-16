import {
  assertEquals,
  assertRejects,
  soxa,
  stub,
  test,
} from "../../../test_deps.ts";
import { EServiceKindError, ServiceError } from "../../Types/index.ts";
import { requestGithubData } from "../request.ts";

// `soxa.post` resolves to `{ data: <github body> }`, and the GitHub body itself
// is `{ data: { user }, errors? }`. `respondWith` takes that body so tests read
// the same shape production does. `status` mirrors the upstream HTTP status,
// which the classification relies on for non-GraphQL failures.
function respondWith(body: unknown, status?: number) {
  return stub(soxa, "post", () => Promise.resolve({ data: body, status }));
}

test("requestGithubData returns the user on success", async () => {
  const post = respondWith({ data: { user: { login: "octocat" } } });
  try {
    const user = await requestGithubData("query", {});
    assertEquals(user, { login: "octocat" });
  } finally {
    post.restore();
  }
});

test("requestGithubData maps a NOT_FOUND error to 404", async () => {
  const post = respondWith({
    data: { user: null },
    errors: [{ type: "NOT_FOUND", message: "Could not resolve to a User" }],
  });
  try {
    const error = await assertRejects(
      () => requestGithubData("query", {}),
      ServiceError,
    ) as ServiceError;
    assertEquals(error.code, 404);
    assertEquals(error.cause, EServiceKindError.NOT_FOUND);
  } finally {
    post.restore();
  }
});

test("requestGithubData maps RATE_LIMITED to 419", async () => {
  const post = respondWith({
    data: { user: null },
    errors: [{ type: "RATE_LIMITED", message: "API rate limit exceeded" }],
  });
  try {
    const error = await assertRejects(
      () => requestGithubData("query", {}),
      ServiceError,
    ) as ServiceError;
    assertEquals(error.code, 419);
  } finally {
    post.restore();
  }
});

test("requestGithubData treats a type-less error as upstream", async () => {
  // GitHub occasionally omits `type`; this used to throw a TypeError from
  // error.type.includes(...) instead of a ServiceError.
  const post = respondWith({
    data: { user: null },
    errors: [{ message: "Something exploded" }],
  });
  try {
    const error = await assertRejects(
      () => requestGithubData("query", {}),
      ServiceError,
    ) as ServiceError;
    assertEquals(error.code, 502);
    assertEquals(error.cause, EServiceKindError.UPSTREAM);
  } finally {
    post.restore();
  }
});

test("requestGithubData maps a plain REST rate-limit body to 419", async () => {
  const post = respondWith({
    message: "API rate limit exceeded for user ID 1.",
  });
  try {
    const error = await assertRejects(
      () => requestGithubData("query", {}),
      ServiceError,
    ) as ServiceError;
    assertEquals(error.code, 419);
  } finally {
    post.restore();
  }
});

test("requestGithubData maps an unknown body to 404", async () => {
  const post = respondWith({ data: null });
  try {
    const error = await assertRejects(
      () => requestGithubData("query", {}),
      ServiceError,
    ) as ServiceError;
    assertEquals(error.code, 404);
  } finally {
    post.restore();
  }
});

test("requestGithubData treats a 403 rate-limit body as 419", async () => {
  // GitHub answers a throttled unauthenticated request with 403 and this
  // REST-style message. It used to fall through to a misleading "not found".
  const post = respondWith({
    message: "API rate limit exceeded for 106.222.251.66.",
    documentation_url: "https://docs.github.com/rest",
  }, 403);
  try {
    const error = await assertRejects(
      () => requestGithubData("query", {}),
      ServiceError,
    ) as ServiceError;
    assertEquals(error.code, 419);
    assertEquals(error.cause, EServiceKindError.RATE_LIMIT);
  } finally {
    post.restore();
  }
});

test("requestGithubData treats a bad token as an upstream error", async () => {
  // "Bad credentials" is a deployment problem, not a missing user. Reporting
  // it as 404 hid a broken token behind a plausible-looking page.
  const post = respondWith({ message: "Bad credentials", status: "401" }, 401);
  try {
    const error = await assertRejects(
      () => requestGithubData("query", {}),
      ServiceError,
    ) as ServiceError;
    assertEquals(error.code, 502);
    assertEquals(error.cause, EServiceKindError.UNAUTHORIZED);
  } finally {
    post.restore();
  }
});

test("requestGithubData treats a 403 without a rate-limit message as upstream", async () => {
  const post = respondWith({ message: "Forbidden" }, 403);
  try {
    const error = await assertRejects(
      () => requestGithubData("query", {}),
      ServiceError,
    ) as ServiceError;
    assertEquals(error.code, 502);
    assertEquals(error.cause, EServiceKindError.UPSTREAM);
  } finally {
    post.restore();
  }
});

test("requestGithubData treats a 5xx as an upstream error", async () => {
  const post = respondWith({ message: "Internal Server Error" }, 500);
  try {
    const error = await assertRejects(
      () => requestGithubData("query", {}),
      ServiceError,
    ) as ServiceError;
    assertEquals(error.code, 502);
    assertEquals(error.cause, EServiceKindError.UPSTREAM);
  } finally {
    post.restore();
  }
});
