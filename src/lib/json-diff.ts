/** Structural JSON diff — pure, client-side. Key order never affects the result. */

export type DiffKind = "added" | "removed" | "changed";

export type DiffEntry = {
  path: string;
  kind: DiffKind;
  left?: unknown;
  right?: unknown;
};

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function formatPath(segments: (string | number)[]): string {
  if (segments.length === 0) return "root";
  return segments.reduce<string>((acc, seg) => {
    if (typeof seg === "number") return `${acc}[${seg}]`;
    return acc ? `${acc}.${seg}` : String(seg);
  }, "");
}

function diffValues(left: unknown, right: unknown, path: (string | number)[], out: DiffEntry[]) {
  if (Object.is(left, right)) return;

  if (isPlainObject(left) && isPlainObject(right)) {
    const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
    for (const key of keys) {
      const hasLeft = Object.prototype.hasOwnProperty.call(left, key);
      const hasRight = Object.prototype.hasOwnProperty.call(right, key);
      if (hasLeft && !hasRight) {
        out.push({ path: formatPath([...path, key]), kind: "removed", left: left[key] });
      } else if (!hasLeft && hasRight) {
        out.push({ path: formatPath([...path, key]), kind: "added", right: right[key] });
      } else {
        diffValues(left[key], right[key], [...path, key], out);
      }
    }
    return;
  }

  if (Array.isArray(left) && Array.isArray(right)) {
    const max = Math.max(left.length, right.length);
    for (let i = 0; i < max; i++) {
      if (i >= left.length) {
        out.push({ path: formatPath([...path, i]), kind: "added", right: right[i] });
      } else if (i >= right.length) {
        out.push({ path: formatPath([...path, i]), kind: "removed", left: left[i] });
      } else {
        diffValues(left[i], right[i], [...path, i], out);
      }
    }
    return;
  }

  out.push({ path: formatPath(path), kind: "changed", left, right });
}

/** Parses both inputs as JSON and returns every added, removed and changed path between them. */
export function diffJson(leftInput: string, rightInput: string): DiffEntry[] {
  const left: unknown = JSON.parse(leftInput);
  const right: unknown = JSON.parse(rightInput);
  const out: DiffEntry[] = [];
  diffValues(left, right, [], out);
  return out;
}

function preview(value: unknown): string {
  if (value === undefined) return "undefined";
  return JSON.stringify(value);
}

/** Renders diff entries as a plain-text report for copying elsewhere. */
export function formatDiffReport(entries: DiffEntry[]): string {
  if (entries.length === 0) return "No differences — the documents are structurally identical.";
  return entries
    .map((e) => {
      if (e.kind === "added") return `+ ${e.path}: ${preview(e.right)}`;
      if (e.kind === "removed") return `- ${e.path}: ${preview(e.left)}`;
      return `~ ${e.path}: ${preview(e.left)} → ${preview(e.right)}`;
    })
    .join("\n");
}

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (isPlainObject(value)) {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value).sort()) sorted[key] = sortKeysDeep(value[key]);
    return sorted;
  }
  return value;
}

/** Pretty-prints JSON with object keys sorted, so key order never produces a visual diff. */
export function prettyPrintSorted(input: string): string {
  return JSON.stringify(sortKeysDeep(JSON.parse(input)), null, 2);
}

export type LineKind = "same" | "removed" | "added";
export type DiffLine = { text: string; kind: LineKind } | null;
export type DiffLineRow = { left: DiffLine; right: DiffLine };

/** Aligned line-by-line diff of two texts (git-split-view style) via an LCS. */
export function diffLines(leftText: string, rightText: string): DiffLineRow[] {
  const a = leftText.split("\n");
  const b = rightText.split("\n");
  const n = a.length;
  const m = b.length;

  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i]![j] = a[i] === b[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
    }
  }

  const rows: DiffLineRow[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      rows.push({ left: { text: a[i]!, kind: "same" }, right: { text: b[j]!, kind: "same" } });
      i++;
      j++;
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) {
      rows.push({ left: { text: a[i]!, kind: "removed" }, right: null });
      i++;
    } else {
      rows.push({ left: null, right: { text: b[j]!, kind: "added" } });
      j++;
    }
  }
  while (i < n) {
    rows.push({ left: { text: a[i]!, kind: "removed" }, right: null });
    i++;
  }
  while (j < m) {
    rows.push({ left: null, right: { text: b[j]!, kind: "added" } });
    j++;
  }
  return rows;
}
