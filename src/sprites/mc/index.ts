// Real 16×16 Minecraft sprites extracted from the MIT-licensed
// Andcool-Systems/Minecraft-Items-React components. Only the pixel rects are
// kept; the React wrappers are not.

import { COMMITS } from "./commits.ts";
import { PULL } from "./pull.ts";
import { ISSUES } from "./issues.ts";
import { REPOSITORIES } from "./repositories.ts";
import { STARS } from "./stars.ts";
import { FOLLOWERS } from "./followers.ts";
import { REVIEWS } from "./reviews.ts";
import { EXPERIENCE } from "./experience.ts";
import { MULTILANGUAGE } from "./multiLanguage.ts";
import { LONGTIME } from "./longTime.ts";

export const REPO_SPRITES: Record<string, string> = {
  ...COMMITS,
  ...PULL,
  ...ISSUES,
  ...REPOSITORIES,
  ...STARS,
  ...FOLLOWERS,
  ...REVIEWS,
  ...EXPERIENCE,
  ...MULTILANGUAGE,
  ...LONGTIME,
};
