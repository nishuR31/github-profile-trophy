/**
 * The card only has one visual system now: the Minecraft advancement style in
 * `blocks.ts` owns tier colours, frames and bars. A theme therefore carries the
 * one value the panel still needs — the body text colour.
 *
 * `COLORS` stays a name→theme map because the public `?theme=` parameter is
 * part of the card API; unknown names fall back to Minecraft at the call site.
 */
export interface Theme {
  TEXT: string;
}

export const COLORS: Record<string, Theme> = {
  minecraft: {
    TEXT: "#e8e8e8",
  },
};
