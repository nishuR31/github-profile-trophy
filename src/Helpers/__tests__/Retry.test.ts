import { Retry } from "../Retry.ts";
import {
  assertEquals,
  assertRejects,
  assertSpyCalls,
  spy,
  test,
} from "../../../test_deps.ts";

type MockResponse = {
  value: number;
};

test("Retry.fetch", () => {
  const retryInstance = new Retry();
  const callback = spy(retryInstance, "fetch");

  retryInstance.fetch<MockResponse>(() => {
    return { value: 1 };
  });

  assertSpyCalls(callback, 1);
});

test("Should retry", async () => {
  let countErrors = 0;

  const callbackError = () => {
    countErrors++;
    throw new Error("Panic! Threw Error");
  };
  const retries = 3;
  const retryInstance = new Retry(retries);

  await assertRejects(
    () => {
      return retryInstance.fetch<MockResponse>(callbackError);
    },
    Error,
    `Max retries (${retries}) exceeded.`,
  );

  assertEquals(countErrors, 3);
});

test("Should retry the asyncronous callback", async () => {
  let countErrors = 0;
  const callbackError = async () => {
    countErrors++;
    // Mock request in callback
    await new Promise((_, reject) => setTimeout(reject, 100));
  };

  const retries = 3;
  const retryInstance = new Retry(retries);

  await assertRejects(
    () => {
      return retryInstance.fetch(callbackError);
    },
    Error,
    `Max retries (${retries}) exceeded.`,
  );

  assertEquals(countErrors, 3);
});

test("Retry returns a falsy successful result without retrying", async () => {
  let calls = 0;
  const retry = new Retry(3, 0);
  const result = await retry.fetch(() => {
    calls++;
    return 0;
  });
  assertEquals(result, 0);
  assertEquals(calls, 1);
});

test("Retry exposes the last error as the cause", async () => {
  const retry = new Retry(2, 0);
  const error = await assertRejects(
    () =>
      retry.fetch(() => {
        throw new RangeError("boom");
      }),
    Error,
    "Max retries",
  ) as Error;
  assertEquals((error.cause as Error).message, "boom");
});

test("Retry stops as soon as a later attempt succeeds", async () => {
  let calls = 0;
  const retry = new Retry(5, 0);
  const result = await retry.fetch(({ attempt }) => {
    calls++;
    if (attempt < 2) throw new Error("not yet");
    return "done";
  });
  assertEquals(result, "done");
  assertEquals(calls, 3);
});
