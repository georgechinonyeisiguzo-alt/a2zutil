import { Fragment } from "react";

/** Token-highlights JSON text using design-system code colors. */
export function JsonHighlight({ code }: { code: string }) {
  if (!code) return null;
  const regex =
    /("(?:\\.|[^"\\])*"\s*:)|("(?:\\.|[^"\\])*")|(\b-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|(\btrue\b|\bfalse\b|\bnull\b)/g;

  const parts: { text: string; cls: string }[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(code)) !== null) {
    if (m.index > last) parts.push({ text: code.slice(last, m.index), cls: "text-code-punct" });
    const cls = m[1]
      ? "text-code-key"
      : m[2]
        ? "text-code-string"
        : m[3]
          ? "text-code-number"
          : "text-code-bool";
    parts.push({ text: m[0], cls });
    last = m.index + m[0].length;
  }
  if (last < code.length) parts.push({ text: code.slice(last), cls: "text-code-punct" });

  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>
          <span className={p.cls}>{p.text}</span>
        </Fragment>
      ))}
    </>
  );
}
