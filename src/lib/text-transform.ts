/** Line/list text helpers — all pure, client-side. */

export type SortOrder = "none" | "asc" | "desc";

export interface LineOptions {
  trim: boolean;
  removeEmpty: boolean;
  dedupe: boolean;
  sort: SortOrder;
}

export function splitLines(input: string): string[] {
  return input.split(/\r\n|\r|\n/);
}

export function applyLineOptions(lines: string[], opts: LineOptions): string[] {
  let result = opts.trim ? lines.map((l) => l.trim()) : lines;
  if (opts.removeEmpty) result = result.filter((l) => l.length > 0);
  if (opts.dedupe) result = Array.from(new Set(result));
  if (opts.sort !== "none") {
    result = [...result].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    if (opts.sort === "desc") result.reverse();
  }
  return result;
}

export interface JoinOptions {
  separator: string;
  quote: "" | '"' | "'";
  prefix: string;
  suffix: string;
}

export function joinAsList(lines: string[], opts: JoinOptions): string {
  return lines
    .map((l) => `${opts.prefix}${opts.quote}${l}${opts.quote}${opts.suffix}`)
    .join(opts.separator);
}

export function splitDelimited(input: string, separator: string): string[] {
  if (!separator) return [input];
  return input.split(separator);
}
