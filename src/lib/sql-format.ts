/** Lightweight dependency-free SQL formatter. */

const KEYWORDS = [
  "SELECT",
  "FROM",
  "WHERE",
  "GROUP BY",
  "ORDER BY",
  "HAVING",
  "LIMIT",
  "OFFSET",
  "INNER JOIN",
  "LEFT OUTER JOIN",
  "RIGHT OUTER JOIN",
  "FULL OUTER JOIN",
  "LEFT JOIN",
  "RIGHT JOIN",
  "CROSS JOIN",
  "FULL JOIN",
  "JOIN",
  "ON",
  "AND",
  "OR",
  "NOT",
  "IN",
  "IS",
  "NULL",
  "LIKE",
  "ILIKE",
  "BETWEEN",
  "AS",
  "DISTINCT",
  "COUNT",
  "SUM",
  "AVG",
  "MIN",
  "MAX",
  "CASE",
  "WHEN",
  "THEN",
  "ELSE",
  "END",
  "INSERT INTO",
  "VALUES",
  "UPDATE",
  "SET",
  "DELETE",
  "CREATE TABLE",
  "CREATE INDEX",
  "CREATE VIEW",
  "ALTER TABLE",
  "DROP TABLE",
  "ADD COLUMN",
  "PRIMARY KEY",
  "FOREIGN KEY",
  "REFERENCES",
  "DEFAULT",
  "UNION ALL",
  "UNION",
  "WITH",
  "RETURNING",
  "ASC",
  "DESC",
  "EXISTS",
  "INT",
  "TEXT",
  "BOOLEAN",
  "TIMESTAMP",
];

/** Clauses that start a new line at the current indent level. */
const NEWLINE_BEFORE = [
  "SELECT",
  "FROM",
  "WHERE",
  "GROUP BY",
  "ORDER BY",
  "HAVING",
  "LIMIT",
  "OFFSET",
  "UNION ALL",
  "UNION",
  "INSERT INTO",
  "VALUES",
  "UPDATE",
  "SET",
  "DELETE",
  "RETURNING",
  "LEFT JOIN",
  "RIGHT JOIN",
  "INNER JOIN",
  "FULL JOIN",
  "CROSS JOIN",
  "LEFT OUTER JOIN",
  "RIGHT OUTER JOIN",
  "FULL OUTER JOIN",
  "JOIN",
  "ON",
  "AND",
  "OR",
];

type Token = { type: "word" | "string" | "punct" | "space" | "comment"; value: string };

function tokenize(sql: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i]!;
    if (/\s/.test(ch)) {
      let j = i;
      while (j < sql.length && /\s/.test(sql[j]!)) j++;
      tokens.push({ type: "space", value: " " });
      i = j;
    } else if (ch === "'" || ch === '"' || ch === "`") {
      let j = i + 1;
      while (j < sql.length && sql[j] !== ch) {
        if (sql[j] === "\\") j++;
        j++;
      }
      tokens.push({ type: "string", value: sql.slice(i, Math.min(j + 1, sql.length)) });
      i = j + 1;
    } else if (ch === "-" && sql[i + 1] === "-") {
      let j = i;
      while (j < sql.length && sql[j] !== "\n") j++;
      tokens.push({ type: "comment", value: sql.slice(i, j) });
      i = j;
    } else if (/[\w$.@#]/.test(ch)) {
      let j = i;
      while (j < sql.length && /[\w$.@#]/.test(sql[j]!)) j++;
      tokens.push({ type: "word", value: sql.slice(i, j) });
      i = j;
    } else {
      tokens.push({ type: "punct", value: ch });
      i++;
    }
  }
  return tokens;
}

export type SqlCase = "upper" | "lower" | "preserve";

export function formatSql(
  input: string,
  options: { keywordCase?: SqlCase; indent?: number } = {},
): string {
  const { keywordCase = "upper", indent = 2 } = options;
  const sql = input.trim();
  if (!sql) return "";

  const tokens = tokenize(sql).filter(
    (t, idx, arr) => !(t.type === "space" && idx === arr.length - 1),
  );

  // Collapse multi-word keywords into single word tokens for easier handling.
  const merged: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t.type === "word") {
      const two = tokens[i + 2];
      const three = tokens[i + 4];
      const twoPhrase =
        tokens[i + 1]?.type === "space" && two?.type === "word"
          ? `${t.value} ${two.value}`.toUpperCase()
          : "";
      const threePhrase =
        twoPhrase && tokens[i + 3]?.type === "space" && three?.type === "word"
          ? `${twoPhrase} ${three.value}`.toUpperCase()
          : "";
      if (threePhrase && KEYWORDS.includes(threePhrase)) {
        merged.push({ type: "word", value: threePhrase });
        i += 4;
        continue;
      }
      if (twoPhrase && KEYWORDS.includes(twoPhrase)) {
        merged.push({ type: "word", value: twoPhrase });
        i += 2;
        continue;
      }
    }
    merged.push(t);
  }

  const pad = (level: number) => " ".repeat(Math.max(level, 0) * indent);
  let level = 0;
  let line = "";
  const lines: string[] = [];

  const pushLine = () => {
    const trimmed = line.replace(/\s+$/, "");
    if (trimmed.trim().length) lines.push(trimmed);
    line = "";
  };

  const casing = (word: string) => {
    const upper = word.toUpperCase();
    if (!KEYWORDS.includes(upper)) return word;
    if (keywordCase === "upper") return upper;
    if (keywordCase === "lower") return upper.toLowerCase();
    return word;
  };

  for (let i = 0; i < merged.length; i++) {
    const t = merged[i]!;

    if (t.type === "space") {
      if (line && !line.endsWith(" ")) line += " ";
      continue;
    }

    if (t.type === "word") {
      const upper = t.value.toUpperCase();
      if (NEWLINE_BEFORE.includes(upper)) {
        pushLine();
        const isSub = upper === "AND" || upper === "OR" || upper === "ON";
        line = pad(isSub ? level + 1 : level) + casing(t.value);
        continue;
      }
      if (!line) line = pad(level + 1);
      line += casing(t.value);
      continue;
    }

    if (t.type === "comment") {
      pushLine();
      lines.push(pad(level) + t.value);
      continue;
    }

    if (t.type === "string") {
      if (!line) line = pad(level + 1);
      line += t.value;
      continue;
    }

    // punctuation
    if (t.value === "(") {
      const next = merged[i + 1];
      const nextWord = next?.type === "space" ? merged[i + 2] : next;
      const opensBlock = nextWord?.type === "word" && nextWord.value.toUpperCase() === "SELECT";
      line = (line || pad(level + 1)) + "(";
      if (opensBlock) {
        level++;
        pushLine();
      }
      continue;
    }
    if (t.value === ")") {
      if (level > 0 && !line.trim()) {
        level--;
        pushLine();
        line = pad(level + 1) + ")";
      } else {
        line = line.replace(/\s+$/, "") + ")";
      }
      continue;
    }
    if (t.value === ",") {
      line = line.replace(/\s+$/, "") + ",";
      continue;
    }
    if (t.value === ";") {
      line = line.replace(/\s+$/, "") + ";";
      pushLine();
      continue;
    }
    line = (line || pad(level + 1)) + t.value;
  }
  pushLine();

  return lines.join("\n").replace(/\n{3,}/g, "\n\n");
}

export function minifySql(input: string): string {
  return tokenize(input.trim())
    .map((t) => (t.type === "space" ? " " : t.value))
    .join("")
    .replace(/\s*([(),;])\s*/g, "$1 ")
    .replace(/\s+/g, " ")
    .replace(/\(\s/g, "(")
    .replace(/\s\)/g, ")")
    .trim();
}
