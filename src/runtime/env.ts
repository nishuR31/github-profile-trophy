import process from "node:process";

/**
 * Read an environment variable without depending on a single runtime.
 *
 * `process.env` is available from Node, Bun and Deno (through its Node
 * compatibility layer), so this replaces direct `Deno.env.get` calls and lets
 * the same source run everywhere.
 */
export function getEnv(key: string): string | undefined {
  return process.env[key];
}

/**
 * Load a `.env` file if the runtime supports it.
 *
 * `process.loadEnvFile` exists in Node 20.6+, Bun and Deno. A missing file
 * throws, which is expected for deployments that inject variables directly, so
 * the failure is swallowed.
 */
export function loadDotEnv(path = ".env"): void {
  const loadEnvFile:
    | ((file?: string) => void)
    | undefined = (process as unknown as {
      loadEnvFile?: (file?: string) => void;
    }).loadEnvFile;

  try {
    loadEnvFile?.call(process, path);
  } catch {
    // No .env file present (normal in CI and on Vercel).
  }
}
