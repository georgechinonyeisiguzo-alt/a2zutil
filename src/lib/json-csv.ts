/** JSON <-> CSV conversion — all pure, client-side. RFC 4180-ish CSV. */

function csvEscape(value: unknown): string {
  const s = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function jsonToCsv(input: string): string {
  const data: unknown = JSON.parse(input);
  const rows = Array.isArray(data) ? data : [data];
  if (rows.length === 0) return "";
  if (!rows.every((r) => r !== null && typeof r === "object" && !Array.isArray(r))) {
    throw new Error("JSON must be an array of flat objects (or a single object).");
  }
  const records = rows as Record<string, unknown>[];
  const columns: string[] = [];
  for (const record of records) {
    for (const key of Object.keys(record)) {
      if (!columns.includes(key)) columns.push(key);
    }
  }
  const lines = [columns.map(csvEscape).join(",")];
  for (const record of records) {
    lines.push(
      columns
        .map((col) => {
          const v = record[col];
          if (v !== null && typeof v === "object") return csvEscape(JSON.stringify(v));
          return csvEscape(v);
        })
        .join(","),
    );
  }
  return lines.join("\n");
}

function parseCsvRows(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const text = input.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field);
  rows.push(row);

  return rows.filter((r, idx) => !(idx === rows.length - 1 && r.length === 1 && r[0] === ""));
}

function coerce(value: string): unknown {
  if (value === "") return "";
  if (value === "true") return true;
  if (value === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  return value;
}

export function csvToJson(input: string): string {
  const rows = parseCsvRows(input);
  if (rows.length === 0) return "[]";
  const [header, ...dataRows] = rows;
  const objects = dataRows.map((row) => {
    const obj: Record<string, unknown> = {};
    header!.forEach((col, i) => {
      obj[col] = coerce(row[i] ?? "");
    });
    return obj;
  });
  return JSON.stringify(objects, null, 2);
}
