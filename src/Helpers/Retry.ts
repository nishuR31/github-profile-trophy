import { Logger } from "./Logger.ts";

export type RetryCallbackProps = {
  attempt: number;
};

type CallbackType<T = unknown> = (
  data: RetryCallbackProps,
) => Promise<T> | T;

type Attempt<T> =
  | { ok: true; value: T }
  | { ok: false; error: unknown };

async function* attempts<T>(
  callback: CallbackType<T>,
  retries: number,
  delay: number,
): AsyncGenerator<Attempt<T>> {
  for (let i = 0; i < retries; i++) {
    const isLastAttempt = i === retries - 1;
    try {
      // A wrapper is needed because a legitimate result may be falsy (0, "",
      // null); the old code retried those as if they had failed.
      yield { ok: true, value: await callback({ attempt: i }) };
      return;
    } catch (error) {
      if (isLastAttempt) {
        yield { ok: false, error };
        return;
      }
      Logger.error(error);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}

export class Retry {
  private maxRetries: number;
  private retryDelay: number;

  constructor(maxRetries = 2, retryDelay = 1000) {
    // A retry helper needs at least one attempt, otherwise the callback never
    // runs and the error is always a bare "max retries exceeded".
    this.maxRetries = Math.max(1, maxRetries);
    this.retryDelay = retryDelay;
  }
  async fetch<T = unknown>(
    callback: CallbackType<T>,
  ): Promise<T> {
    let lastError: unknown = null;
    for await (
      const attempt of attempts<T>(
        callback,
        this.maxRetries,
        this.retryDelay,
      )
    ) {
      if (attempt.ok) {
        return attempt.value;
      }
      // Keep the real failure so callers can inspect `error.cause`; the old
      // code dropped non-ServiceError errors on the final attempt.
      lastError = attempt.error;
    }

    throw new Error(`Max retries (${this.maxRetries}) exceeded.`, {
      cause: lastError,
    });
  }
}
