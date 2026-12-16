/** Find/replace helpers — all pure, client-side. */

export interface FindOptions {
  matchCase: boolean;
  wholeWord: boolean;
  useRegex: boolean;
}

export interface Match {
  start: number;
  end: number;
  /** groups[0] is the full match text, groups[1+] are capture groups. */
  groups: string[];
}

export class FindReplaceError extends Error {}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildFindRegExp(query: string, opts: FindOptions): RegExp {
  let pattern = opts.useRegex ? query : escapeRegExp(query);
  if (opts.wholeWord) pattern = `\\b(?:${pattern})\\b`;
  try {
    return new RegExp(pattern, opts.matchCase ? "g" : "gi");
  } catch (e) {
    throw new FindReplaceError(e instanceof Error ? e.message : "Invalid regular expression.");
  }
}

/** All non-overlapping matches of `query` in `text`, in order. Empty matches advance by one to avoid looping forever. */
export function findMatches(text: string, query: string, opts: FindOptions): Match[] {
  if (!query) return [];
  const re = buildFindRegExp(query, opts);
  const matches: Match[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    matches.push({ start: m.index, end: m.index + m[0].length, groups: Array.from(m) });
    if (m[0].length === 0) re.lastIndex += 1;
  }
  return matches;
}

/** Expands $&, $1-$99 and $$ in a replacement template against a match's capture groups. Only applies in regex mode — a literal replacement is used verbatim. */
export function resolveReplacement(template: string, groups: string[], useRegex: boolean): string {
  if (!useRegex) return template;
  return template.replace(/\$(\$|&|[0-9]{1,2})/g, (whole, token: string) => {
    if (token === "$") return "$";
    if (token === "&") return groups[0] ?? "";
    const group = groups[Number(token)];
    return group === undefined ? whole : group;
  });
}

export function replaceOne(
  text: string,
  match: Match,
  replacement: string,
  opts: FindOptions,
): string {
  return (
    text.slice(0, match.start) +
    resolveReplacement(replacement, match.groups, opts.useRegex) +
    text.slice(match.end)
  );
}

export function replaceAll(
  text: string,
  query: string,
  replacement: string,
  opts: FindOptions,
): { result: string; count: number } {
  const matches = findMatches(text, query, opts);
  if (matches.length === 0) return { result: text, count: 0 };
  let result = "";
  let cursor = 0;
  for (const match of matches) {
    result +=
      text.slice(cursor, match.start) +
      resolveReplacement(replacement, match.groups, opts.useRegex);
    cursor = match.end;
  }
  result += text.slice(cursor);
  return { result, count: matches.length };
}

/** 1-based line number for each position, in a single pass. `positions` must be ascending (matches from findMatches already are). */
export function lineNumbersFor(text: string, positions: number[]): number[] {
  const result: number[] = [];
  let line = 1;
  let pos = 0;
  for (const target of positions) {
    while (pos < target) {
      if (text.charCodeAt(pos) === 10) line++;
      pos++;
    }
    result.push(line);
  }
  return result;
}
