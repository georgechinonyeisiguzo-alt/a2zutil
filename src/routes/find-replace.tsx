import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { FEATURES } from "@/lib/feature-flags";
import { ChevronDown, ChevronUp, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton } from "@/components/tools/CopyButton";
import {
  ContentSection,
  FaqSection,
  HowToUse,
  RelatedTools,
  ToolHero,
} from "@/components/tools/ToolPage";
import { ToolTabs } from "@/components/tools/ToolTabs";
import { textToolTabs } from "@/lib/text-tool-tabs";
import {
  findMatches,
  FindReplaceError,
  lineNumbersFor,
  replaceAll,
  replaceOne,
  type FindOptions,
  type Match,
} from "@/lib/find-replace";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";

export const Route = createFileRoute("/find-replace")({
  beforeLoad: () => {
    if (!FEATURES.findReplace) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "Free Online Find & Replace — Regex, Whole Word — a2zutil.dev" },
      {
        name: "description",
        content:
          "Find and replace text in your browser, in place — regex with capture groups, whole-word and case-sensitive matching, a live match list you can click through, and undo.",
      },
      { property: "og:title", content: "Find & Replace — a2zutil.dev" },
      {
        property: "og:description",
        content:
          "In-place find and replace with regex, whole-word and case-sensitive matching, a live match list, and undo.",
      },
      { property: "og:url", content: `${match.context.origin}/find-replace` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/find-replace` }],
  }),
  component: FindReplacePage,
});

const CONTEXT_CHARS = 28;
const MAX_LISTED_MATCHES = 300;
const MAX_UNDO = 20;

const sampleText = `The quick brown fox jumps over the lazy dog.
The dog barks, but the fox is already gone.
The quick fox and the lazy dog have met before,
and the story always ends the same way.`;

function FindReplacePage() {
  const [text, setText] = useState(sampleText);
  const [find, setFind] = useState("the");
  const [replacement, setReplacement] = useState("");
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const opts: FindOptions = { matchCase, wholeWord, useRegex };

  const { matches, error } = useMemo((): { matches: Match[]; error: string } => {
    if (!find) return { matches: [], error: "" };
    try {
      return { matches: findMatches(text, find, opts), error: "" };
    } catch (e) {
      return {
        matches: [],
        error: e instanceof FindReplaceError ? e.message : "Invalid pattern.",
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, find, matchCase, wholeWord, useRegex]);

  useEffect(() => {
    if (currentIndex >= matches.length)
      setCurrentIndex(matches.length > 0 ? matches.length - 1 : 0);
  }, [matches.length, currentIndex]);

  const lineNumbers = useMemo(
    () =>
      lineNumbersFor(
        text,
        matches.map((m) => m.start),
      ),
    [text, matches],
  );

  function jumpTo(index: number) {
    const m = matches[index];
    const ta = textareaRef.current;
    if (!m || !ta) return;
    setCurrentIndex(index);
    ta.focus();
    ta.setSelectionRange(m.start, m.end);
  }

  function goNext() {
    if (matches.length > 0) jumpTo((currentIndex + 1) % matches.length);
  }

  function goPrev() {
    if (matches.length > 0) jumpTo((currentIndex - 1 + matches.length) % matches.length);
  }

  function replaceCurrent() {
    const m = matches[currentIndex];
    if (!m) return;
    setHistory((h) => [...h.slice(-(MAX_UNDO - 1)), text]);
    setText(replaceOne(text, m, replacement, opts));
  }

  function replaceAllMatches() {
    if (matches.length === 0) return;
    setHistory((h) => [...h.slice(-(MAX_UNDO - 1)), text]);
    setText(replaceAll(text, find, replacement, opts).result);
    setCurrentIndex(0);
  }

  function undo() {
    setHistory((h) => {
      if (h.length === 0) return h;
      setText(h[h.length - 1]!);
      return h.slice(0, -1);
    });
  }

  const matchLabel = !find
    ? ""
    : matches.length === 0
      ? "No matches"
      : `${currentIndex + 1} of ${matches.length}`;

  return (
    <>
      <ToolTabs tabs={textToolTabs} />
      <AdRailLayout>
        <ToolHero
          title="Find & Replace"
          tagline="Search and replace inside your text in place — regex with capture groups, whole-word and case-sensitive matching, a live match list you can click through, and undo. No separate output box to copy from."
        />

        <section className="mx-auto max-w-6xl px-4 py-8">
          <div className="card-surface flex flex-col gap-3 p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="flex flex-1 items-center gap-2">
                <Input
                  value={find}
                  onChange={(e) => setFind(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (e.shiftKey) goPrev();
                      else goNext();
                    }
                  }}
                  placeholder="Find…"
                  aria-label="Find"
                  className="font-mono text-sm"
                />
                <span className="w-24 shrink-0 text-xs text-muted-foreground">{matchLabel}</span>
                <Button
                  variant="secondary"
                  size="icon"
                  disabled={matches.length === 0}
                  onClick={goPrev}
                  aria-label="Previous match"
                >
                  <ChevronUp />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  disabled={matches.length === 0}
                  onClick={goNext}
                  aria-label="Next match"
                >
                  <ChevronDown />
                </Button>
              </div>
              <div className="flex flex-1 items-center gap-2">
                <Input
                  value={replacement}
                  onChange={(e) => setReplacement(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      replaceCurrent();
                    }
                  }}
                  placeholder="Replace with…"
                  aria-label="Replace with"
                  className="font-mono text-sm"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={matches.length === 0}
                  onClick={replaceCurrent}
                >
                  Replace
                </Button>
                <Button size="sm" disabled={matches.length === 0} onClick={replaceAllMatches}>
                  Replace all
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant={matchCase ? "default" : "secondary"}
                aria-pressed={matchCase}
                onClick={() => setMatchCase((v) => !v)}
                title="Match case"
              >
                Aa
              </Button>
              <Button
                size="sm"
                variant={wholeWord ? "default" : "secondary"}
                aria-pressed={wholeWord}
                onClick={() => setWholeWord((v) => !v)}
                title="Match whole word only"
              >
                Whole word
              </Button>
              <Button
                size="sm"
                variant={useRegex ? "default" : "secondary"}
                aria-pressed={useRegex}
                onClick={() => setUseRegex((v) => !v)}
                title="Use a regular expression — supports $1, $2… and $& in Replace"
              >
                .* Regex
              </Button>
              <div className="ml-auto flex items-center gap-2">
                <Button variant="ghost" size="sm" disabled={history.length === 0} onClick={undo}>
                  <Undo2 /> Undo
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setText("")}>
                  Clear
                </Button>
              </div>
            </div>

            <HowToUse
              steps={[
                "Paste or type your text into the document panel.",
                "Type a search term in Find — matches highlight in the list on the right as you type.",
                "Toggle Match case, Whole word or Regex as needed.",
                "Click any match in the list (or use the arrow buttons) to jump the cursor to it.",
                "Type a replacement, then press Replace for one match or Replace all for every match.",
                "Made a mistake? Press Undo to step back through your last 20 edits.",
              ]}
            />

            {error ? (
              <p
                role="status"
                aria-live="polite"
                className="rounded-md border border-destructive px-3 py-2 font-mono text-xs text-destructive"
              >
                {error}
              </p>
            ) : null}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_20rem]">
            <div className="card-surface flex min-h-[26rem] flex-col p-3">
              <div className="flex items-center justify-between px-1 pb-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Document ({text.length.toLocaleString()} chars)
                </p>
                <CopyButton value={text} />
              </div>
              <Textarea
                ref={textareaRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                spellCheck={false}
                placeholder="Type or paste text…"
                className="min-h-[22rem] flex-1 resize-none min-[480px]:resize-y border-0 bg-transparent font-mono text-sm focus-visible:ring-0"
              />
            </div>

            <div className="card-surface flex min-h-[26rem] flex-col p-3">
              <p className="px-1 pb-2 text-xs font-medium text-muted-foreground">
                Matches{matches.length > 0 ? ` (${matches.length})` : ""}
              </p>
              {matches.length === 0 ? (
                <p className="px-1 text-sm text-muted-foreground">
                  {find
                    ? "No matches in the document."
                    : "Type something in Find to see matches here."}
                </p>
              ) : (
                <ul className="max-h-[24rem] space-y-1 overflow-auto">
                  {matches.slice(0, MAX_LISTED_MATCHES).map((m, i) => {
                    const before = text.slice(Math.max(0, m.start - CONTEXT_CHARS), m.start);
                    const matched = text.slice(m.start, m.end);
                    const after = text.slice(m.end, m.end + CONTEXT_CHARS);
                    return (
                      <li key={`${m.start}-${m.end}`}>
                        <button
                          type="button"
                          onClick={() => jumpTo(i)}
                          className={`w-full rounded-md px-2 py-1.5 text-left font-mono text-xs leading-relaxed break-all ${
                            i === currentIndex
                              ? "bg-primary/15 text-foreground"
                              : "hover:bg-secondary"
                          }`}
                        >
                          <span className="text-muted-foreground">L{lineNumbers[i]} </span>
                          <span className="text-muted-foreground">
                            {before.length === CONTEXT_CHARS ? "…" : ""}
                            {before}
                          </span>
                          <mark className="rounded-sm bg-yellow-300/70 px-0.5 text-foreground dark:bg-yellow-500/40">
                            {matched || "∅"}
                          </mark>
                          <span className="text-muted-foreground">
                            {after}
                            {after.length === CONTEXT_CHARS ? "…" : ""}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                  {matches.length > MAX_LISTED_MATCHES ? (
                    <li className="px-2 py-1 text-xs text-muted-foreground">
                      +{matches.length - MAX_LISTED_MATCHES} more matches not shown
                    </li>
                  ) : null}
                </ul>
              )}
            </div>
          </div>
        </section>

        <AdBanner wide />

        <ContentSection title="What is find and replace?">
          <p>
            The recurring editing chore: a variable was renamed, an environment moved from{" "}
            <code>staging</code> to <code>prod</code>, or a log dump needs every occurrence of a
            timestamp format swapped for another. Doing it by eye means scrolling and re-reading the
            same text over and over, hoping nothing was missed or over-replaced.
          </p>
          <p>
            This tool searches your text for a literal string, whole word, or regular expression,
            shows every match with its surrounding context in a live list, and replaces them — one
            at a time or all at once — directly in the document you&apos;re editing. There is no
            separate output panel to copy from: the text you paste in is the text you get back,
            edited.
          </p>
        </ContentSection>

        <ContentSection title="Why use this tool">
          <p>
            Most browser find-and-replace tools give you an input box, an output box, and a single
            Replace All button — you get one shot, and if the result is wrong you retype the input
            from scratch. This one edits in place with an undo button, so a Replace All that turned
            out too broad is one click to reverse, not a re-paste.
          </p>
          <p>
            The match list is the other difference: instead of guessing whether your pattern matched
            what you intended, you see every match with context before committing, click any one of
            them to jump the cursor straight to it in the document, and step through them with the
            arrow buttons or Enter/Shift+Enter in the Find field.
          </p>
          <p>
            Regex mode supports capture groups in the replacement — <code>$1</code>, <code>$2</code>
            , <code>$&amp;</code> for the whole match, and <code>$$</code> for a literal dollar sign
            — so a pattern like{" "}
            <code>
              (\d{"{4}"})-(\d{"{2}"})-(\d{"{2}"})
            </code>{" "}
            can be rewritten as <code>$2/$3/$1</code> without touching anything outside the matched
            date. Everything runs locally in your browser — nothing you type here is sent anywhere.
          </p>
        </ContentSection>

        <ContentSection title="Match case, whole word, and regex — how they interact">
          <h3 className="text-base font-semibold text-foreground">Match case</h3>
          <p>
            <strong>Match case</strong> off (the default) finds <code>Dog</code>, <code>dog</code>{" "}
            and <code>DOG</code> alike; turning it on restricts matches to the exact case typed in
            Find.
          </p>
          <h3 className="text-base font-semibold text-foreground">Whole word</h3>
          <p>
            <strong>Whole word</strong> wraps the search in word boundaries, so searching for{" "}
            <code>cat</code> won&apos;t match inside <code>concatenate</code> or{" "}
            <code>category</code>. It composes with regex mode too — the boundaries wrap around
            whatever pattern you write, not just literal text.
          </p>
          <h3 className="text-base font-semibold text-foreground">Regex</h3>
          <p>
            <strong>Regex</strong> treats Find as a JavaScript regular expression instead of a
            literal string — an invalid pattern shows an inline error rather than silently matching
            nothing, so a stray unclosed bracket is obvious immediately rather than a confusing
            zero-match result.
          </p>
        </ContentSection>

        <RelatedTools
          exclude="/find-replace"
          related={["/case-converter", "/text-transform", "/sql-formatter"]}
        />

        <AdBanner />

        <FaqSection
          title="Find & replace FAQ"
          items={[
            {
              q: "Is my text sent anywhere?",
              a: "No. Searching, matching and replacing all run locally in your browser.",
            },
            {
              q: "Does Replace edit the document directly?",
              a: "Yes — unlike a separate input/output tool, the text you paste in is edited in place. Use Undo to step back if a replacement wasn't what you wanted.",
            },
            {
              q: "How many undo steps are kept?",
              a: "The last 20 edits (single replaces and Replace All both count as one step each).",
            },
            {
              q: "Can I use capture groups in the replacement?",
              a: "Yes, in Regex mode: $1 through $99 for capture groups, $& for the whole match, and $$ for a literal dollar sign. Outside regex mode, the replacement text is used exactly as typed.",
            },
            {
              q: "What does Whole word do?",
              a: 'Restricts matches to word boundaries, so a search for "cat" won\'t match inside "category" or "concatenate".',
            },
            {
              q: "Why does my regex show an error instead of zero matches?",
              a: 'Invalid patterns (like an unclosed bracket or group) are reported inline immediately, rather than silently matching nothing — that way a typo in the pattern doesn\'t look like a real "no matches" result.',
            },
            {
              q: "Is the match list case-sensitive by default?",
              a: "No — Match case is off by default, so Find matches regardless of letter case until you turn it on.",
            },
          ]}
        />

        <AdBanner />
      </AdRailLayout>
    </>
  );
}
