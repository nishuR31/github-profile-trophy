// Imported for its side effect, and imported *first*, so `.env` values are
// available to modules that read configuration while they initialize.
import { loadDotEnv } from "./env.ts";

loadDotEnv();
