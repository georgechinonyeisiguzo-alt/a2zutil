/**
 * Game catalog — pure data (no icons/components) so route gating, the
 * sitemap and the footer can import it without pulling in React.
 * Games live on their own sites; each entry links out to `href`.
 */
export type GameCategory = "Puzzle" | "Arcade" | "Word" | "Typing" | "Cards";

export interface GameInfo {
  slug: string;
  name: string;
  tagline: string;
  category: GameCategory;
  /** Where the game is played (opens in a new tab). */
  href: string;
}

export const liveGames: readonly GameInfo[] = [
  {
    slug: "ogalawyer",
    name: "OgaLawyer",
    tagline: "Play a young Nigerian lawyer in Lagos and win cases in court.",
    category: "Arcade",
    href: "https://ogalawyer.a2zutil.dev",
  },
];

export const gameCategories: readonly GameCategory[] = [
  ...new Set(liveGames.map((g) => g.category)),
];

/** Routes covered by the Play kill switch. */
export const gamePaths: readonly string[] = [];
