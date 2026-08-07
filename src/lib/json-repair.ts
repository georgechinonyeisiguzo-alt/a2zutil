/**
 * Lenient JSON parser used as a fallback when `JSON.parse` rejects input.
 * Accepts common non-standard forms produced by hand-editing or copying out
 * of JavaScript source: unquoted/single-quoted keys, unquoted bareword
 * string values (`{email:george@mail.com}`), unquoted barewords containing
 * spaces or colons (`{msg:Invalid Card Number}`, `{url:http://host/path}`),
 * unquoted values that merely look numeric at the start (a UUID like
 * `550e8400-e29b-...`), omitted values (`{a:,b:2}`), single-quoted strings, trailing commas,
 * // and /* *\/ comments, and Python/JS literal spellings
 * (True/False/None/NaN/Infinity/undefined). It is a strict superset of JSON
 * — anything `JSON.parse` accepts, this accepts too — so callers should try
 * `JSON.parse` first and only fall back to this on failure.
 */

export class JsonRepairError extends Error {}

type TokenType = "punct" | "string" | "number" | "word";
type Token = { type: TokenType; value: string | number; pos: number };

const PUNCT = new Set(["{", "}", "[", "]", ":", ","]);
const BAREWORD_STOP = new Set([" ", "\t", "\n", "\r", "{", "}", "[", "]", ":", ",", '"', "'"]);
// Terminators for a raw bareword-value scan (see parseValue's "word" case).
// Deliberately excludes `:` — a colon inside a value position is data (e.g.
// a bare URL like `http://host/path`), not a new key/value separator, since
// we only reach this scan after already consuming the real separator.
const RAW_VALUE_STOP = new Set([",", "}", "]", '"', "'", "{", "["]);
const DIGIT = /[0-9]/;

const WORD_LITERALS: Record<string, unknown> = {
  true: true,
  false: false,
  null: null,
  True: true,
  False: false,
  None: null,
  NaN: null,
  Infinity: null,
  "-Infinity": null,
  undefined: null,
};

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  const n = input.length;
  let i = 0;

  // Scans an unquoted bareword from `start`, e.g. an unquoted key, a raw
  // value like `george@mail.com`, or a UUID like `550e8400-...`. Runs until
  // whitespace or a structural/quote character, except `://` (a URL scheme
  // separator) is kept inside the word — stopping there would tokenize a
  // bare `//` right after a `:`, which the next loop iteration would
  // misread as a line comment and use to silently swallow the rest of the
  // input.
  function scanBareword(start: number): number {
    let j = start;
    while (j < n) {
      const c = input.charAt(j);
      if (!BAREWORD_STOP.has(c)) {
        j++;
        continue;
      }
      if (c === ":" && input.charAt(j + 1) === "/" && input.charAt(j + 2) === "/") {
        j += 3;
        continue;
      }
      break;
    }
    return j;
  }

  while (i < n) {
    const ch = input.charAt(i);

    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") {
      i++;
      continue;
    }

    if (ch === "/" && input.charAt(i + 1) === "/") {
      i += 2;
      while (i < n && input.charAt(i) !== "\n") i++;
      continue;
    }
    if (ch === "/" && input.charAt(i + 1) === "*") {
      const end = input.indexOf("*/", i + 2);
      if (end === -1) throw new JsonRepairError(`Unterminated comment at position ${i}`);
      i = end + 2;
      continue;
    }

    if (PUNCT.has(ch)) {
      tokens.push({ type: "punct", value: ch, pos: i });
      i++;
      continue;
    }

    if (ch === '"' || ch === "'") {
      const start = i;
      const quote = ch;
      i++;
      let out = "";
      while (i < n && input.charAt(i) !== quote) {
        if (input.charAt(i) === "\n")
          throw new JsonRepairError(`Unterminated string at position ${start}`);
        if (input.charAt(i) !== "\\") {
          out += input.charAt(i);
          i++;
          continue;
        }
        const esc = i + 1 < n ? input.charAt(i + 1) : undefined;
        if (esc === undefined)
          throw new JsonRepairError(`Unterminated string at position ${start}`);
        if (esc === '"' || esc === "'" || esc === "\\" || esc === "/") {
          out += esc;
          i += 2;
        } else if (esc === "b") {
          out += "\b";
          i += 2;
        } else if (esc === "f") {
          out += "\f";
          i += 2;
        } else if (esc === "n") {
          out += "\n";
          i += 2;
        } else if (esc === "r") {
          out += "\r";
          i += 2;
        } else if (esc === "t") {
          out += "\t";
          i += 2;
        } else if (esc === "u") {
          const hex = input.slice(i + 2, i + 6);
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
            throw new JsonRepairError(`Invalid unicode escape at position ${i}`);
          }
          out += String.fromCharCode(parseInt(hex, 16));
          i += 6;
        } else {
          out += esc;
          i += 2;
        }
      }
      if (i >= n) throw new JsonRepairError(`Unterminated string at position ${start}`);
      i++; // closing quote
      tokens.push({ type: "string", value: out, pos: start });
      continue;
    }

    if (ch === "-" && input.slice(i, i + 9) === "-Infinity") {
      tokens.push({ type: "word", value: "-Infinity", pos: i });
      i += 9;
      continue;
    }

    if (
      ch === "-" ||
      ch === "+" ||
      DIGIT.test(ch) ||
      (ch === "." && DIGIT.test(input.charAt(i + 1)))
    ) {
      const start = i;
      let j = i;
      if (ch === "-" || ch === "+") j++;
      while (j < n && DIGIT.test(input.charAt(j))) j++;
      if (input.charAt(j) === ".") {
        j++;
        while (j < n && DIGIT.test(input.charAt(j))) j++;
      }
      if (input.charAt(j) === "e" || input.charAt(j) === "E") {
        j++;
        if (input.charAt(j) === "+" || input.charAt(j) === "-") j++;
        while (j < n && DIGIT.test(input.charAt(j))) j++;
      }
      const raw = input.slice(start, j);
      const num = Number(raw);
      // A number token must end at a real boundary. If it instead runs
      // straight into more bareword characters — e.g. a UUID segment like
      // `550e8400-e29b-...`, which looks like `550` + exponent `e8400` to
      // the scan above, then hits a bare `-` — this was never a standalone
      // number. Re-scan the whole span as a bareword instead.
      const atBoundary = j >= n || BAREWORD_STOP.has(input.charAt(j));
      if (atBoundary && raw !== "" && raw !== "-" && raw !== "+" && !Number.isNaN(num)) {
        i = j;
        tokens.push({ type: "number", value: num, pos: start });
        continue;
      }
      i = scanBareword(start);
      if (i === start) throw new JsonRepairError(`Unexpected character "${ch}" at position ${i}`);
      tokens.push({ type: "word", value: input.slice(start, i), pos: start });
      continue;
    }

    // Catch-all: an unquoted bareword, e.g. an unquoted key or a raw value
    // like `george@mail.com`. parseValue() below treats anything that isn't
    // a known literal (true/false/null/...) as a raw string.
    {
      const start = i;
      i = scanBareword(start);
      if (i === start) throw new JsonRepairError(`Unexpected character "${ch}" at position ${i}`);
      tokens.push({ type: "word", value: input.slice(start, i), pos: start });
      continue;
    }
  }

  return tokens;
}

export function repairJson(input: string): unknown {
  const tokens = tokenize(input);
  if (tokens.length === 0) throw new JsonRepairError("Empty input at position 0");
  let pos = 0;

  const peek = () => tokens[pos];
  const end = () => tokens[tokens.length - 1]?.pos ?? input.length;

  function expectPunct(value: string): Token {
    const t = tokens[pos];
    if (!t || t.type !== "punct" || t.value !== value) {
      throw new JsonRepairError(
        t
          ? `Expected "${value}" but got "${t.value}" at position ${t.pos}`
          : `Expected "${value}" at position ${end()}`,
      );
    }
    pos++;
    return t;
  }

  function parseValue(): unknown {
    const t = peek();
    if (!t) throw new JsonRepairError(`Unexpected end of input at position ${end()}`);

    if (t.type === "punct" && t.value === "{") return parseObject();
    if (t.type === "punct" && t.value === "[") return parseArray();
    // A value position immediately followed by a separator/closer, e.g. the
    // missing value in `{responsehtml:}` or `{a:,b:2}` — treat as "".
    // Don't consume the token: the caller's separator/closer check needs it.
    if (t.type === "punct" && (t.value === "," || t.value === "}" || t.value === "]")) return "";
    if (t.type === "string") {
      pos++;
      return t.value;
    }
    if (t.type === "number") {
      pos++;
      return t.value;
    }
    if (t.type === "word") {
      // A bareword value can span whitespace (`Invalid Card Number`) and
      // even colons (a bare URL like `http://host/path`) — none of that is
      // visible to the tokenizer, which splits on both. So scan the raw
      // source instead of trusting token boundaries: from here to the next
      // top-level terminator is all one value.
      let i = t.pos;
      while (i < input.length && !RAW_VALUE_STOP.has(input.charAt(i))) i++;
      const text = input.slice(t.pos, i).trim();
      let nextTok = tokens[pos];
      while (nextTok && nextTok.pos < i) {
        pos++;
        nextTok = tokens[pos];
      }
      if (text in WORD_LITERALS) return WORD_LITERALS[text];
      // Not a known literal — treat as an unquoted string value, e.g. the
      // `george@mail.com` in `{email:george@mail.com}`.
      return text;
    }
    throw new JsonRepairError(`Unexpected token "${t.value}" at position ${t.pos}`);
  }

  function parseObject(): Record<string, unknown> {
    expectPunct("{");
    const obj: Record<string, unknown> = {};

    if (peek()?.type === "punct" && peek()?.value === "}") {
      pos++;
      return obj;
    }

    while (true) {
      const keyTok = tokens[pos];
      if (!keyTok)
        throw new JsonRepairError(`Unexpected end of input in object at position ${end()}`);
      if (keyTok.type === "punct") {
        throw new JsonRepairError(
          `Expected property key but got "${keyTok.value}" at position ${keyTok.pos}`,
        );
      }
      pos++;
      const key = String(keyTok.value);

      expectPunct(":");
      obj[key] = parseValue();

      const sep = peek();
      if (sep?.type === "punct" && sep.value === ",") {
        pos++;
        const after = peek();
        if (after?.type === "punct" && after.value === "}") {
          pos++;
          break;
        }
        continue;
      }
      expectPunct("}");
      break;
    }

    return obj;
  }

  function parseArray(): unknown[] {
    expectPunct("[");
    const arr: unknown[] = [];

    if (peek()?.type === "punct" && peek()?.value === "]") {
      pos++;
      return arr;
    }

    while (true) {
      arr.push(parseValue());

      const sep = peek();
      if (sep?.type === "punct" && sep.value === ",") {
        pos++;
        const after = peek();
        if (after?.type === "punct" && after.value === "]") {
          pos++;
          break;
        }
        continue;
      }
      expectPunct("]");
      break;
    }

    return arr;
  }

  const result = parseValue();
  const trailing = tokens[pos];
  if (trailing) {
    throw new JsonRepairError(`Unexpected trailing content at position ${trailing.pos}`);
  }
  return result;
}

/** Strict-first parse: native `JSON.parse`, falling back to {@link repairJson}. */
export function parseJsonLenient(input: string): { value: unknown; repaired: boolean } {
  try {
    return { value: JSON.parse(input), repaired: false };
  } catch {
    return { value: repairJson(input), repaired: true };
  }
}

const TUPLE_RE = /^([A-Za-z_$][\w.$]*)?\(([\s\S]*)\)$/;

// Splits `s` on top-level occurrences of `sep`, treating (), [], {} and
// quoted strings as opaque so a separator inside a nested tuple/array/quote
// doesn't split there.
function splitTupleTopLevel(s: string, sep: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let current = "";
  for (let i = 0; i < s.length; i++) {
    const c = s.charAt(i);
    if (quote) {
      current += c;
      if (c === quote && s.charAt(i - 1) !== "\\") quote = null;
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      current += c;
      continue;
    }
    if (c === "(" || c === "[" || c === "{") depth++;
    if (c === ")" || c === "]" || c === "}") depth--;
    if (c === sep && depth === 0) {
      parts.push(current);
      current = "";
      continue;
    }
    current += c;
  }
  parts.push(current);
  return parts.map((p) => p.trim()).filter((p) => p.length > 0);
}

function splitTupleEntry(entry: string): [string, string] {
  let depth = 0;
  let quote: string | null = null;
  for (let i = 0; i < entry.length; i++) {
    const c = entry.charAt(i);
    if (quote) {
      if (c === quote && entry.charAt(i - 1) !== "\\") quote = null;
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      continue;
    }
    if (c === "(" || c === "[" || c === "{") depth++;
    if (c === ")" || c === "]" || c === "}") depth--;
    if (c === "=" && depth === 0) {
      return [entry.slice(0, i).trim(), entry.slice(i + 1).trim()];
    }
  }
  throw new JsonRepairError(`Expected "key=value" in "${entry}"`);
}

function parseTupleValue(raw: string): unknown {
  if (raw === "") return "";
  if (raw === "null" || raw === "None" || raw === "nil") return null;
  if (raw === "true") return true;
  if (raw === "false") return false;
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    return raw.slice(1, -1);
  }
  if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(raw)) return Number(raw);
  const nested = TUPLE_RE.exec(raw);
  if (nested) return parseTupleBody(nested[2] ?? "");
  if (raw.startsWith("[") && raw.endsWith("]")) {
    return splitTupleTopLevel(raw.slice(1, -1), ",").map(parseTupleValue);
  }
  return raw;
}

function parseTupleBody(body: string): Record<string, unknown> {
  const obj: Record<string, unknown> = {};
  for (const entry of splitTupleTopLevel(body, ",")) {
    const [key, rawValue] = splitTupleEntry(entry);
    obj[key] = parseTupleValue(rawValue);
  }
  return obj;
}

/**
 * Transforms a Java/Kotlin-style `toString()` tuple — a parenthesized,
 * comma-separated list of `key=value` pairs, with an optional leading
 * constructor name — into a plain object. Values are inferred as number,
 * boolean, null, or string; nested `(...)` tuples and `[...]` arrays are
 * parsed recursively. E.g. `(amount=6.53,remember=false,reason=declined)`
 * becomes `{"amount":6.53,"remember":false,"reason":"declined"}`.
 */
export function parseKeyValueTuple(input: string): unknown {
  const match = TUPLE_RE.exec(input.trim());
  if (!match) throw new JsonRepairError("Not a (key=value, ...) tuple");
  return parseTupleBody(match[2] ?? "");
}
