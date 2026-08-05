# Dev Form Builder — spec draft

Status: **not started**. Homepage shows it under "coming soon" only (`src/routes/index.tsx`, `soon` array, `FormInput` icon). No route, no component, no dependency added yet.

## Pitch

A free, no-signup form builder aimed at devs who need to ship a quick form without a SaaS
account: feasibility study forms, MVP validation forms, landing page waitlist forms, idea
validation surveys. Fits the existing a2zutil positioning (fast, client-side, no login).

## Core UX — two entry paths into the same editor

1. **Manual editing**: an editable markdown textarea. As the user types, a preview pane
   re-renders in real time (each keystroke or lightly debounced — decide based on perf once
   built).
2. **Gemini-assisted**: a reusable prompt (below) the user copies into Gemini, describing their
   form idea in plain language. Gemini returns markdown in our expected format. User pastes that
   markdown into the *same* textarea from path 1 — preview updates immediately, and it's live
   editable from there like anything typed manually.

Both paths converge on one markdown input + one live preview. There is no separate "import" UI.

## Open questions to resolve before building (biggest first)

1. **Is the output a real fillable form, or a formatted preview of form copy?**
   - If it's just a nicely rendered preview (like a markdown README preview), this is a small,
     fully client-side feature — closest fit to the rest of the toolkit.
   - If it's meant to be an actual interactive form (radio buttons, text inputs, a submit button
     that collects responses), we need: (a) a small custom markdown dialect since standard
     markdown has no field-type syntax, and (b) a backend to store submissions — likely Supabase,
     same pattern as the webhook receiver's temporary session storage. This is a materially bigger
     feature.
   - **My read of the ask**: probably (b) — a "form builder," not a form *previewer* — but this
     needs a decision before writing the field-syntax spec, since it changes scope a lot.

2. **Field syntax** (only matters if answer to #1 is "real form"). Draft idea, not finalized:

   ```markdown
   # Form Title

   > One-line description shown under the title.

   ## Question label
   - type: short_text | long_text | email | single_choice | multi_choice | rating
   - required: yes | no
   - options: Option A, Option B, Option C   (only for choice types)
   ```

   Needs validation against real Gemini output before locking in — Gemini needs to reliably
   produce this shape from a natural-language prompt, or the parser needs to be forgiving.

3. **Markdown rendering library**: nothing installed yet (`package.json` has no `react-markdown`,
   `marked`, or `remark`). Whatever is added must be paired with sanitization (e.g. `DOMPurify` or
   a renderer that never emits raw HTML) since the input is arbitrary pasted/typed user text —
   XSS risk if rendered unsanitized.

4. **Route + flag name**: proposed `/form-builder`, feature key `formBuilder`,
   `VITE_FEATURE_FORM_BUILDER` — following the existing pattern in
   [`src/lib/feature-flags.ts`](../src/lib/feature-flags.ts). Per `CLAUDE.md`, this is required
   before the feature ships (not needed for today's homepage teaser, since nothing is live yet).

5. **Sharing/output**: once a form is built, how does the dev actually *use* it? A shareable URL
   (needs backend persistence + the storage question from #1) vs. just "copy the rendered HTML/
   embed snippet" (stays client-only, no backend). This is the same fork as #1.

## Draft Gemini prompt (needs re-testing once field syntax is locked)

```
You are helping me draft a short intake form. My idea/product is: [describe it in 1-3 sentences].

Generate a form in this exact Markdown format:

# Form Title

> One-sentence description of the form's purpose.

## Field label
- type: short_text | long_text | email | single_choice | multi_choice | rating
- required: yes | no
- options: (only for single_choice/multi_choice, comma-separated)

Repeat the "## Field label" block for each question. Use 5-8 fields max, ordered from easiest to
hardest to answer. Plain markdown only — no HTML, no extra commentary outside the form.
```

## Suggested target templates (starter content, not yet written)

- Feasibility study form
- MVP validation form
- Landing page waitlist form
- Idea validation survey

Each could be a "start from a template" button that seeds the markdown textarea with a filled-in
example, rather than a blank page.

## What's actually done today (2026-08-05)

- `src/routes/index.tsx`: added "Dev Form Builder" to the `soon` list on the homepage
  (`FormInput` icon from `lucide-react`), consistent with the existing JWT Decoder / Unix
  Timestamp Converter placeholders. No route, no new dependency, no feature flag yet — nothing is
  live to switch off.

## Next session should start by

Answering question #1 above — it determines whether this is a small client-only feature (like the
other formatters) or a backend-backed feature (like the webhook receiver / temp email), which
changes the whole shape of the build.
