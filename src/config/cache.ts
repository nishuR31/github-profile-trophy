import { createClient, type RedisClientType } from "redis";
import { Logger } from "../Helpers/Logger.ts";
import { getEnv } from "../runtime/env.ts";
import { CONSTANTS } from "../utils.ts";

const enableCache: boolean = getEnv("ENABLE_REDIS") === "true";

// https://github.com/redis/node-redis
class CacheProvider {
  private static instance: CacheProvider | undefined;
  public client: RedisClientType | null = null;

  private constructor() {}

  static getInstance(): CacheProvider {
    if (!CacheProvider.instance) {
      CacheProvider.instance = new CacheProvider();
    }
    return CacheProvider.instance;
  }

  async connect(): Promise<void> {
    if (!enableCache) return;

    const client: RedisClientType = createClient({
      socket: {
        host: getEnv("REDIS_HOST") || "localhost",
        port: Number(getEnv("REDIS_PORT")) || 6379,
      },
      username: getEnv("REDIS_USERNAME") || undefined,
      password: getEnv("REDIS_PASSWORD") || undefined,
    });

    // node-redis is an EventEmitter; without an `error` listener a dropped
    // connection would throw and take the process down.
    client.on("error", (error: unknown) => {
      Logger.error(
        `Redis error: ${error instanceof Error ? error.message : error}`,
      );
    });

    this.client = client;
    await client.connect();
  }

  async get(key: string): Promise<string | null | undefined> {
    if (!enableCache) return undefined;

    try {
      if (!this.client) {
        await this.connect();
      }

      return await this.client?.get(key);
    } catch {
      return undefined;
    }
  }

  async set(key: string, value: string): Promise<void> {
    if (!enableCache) return;

    try {
      if (!this.client) {
        await this.connect();
      }
      await this.client?.set(key, value, {
        PX: CONSTANTS.REDIS_TTL,
      });
    } catch (e) {
      Logger.error(
        `Failed to set cache: ${e instanceof Error ? e.message : e}`,
      );
    }
  }

  async del(key: string): Promise<void> {
    if (!enableCache) return;

    try {
      if (!this.client) {
        await this.connect();
      }
      await this.client?.del(key);
    } catch (e) {
      Logger.error(
        `Failed to delete cache: ${e instanceof Error ? e.message : e}`,
      );
    }
  }
}

export const cacheProvider = CacheProvider.getInstance();
