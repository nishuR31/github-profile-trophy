import {
  categoryOf,
  itemNameFor,
  renderBlockBar,
  renderBlockPanel,
  renderFrame,
  renderItemIcon,
  tierForRank,
  tierIndexFor,
} from "./blocks.ts";
import { abridgeScore, CONSTANTS, RANK, RANK_ORDER } from "./utils.ts";
import type { Theme } from "./theme.ts";

class RankCondition {
  readonly rank: RANK;
  readonly message: string;
  readonly requiredScore: number;

  constructor(rank: RANK, message: string, requiredScore: number) {
    this.rank = rank;
    this.message = message;
    this.requiredScore = requiredScore;
  }
}

export class Trophy {
  rankCondition: RankCondition | null = null;
  rank: RANK = RANK.UNKNOWN;
  topMessage = "Unknown";
  bottomMessage = "0";
  title = "";
  filterTitles: Array<string> = [];
  hidden = false;
  private score: number;
  private rankConditions: Array<RankCondition>;

  constructor(score: number, rankConditions: Array<RankCondition>) {
    this.score = score;
    this.rankConditions = rankConditions;
    // A non-finite score (e.g. from a bad upstream value) would compare as
    // neither >= nor < every threshold, producing a "NaNpt" badge. Treat it as
    // zero so the trophy still renders sensibly at the UNKNOWN rank.
    if (!Number.isFinite(score)) {
      this.score = 0;
    }
    this.bottomMessage = abridgeScore(this.score);
    this.setRank();
  }
  setRank() {
    const sortedRankConditions = this.rankConditions.toSorted((a, b) =>
      RANK_ORDER.indexOf(a.rank) - RANK_ORDER.indexOf(b.rank)
    );
    // Set the rank that hit the first condition
    const rankCondition = sortedRankConditions.find((r) =>
      this.score >= r.requiredScore
    );
    if (rankCondition != null) {
      this.rank = rankCondition.rank;
      this.rankCondition = rankCondition;
      this.topMessage = rankCondition.message;
    }
  }
  private calculateNextRankPercentage() {
    if (this.rank === RANK.UNKNOWN) {
      return 0;
    }
    const nextRankIndex = RANK_ORDER.indexOf(this.rank) - 1;
    // When got the max rank
    if (nextRankIndex < 0 || this.rank === RANK.SSS) {
      return 1;
    }
    const nextRank = RANK_ORDER[nextRankIndex];
    const nextRankCondition = this.rankConditions.find((r) =>
      r.rank == nextRank
    );
    if (nextRankCondition == null || this.rankCondition == null) {
      return 0;
    }
    const distance = nextRankCondition.requiredScore -
      this.rankCondition.requiredScore;
    // Guard against equal thresholds, which would otherwise divide by zero.
    if (distance <= 0) {
      return 1;
    }
    const progress = this.score - this.rankCondition.requiredScore;
    return Math.max(0, Math.min(1, progress / distance));
  }

  /**
   * Escapes text for safe inclusion in SVG text nodes. Titles and rank
   * messages are static today, but scores flow from the API and a defensive
   * escape keeps a bad value from breaking the whole document.
   */
  private static escape(value: string): string {
    return value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  /**
   * Rough advance-width estimate for the panel font. Good enough to decide
   * when a label needs truncating, and stable across renderers unlike
   * getComputedTextLength (SVG served as an <img> can't run script).
   */
  private static estimateWidth(text: string, fontSize: number): number {
    let em = 0;
    for (const char of text) {
      if ("iljI.,'!| ".includes(char)) em += 0.3;
      else if ("mwMW".includes(char)) em += 0.86;
      else if ("frt".includes(char)) em += 0.42;
      else if (char !== char.toLowerCase()) em += 0.66;
      else em += 0.54;
    }
    return em * fontSize;
  }

  private static fitText(
    text: string,
    fontSize: number,
    maxWidth: number,
  ): string {
    if (Trophy.estimateWidth(text, fontSize) <= maxWidth) {
      return Trophy.escape(text);
    }
    let truncated = text;
    while (
      truncated.length > 1 &&
      Trophy.estimateWidth(`${truncated}…`, fontSize) > maxWidth
    ) {
      truncated = truncated.slice(0, -1);
    }
    return Trophy.escape(`${truncated}…`);
  }

  render(
    theme: Theme,
    x = 0,
    y = 0,
    panelSize = CONSTANTS.DEFAULT_PANEL_SIZE,
    noBackground = CONSTANTS.DEFAULT_NO_BACKGROUND,
    noFrame = CONSTANTS.DEFAULT_NO_FRAME,
  ): string {
    // Rank ids only need to be unique within this SVG, and the position makes
    // them unique unless the same trophy lands twice on one slot.
    const gradientId = `rank-${this.rank}-${x}-${y}`.replaceAll(
      /[^a-zA-Z0-9_-]/g,
      "",
    );
    const barId = `${this.title}-${x}-${y}`.replaceAll(
      /[^a-zA-Z0-9_-]/g,
      "",
    );
    const description = Trophy.escape(
      `${this.title}: ${this.topMessage}, rank ${this.rank}, ${this.bottomMessage}`,
    );
    return this.renderPixel(theme, x, y, panelSize, noBackground, noFrame, {
      gradientId,
      barId,
      description,
    });
  }

  /**
   * Minecraft-style panel: ore-tiered trophy, pixel text and an xp-style bar,
   * drawn from a small number of crisp rectangles.
   */
  private renderPixel(
    theme: Theme,
    x: number,
    y: number,
    panelSize: number,
    noBackground: boolean,
    noFrame: boolean,
    text: {
      gradientId: string;
      barId: string;
      description: string;
    },
  ): string {
    const { TEXT } = theme;
    const s = panelSize / CONSTANTS.DEFAULT_PANEL_SIZE;
    const centerX = panelSize / 2;
    const tier = tierForRank(this.rank);
    const category = categoryOf(this.title);

    // Text uses a real font so titles and rank names stay legible at any panel
    // size; a hand-drawn pixel font was too wide and had to be truncated into
    // unreadable stubs. Blockiness comes from the panel, item and bar.
    const mono = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
    const maxTextWidth = panelSize - 16 * s;
    const titleSize = 10 * s;
    const messageSize = 8 * s;
    const scoreSize = 11.5 * s;

    const title = Trophy.fitText(this.title, titleSize, maxTextWidth);
    const message = Trophy.fitText(this.topMessage, messageSize, maxTextWidth);
    const score = Trophy.escape(this.bottomMessage);
    const tierIndex = tierIndexFor(this.rank);
    const item = itemNameFor(category, tierIndex);

    return `
        <svg
          x="${x}"
          y="${y}"
          width="${panelSize}"
          height="${panelSize}"
          viewBox="0 0 ${panelSize} ${panelSize}"
          role="img"
          aria-label="${
      Trophy.escape(`${this.title}, rank ${this.rank}, ${item}`)
    }"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <title>${text.description} (${item})</title>
          ${
      renderBlockPanel(
        panelSize,
        { noBackground, tier },
        text.gradientId,
      )
    }
          ${renderFrame(tier, panelSize, noFrame, text.gradientId)}
          <text
            x="${centerX}"
            y="${22 * s}"
            text-anchor="middle"
            font-family="${mono}"
            font-weight="700"
            font-size="${titleSize}"
            letter-spacing="0.3"
            fill="${tier.title}"
          >${title}</text>
          ${renderItemIcon(category, tierIndex, centerX, 50 * s, 48 * s)}
          <text
            x="${centerX}"
            y="${80 * s}"
            text-anchor="middle"
            font-family="${mono}"
            font-size="${messageSize}"
            fill="${TEXT}"
          >${message}</text>
          <text
            x="${centerX}"
            y="${91 * s}"
            text-anchor="middle"
            font-family="${mono}"
            font-weight="700"
            font-size="${scoreSize}"
            fill="${tier.bar}"
          >${score}</text>
          ${
      renderBlockBar(
        text.barId,
        this.calculateNextRankPercentage(),
        tier.bar,
        10 * s,
        panelSize - 15 * s,
        panelSize - 20 * s,
        4 * s,
      )
    }
        </svg>
        `;
  }
}

export class MultipleLangTrophy extends Trophy {
  constructor(score: number) {
    const rankConditions = [
      new RankCondition(
        RANK.SECRET,
        "Rainbow Lang User",
        10,
      ),
    ];
    super(score, rankConditions);
    this.title = "MultiLanguage";
    this.filterTitles = ["MultipleLang", "MultiLanguage"];
    this.hidden = true;
  }
}

export class AllSuperRankTrophy extends Trophy {
  constructor(score: number) {
    const rankConditions = [
      new RankCondition(
        RANK.SECRET,
        "S Rank Hacker",
        1,
      ),
    ];
    super(score, rankConditions);
    this.title = "AllSuperRank";
    this.filterTitles = ["AllSuperRank"];
    this.bottomMessage = "All S Rank";
    this.hidden = true;
  }
}
export class Joined2020Trophy extends Trophy {
  constructor(score: number) {
    const rankConditions = [
      new RankCondition(
        RANK.SECRET,
        "Everything started...",
        1,
      ),
    ];
    super(score, rankConditions);
    this.title = "Joined2020";
    this.filterTitles = ["Joined2020"];
    this.bottomMessage = "Joined 2020";
    this.hidden = true;
  }
}
export class AncientAccountTrophy extends Trophy {
  constructor(score: number) {
    const rankConditions = [
      new RankCondition(
        RANK.SECRET,
        "Ancient User",
        1,
      ),
    ];
    super(score, rankConditions);
    this.title = "AncientUser";
    this.filterTitles = ["AncientUser"];
    this.bottomMessage = "Before 2010";
    this.hidden = true;
  }
}
export class LongTimeAccountTrophy extends Trophy {
  constructor(score: number) {
    const rankConditions = [
      new RankCondition(
        RANK.SECRET,
        "Village Elder",
        10,
      ),
    ];
    super(score, rankConditions);
    this.title = "LongTimeUser";
    this.filterTitles = ["LongTimeUser"];
    this.hidden = true;
  }
}
export class MultipleOrganizationsTrophy extends Trophy {
  constructor(score: number) {
    const rankConditions = [
      new RankCondition(
        RANK.SECRET,
        // or if this doesn't render well: "Factorum"
        "Jack of all Trades",
        3,
      ),
    ];
    super(score, rankConditions);
    this.title = "Organizations";
    this.filterTitles = ["Organizations", "Orgs", "Teams"];
    this.hidden = true;
  }
}

export class OGAccountTrophy extends Trophy {
  constructor(score: number) {
    const rankConditions = [
      new RankCondition(
        RANK.SECRET,
        "OG User",
        1,
      ),
    ];
    super(score, rankConditions);
    this.title = "OGUser";
    this.filterTitles = ["OGUser"];
    this.bottomMessage = "Joined 2008";
    this.hidden = true;
  }
}

export class TotalReviewsTrophy extends Trophy {
  constructor(score: number) {
    const rankConditions = [
      new RankCondition(
        RANK.SSS,
        "God Reviewer",
        70,
      ),
      new RankCondition(
        RANK.SS,
        "Deep Reviewer",
        57,
      ),
      new RankCondition(
        RANK.S,
        "Super Reviewer",
        45,
      ),
      new RankCondition(
        RANK.AAA,
        "Ultra Reviewer",
        30,
      ),
      new RankCondition(
        RANK.AA,
        "Hyper Reviewer",
        20,
      ),
      new RankCondition(
        RANK.A,
        "Active Reviewer",
        8,
      ),
      new RankCondition(
        RANK.B,
        "Intermediate Reviewer",
        3,
      ),
      new RankCondition(
        RANK.C,
        "New Reviewer",
        1,
      ),
    ];
    super(score, rankConditions);
    this.title = "Reviews";
    this.filterTitles = ["Review", "Reviews"];
  }
}

export class AccountDurationTrophy extends Trophy {
  constructor(score: number) {
    const rankConditions = [
      new RankCondition(
        RANK.SSS,
        "Seasoned Veteran",
        70, // 20 years
      ),
      new RankCondition(
        RANK.SS,
        "Grandmaster",
        55, // 15 years
      ),
      new RankCondition(
        RANK.S,
        "Master Dev",
        40, // 10 years
      ),
      new RankCondition(
        RANK.AAA,
        "Expert Dev",
        28, // 7.5 years
      ),
      new RankCondition(
        RANK.AA,
        "Experienced Dev",
        18, // 5 years
      ),
      new RankCondition(
        RANK.A,
        "Intermediate Dev",
        11, // 3 years
      ),
      new RankCondition(
        RANK.B,
        "Junior Dev",
        6, // 1.5 years
      ),
      new RankCondition(
        RANK.C,
        "Newbie",
        2, // 0.5 year
      ),
    ];
    super(score, rankConditions);
    this.title = "Experience";
    this.filterTitles = ["Experience", "Duration", "Since"];
  }
}

export class TotalStarTrophy extends Trophy {
  constructor(score: number) {
    const rankConditions = [
      new RankCondition(
        RANK.SSS,
        "Super Stargazer",
        2000,
      ),
      new RankCondition(
        RANK.SS,
        "High Stargazer",
        700,
      ),
      new RankCondition(
        RANK.S,
        "Stargazer",
        200,
      ),
      new RankCondition(
        RANK.AAA,
        "Super Star",
        100,
      ),
      new RankCondition(
        RANK.AA,
        "High Star",
        50,
      ),
      new RankCondition(
        RANK.A,
        "You are a Star",
        30,
      ),
      new RankCondition(
        RANK.B,
        "Middle Star",
        10,
      ),
      new RankCondition(
        RANK.C,
        "First Star",
        1,
      ),
    ];
    super(score, rankConditions);
    this.title = "Stars";
    this.filterTitles = ["Star", "Stars"];
  }
}

export class TotalCommitTrophy extends Trophy {
  constructor(score: number) {
    const rankConditions = [
      new RankCondition(
        RANK.SSS,
        "God Committer",
        4000,
      ),
      new RankCondition(
        RANK.SS,
        "Deep Committer",
        2000,
      ),
      new RankCondition(
        RANK.S,
        "Super Committer",
        1000,
      ),
      new RankCondition(
        RANK.AAA,
        "Ultra Committer",
        500,
      ),
      new RankCondition(
        RANK.AA,
        "Hyper Committer",
        200,
      ),
      new RankCondition(
        RANK.A,
        "High Committer",
        100,
      ),
      new RankCondition(
        RANK.B,
        "Middle Committer",
        10,
      ),
      new RankCondition(
        RANK.C,
        "First Commit",
        1,
      ),
    ];
    super(score, rankConditions);
    this.title = "Commits";
    this.filterTitles = ["Commit", "Commits"];
  }
}

export class TotalFollowerTrophy extends Trophy {
  constructor(score: number) {
    const rankConditions = [
      new RankCondition(
        RANK.SSS,
        "Super Celebrity",
        1000,
      ),
      new RankCondition(
        RANK.SS,
        "Ultra Celebrity",
        400,
      ),
      new RankCondition(
        RANK.S,
        "Hyper Celebrity",
        200,
      ),
      new RankCondition(
        RANK.AAA,
        "Famous User",
        100,
      ),
      new RankCondition(
        RANK.AA,
        "Active User",
        50,
      ),
      new RankCondition(
        RANK.A,
        "Dynamic User",
        20,
      ),
      new RankCondition(
        RANK.B,
        "Many Friends",
        10,
      ),
      new RankCondition(
        RANK.C,
        "First Friend",
        1,
      ),
    ];
    super(score, rankConditions);
    this.title = "Followers";
    this.filterTitles = ["Follower", "Followers"];
  }
}

export class TotalIssueTrophy extends Trophy {
  constructor(score: number) {
    const rankConditions = [
      new RankCondition(
        RANK.SSS,
        "God Issuer",
        1000,
      ),
      new RankCondition(
        RANK.SS,
        "Deep Issuer",
        500,
      ),
      new RankCondition(
        RANK.S,
        "Super Issuer",
        200,
      ),
      new RankCondition(
        RANK.AAA,
        "Ultra Issuer",
        100,
      ),
      new RankCondition(
        RANK.AA,
        "Hyper Issuer",
        50,
      ),
      new RankCondition(
        RANK.A,
        "High Issuer",
        20,
      ),
      new RankCondition(
        RANK.B,
        "Middle Issuer",
        10,
      ),
      new RankCondition(
        RANK.C,
        "First Issue",
        1,
      ),
    ];
    super(score, rankConditions);
    this.title = "Issues";
    this.filterTitles = ["Issue", "Issues"];
  }
}

export class TotalPullRequestTrophy extends Trophy {
  constructor(score: number) {
    const rankConditions = [
      new RankCondition(
        RANK.SSS,
        "God Puller",
        1000,
      ),
      new RankCondition(
        RANK.SS,
        "Deep Puller",
        500,
      ),
      new RankCondition(
        RANK.S,
        "Super Puller",
        200,
      ),
      new RankCondition(
        RANK.AAA,
        "Ultra Puller",
        100,
      ),
      new RankCondition(
        RANK.AA,
        "Hyper Puller",
        50,
      ),
      new RankCondition(
        RANK.A,
        "High Puller",
        20,
      ),
      new RankCondition(
        RANK.B,
        "Middle Puller",
        10,
      ),
      new RankCondition(
        RANK.C,
        "First Pull",
        1,
      ),
    ];
    super(score, rankConditions);
    this.title = "PullRequest";
    this.filterTitles = ["PR", "PullRequest", "Pulls", "Puller"];
  }
}

export class TotalRepositoryTrophy extends Trophy {
  constructor(score: number) {
    const rankConditions = [
      new RankCondition(
        RANK.SSS,
        "God Repo Creator",
        50,
      ),
      new RankCondition(
        RANK.SS,
        "Deep Repo Creator",
        45,
      ),
      new RankCondition(
        RANK.S,
        "Super Repo Creator",
        40,
      ),
      new RankCondition(
        RANK.AAA,
        "Ultra Repo Creator",
        35,
      ),
      new RankCondition(
        RANK.AA,
        "Hyper Repo Creator",
        30,
      ),
      new RankCondition(
        RANK.A,
        "High Repo Creator",
        20,
      ),
      new RankCondition(
        RANK.B,
        "Middle Repo Creator",
        10,
      ),
      new RankCondition(
        RANK.C,
        "First Repository",
        1,
      ),
    ];
    super(score, rankConditions);
    this.title = "Repositories";
    this.filterTitles = ["Repo", "Repository", "Repositories"];
  }
}
