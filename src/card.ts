import type { UserInfo } from "./user_info.ts";
import { TrophyList } from "./trophy_list.ts";
import type { Trophy } from "./trophy.ts";
import type { Theme } from "./theme.ts";
import { CONSTANTS } from "./utils.ts";

export class Card {
  private width = 0;
  private height = 0;
  private titles: Array<string>;
  private ranks: Array<string>;
  private maxColumn: number;
  private maxRow: number;
  private panelSize: number;
  private marginWidth: number;
  private marginHeight: number;
  private noBackground: boolean;
  private noFrame: boolean;

  constructor(
    titles: Array<string>,
    ranks: Array<string>,
    maxColumn: number,
    maxRow: number,
    panelSize: number,
    marginWidth: number,
    marginHeight: number,
    noBackground: boolean,
    noFrame: boolean,
  ) {
    this.titles = titles;
    this.ranks = ranks;
    this.maxColumn = maxColumn;
    this.maxRow = maxRow;
    this.panelSize = panelSize;
    this.marginWidth = marginWidth;
    this.marginHeight = marginHeight;
    this.noBackground = noBackground;
    this.noFrame = noFrame;
    // `column`/`row` come straight from the query string. Treat anything below
    // one as "use the default" rather than letting it produce a zero or
    // negative card size (row=0 used to yield height -6). Cap absurd widths so
    // one request can't ask for a gigapixel SVG.
    if (this.maxColumn === 0) {
      this.maxColumn = CONSTANTS.DEFAULT_MAX_COLUMN;
    }
    if (this.maxRow <= 0) {
      this.maxRow = CONSTANTS.DEFAULT_MAX_ROW;
    }
    this.maxColumn = Math.min(this.maxColumn, CONSTANTS.MAX_COLUMN);
    this.maxRow = Math.min(this.maxRow, CONSTANTS.MAX_ROW);
    this.marginWidth = Math.max(0, this.marginWidth);
    this.marginHeight = Math.max(0, this.marginHeight);
    this.panelSize = Math.max(1, this.panelSize);
    if (this.maxColumn > 0) {
      this.width = panelSize * this.maxColumn +
        this.marginWidth * (this.maxColumn - 1);
    }
  }
  render(
    userInfo: UserInfo,
    theme: Theme,
  ): string {
    const trophyList = new TrophyList(userInfo);

    trophyList.filterByHidden();

    if (this.titles.length != 0) {
      const includeTitles = this.titles.filter((title) =>
        !title.startsWith("-")
      );
      if (includeTitles.length > 0) {
        trophyList.filterByTitles(includeTitles);
      }
      trophyList.filterByExclusionTitles(this.titles);
    }

    if (this.ranks.length != 0) {
      trophyList.filterByRanks(this.ranks);
    }

    trophyList.sortByRank();

    if (this.maxColumn <= 0) {
      // Adaptive width: fit every trophy on a single row.
      this.maxColumn = Math.max(trophyList.length, 1);
      this.width = this.panelSize * this.maxColumn +
        this.marginWidth * (this.maxColumn - 1);
    }

    const row = this.getRow(trophyList);
    this.height = this.getHeight(row);

    return `
    <svg
      width="${this.width}"
      height="${this.height}"
      viewBox="0 0 ${this.width} ${this.height}"
      role="img"
      aria-label="GitHub profile trophies"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>GitHub profile trophies</title>
      ${this.renderTrophy(trophyList, theme)}
    </svg>`;
  }
  private getRow(trophyList: TrophyList) {
    let row = Math.floor((trophyList.length - 1) / this.maxColumn) + 1;
    if (row < 1) {
      row = 1;
    }
    if (row > this.maxRow) {
      row = this.maxRow;
    }
    return row;
  }
  private getHeight(row: number) {
    // Calculate the height of the card from turns
    return this.panelSize * row + this.marginHeight * (row - 1);
  }

  private renderTrophy(trophyList: TrophyList, theme: Theme) {
    // Anything past maxRow × maxColumn would be drawn outside the card's
    // viewBox and silently clipped, so drop it instead. The README promises
    // these trophies are "hidden", not half-drawn.
    const visible = trophyList.getArray.slice(0, this.maxRow * this.maxColumn);
    return visible.reduce(
      (sum: string, trophy: Trophy, i: number) => {
        const currentColumn = i % this.maxColumn;
        const currentRow = Math.floor(i / this.maxColumn);
        const x = this.panelSize * currentColumn +
          this.marginWidth * currentColumn;
        const y = this.panelSize * currentRow + this.marginHeight * currentRow;
        return sum +
          trophy.render(
            theme,
            x,
            y,
            this.panelSize,
            this.noBackground,
            this.noFrame,
          );
      },
      "",
    );
  }
}
