import assert from "node:assert/strict";
import { mock, test } from "node:test";

export { assert };
export { mock };
export { test };

// Production code lives in `deps.ts`; tests re-export `soxa` so they can stub it.
export { soxa } from "./deps.ts";

export function assertEquals<T>(
  actual: T,
  expected: T,
  message?: string,
): void {
  if (message === undefined) {
    assert.deepEqual(actual, expected);
  } else {
    assert.deepEqual(actual, expected, message);
  }
}

/**
 * Deno's `assertRejects` resolves to the caught error; Node's `assert.rejects`
 * resolves to `undefined`. Tests inspect the error (for example `error.cause`),
 * so this wrapper keeps the original return value.
 */
export async function assertRejects(
  fn: () => Promise<unknown> | unknown,
  errorClass?: new (...args: never[]) => Error,
  messageIncludes?: string,
): Promise<Error> {
  let didThrow = false;
  let caught: unknown;

  try {
    await fn();
  } catch (error) {
    didThrow = true;
    caught = error;
  }

  assert.ok(didThrow, "Expected the function to reject, but it resolved");

  const error = caught as Error;
  if (errorClass) {
    assert.ok(
      error instanceof errorClass,
      `Expected a ${errorClass.name}, got ${error}`,
    );
  }
  if (messageIncludes !== undefined) {
    assert.ok(
      String(error.message).includes(messageIncludes),
      `Expected message to include "${messageIncludes}", got "${error.message}"`,
    );
  }

  return error;
}

type SpyLike = {
  restore(): void;
  readonly calls: number;
};

function track(object: object, method: string, impl?: () => unknown): SpyLike {
  const target = object as unknown as Record<string, () => unknown>;
  const mocked = impl === undefined
    ? mock.method(target, method)
    : mock.method(target, method, impl);

  return {
    restore: () => mocked.mock.restore(),
    get calls() {
      return mocked.mock.callCount();
    },
  };
}

/** Replaces `obj[method]` until `restore()` is called. */
export function stub(
  object: object,
  method: string,
  impl: () => unknown,
): SpyLike {
  return track(object, method, impl);
}

/** Wraps `obj[method]` so its call count can be asserted. */
export function spy(object: object, method: string): SpyLike {
  return track(object, method);
}

export function assertSpyCalls(spyLike: SpyLike, expected: number): void {
  assert.equal(spyLike.calls, expected);
}

/** Returns each value in turn, one per call (replacement for Deno's helper). */
export function returnsNext<T>(values: T[]): () => T {
  let index = 0;
  return () => values[index++];
}
