import { promises as fs, readFileSync, statSync } from "node:fs";

import { Logger } from "../Helpers/Logger.ts";
import { existsSync } from "./utils.ts";

export type CacheMeta = {
  contentType?: string;
  cacheControl?: string;
};

export class CacheManager {
  private revalidateTime: number;
  private cacheFile: string;

  constructor(revalidateTime: number, cacheFile: string) {
    this.revalidateTime = revalidateTime;
    this.cacheFile = cacheFile;
  }

  // Reason to use /tmp/:
  // https://github.com/orgs/vercel/discussions/314
  get cacheFilePath(): string {
    return `/tmp/${this.cacheFile}`;
  }

  /**
   * Sidecar holding the response's own headers.
   *
   * The body cache alone is not enough: serving a cached HTML page with the SVG
   * route's `Content-Type` makes browsers parse it as XML and fail.
   */
  get metaFilePath(): string {
    return `${this.cacheFilePath}.meta`;
  }
  get cacheFileExists(): boolean {
    return existsSync(this.cacheFilePath);
  }

  get cacheFileLastModified(): Date | null {
    if (!this.cacheFileExists) {
      return null;
    }
    const fileInfo = statSync(this.cacheFilePath);
    return fileInfo.mtime ?? null;
  }

  get cacheFileLastModifiedGetTime(): number | null {
    const lastModified = this.cacheFileLastModified;
    if (lastModified === null) {
      return null;
    }
    return lastModified.getTime();
  }

  get isCacheValid(): boolean {
    if (this.cacheFileLastModifiedGetTime === null) {
      return false;
    }
    const currentTime = new Date().getTime();
    return currentTime - this.cacheFileLastModifiedGetTime <
      this.revalidateTime;
  }

  async save(response: Response): Promise<void> {
    if (response === null) return;

    const meta: CacheMeta = {
      contentType: response.headers.get("content-type") ?? undefined,
      cacheControl: response.headers.get("cache-control") ?? undefined,
    };

    // Prevent TypeError: ReadableStream is locked
    const text = await response.clone().text();
    const data = new TextEncoder().encode(text);

    await Promise.all([
      fs.writeFile(this.cacheFilePath, data),
      fs.writeFile(this.metaFilePath, JSON.stringify(meta)),
    ]).catch(() => {
      Logger.warn("Failed to save cache file");
    });
  }

  /** Reads the stored content type, or `null` when the sidecar is missing. */
  readMeta(): CacheMeta | null {
    try {
      return JSON.parse(
        new TextDecoder().decode(readFileSync(this.metaFilePath)),
      ) as CacheMeta;
    } catch {
      return null;
    }
  }
}
