/**
 * Lenient JSON parser used as a fallback when `JSON.parse` rejects input.
 * Accepts common non-standard forms produced by hand-editing or copying out
 * of JavaScript source: unquoted/single-quoted keys, unquoted bareword
 * string values (`{email:george@mail.com}`), single-quoted strings, trailing
 * commas, // and /* *\/ comments, and Python/JS literal spellings
 * (True/False/None/NaN/Infinity/undefined). It is a strict superset of JSON
 * — anything `JSON.parse` accepts, this accepts too — so callers should try
 * `JSON.parse` first and only fall back to this on failure.
 *
 * Known limitation: an unquoted value containing `:` (e.g. a bare URL like
 * `http://x`) is ambiguous with the key/value separator and will not parse
 * — quote it instead.
 */

export class JsonRepairError extends Error {}

type TokenType = "punct" | "string" | "number" | "word";
type Token = { type: TokenType; value: string | number; pos: number };

const PUNCT = new Set(["{", "}", "[", "]", ":", ","]);
const BAREWORD_STOP = new Set([" ", "\t", "\n", "\r", "{", "}", "[", "]", ":", ",", '"', "'"]);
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
      if (ch === "-" || ch === "+") i++;
      while (i < n && DIGIT.test(input.charAt(i))) i++;
      if (input.charAt(i) === ".") {
        i++;
        while (i < n && DIGIT.test(input.charAt(i))) i++;
      }
      if (input.charAt(i) === "e" || input.charAt(i) === "E") {
        i++;
        if (input.charAt(i) === "+" || input.charAt(i) === "-") i++;
        while (i < n && DIGIT.test(input.charAt(i))) i++;
      }
      const raw = input.slice(start, i);
      const num = Number(raw);
      if (raw === "" || raw === "-" || raw === "+" || Number.isNaN(num)) {
        throw new JsonRepairError(`Invalid number "${raw}" at position ${start}`);
      }
      tokens.push({ type: "number", value: num, pos: start });
      continue;
    }

    // Catch-all: an unquoted bareword, e.g. an unquoted key or a raw value
    // like `george@mail.com`. Runs until whitespace or a structural/quote
    // character; parseValue() below treats anything that isn't a known
    // literal (true/false/null/...) as a raw string.
    {
      const start = i;
      while (i < n && !BAREWORD_STOP.has(input.charAt(i))) i++;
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
    if (t.type === "string") {
      pos++;
      return t.value;
    }
    if (t.type === "number") {
      pos++;
      return t.value;
    }
    if (t.type === "word") {
      pos++;
      if (t.value in WORD_LITERALS) return WORD_LITERALS[t.value as string];
      // Not a known literal — treat as an unquoted string value, e.g. the
      // `george@mail.com` in `{email:george@mail.com}`.
      return t.value;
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
