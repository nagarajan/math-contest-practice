# Extraction brief (for every extraction agent)

Project root: `/Users/rnagarajan/dev/math-contest-practice`. A personal practice app for kids
(and later adults) turns past competition papers into question banks. You are given ONE work
unit (a bank and a set of papers). Turn every problem in those papers into question objects.

**Read `data/SCHEMA.md` first** — it defines the JSON format, grade labels, points, answer
types (`mc`, `numeric` incl. expressions, `text`, `self` for proofs), solution standards and the
quality bar. This brief only adds the workflow.

## Rules

- Write ONLY your unit's files: `data/raw/<bank>/<slug>.json` (one file per paper, or per
  year when a year's papers belong together) and figures in
  `app/public/qimages/<bank>/<slug>/`. Do not edit any other file, do not run
  `tools/build_banks.py`, do not use git. Other agents are working in parallel.
- Use the Python venv: `.venv/bin/python`.
- Scratch files (renders, helper scripts) go in `/tmp/<your unit id>/` only — other agents use
  `/tmp` at the same time. Pass `--out /tmp/<unit id>/...` to `pdf.py render`.
- Sources: the official PDFs already in `sources/pdfs/<bank>/...` (see the unit). If a paper or
  answer key you need is missing, download it from the official site / URL pattern given in
  `sources/catalog/*.json` (or the Wayback Machine copy of the official site) into the same
  folder. Never use document-sharing / piracy sites (scribd, pdfcoffee, studocu, coursehero,
  dokumen, etc.), not even to look up scoring rules or other facts, and never invent problems.
- Answers must match the official answer key/solutions. Solve every problem yourself; if you
  disagree with the key, re-read; keep the key's answer unless it is clearly a misprint and set
  `reviewNote`.
- Write each paper's JSON as soon as that paper is done (so progress survives interruptions),
  then validate it: `.venv/bin/python tools/validate.py data/raw/<bank>/<slug>.json`. Fix all
  errors. If a file for your slug already exists (a previous attempt), check it, keep what is
  good, and complete it.

## Problems-only units (all units still pending as of 2026-11-29)

Do NOT solve the problems and do NOT write solutions. For every question set
`noSolution: true` and `solutions: []`.

- Answers come only from an official answer key or official solutions in the source. If there
  is one, use the official answer with the normal type and grading. If there is none, use
  `type: "self"` and `answer: ""`. Never work out an answer yourself.
- Do not set a `reviewNote` just because there is no answer or solution, or because you did
  not check the key.
- Everything else still applies: faithful prompts, figures, grades, topics, `difficulty` (your
  estimate), duplicates and validation.

## Physics units

Physics banks (`"subject": "physics"` in `data/banks.json`) follow the problems-only rules above, plus the following.

- **Topics:** use the physics topics listed in `data/SCHEMA.md`.
- **Numeric answers:** the official value goes in `answer`, and the unit goes in `answerUnit` (e.g. `"m/s"`, `"J"`, `"N"`). Write the unit in plain text, as in `"m/s^2"` and `"kg m^2"`.
  - When the key gives a number to limited precision, add a tolerance with `answerRanges`. Use ±1% for keys that are not given as ranges.
  - Symbolic answers (formulas) are `type: "self"`, with the official expression in `answer` as Markdown/LaTeX.
- **Constants and data:** keep any constants table or data sheet that the paper states inside the question prompt. If a paper has one shared data sheet, put it once in each question's prompt as a short "Use: g = 9.8 m/s², ..." line, but only the values that question needs.
- **Figures:** physics papers rely on diagrams. Crop every figure the question needs, including circuit diagrams, graphs and tables that are printed as images.
- **Multi-part theory problems:** a long theory problem (IPhO style) becomes one `self` question per numbered part. Each part's prompt repeats the shared setup, or a shortened version of it. Ids are `-q1a`, `-q1b`, and so on.
- **Mixed-science papers:** for grades 1–8 science contests, extract only the physics questions (mechanics, energy, electricity, magnetism, light, sound, heat, matter and its states, astronomy and Earth-science physics). Keep their original numbers in `source.number`.
- **Practical and experimental papers:** skip them.

## Tools

- `tools/pdf.py info|text|render|crop` — see the header of the file. `text` gives text blocks with
  coordinates; `render --grid` draws a coordinate grid so you can pick crop boxes; view the PNG
  with your file-reading tool. Crop figures to **WebP**:
  `tools/pdf.py crop <pdf> <page> x0 y0 x1 y1 app/public/qimages/<bank>/<slug>/q07.webp`.
  Always look at the crop.
- Scanned PDFs (no text layer): render pages (`--dpi 130`) and read them visually.
- `tools/aops.py page "<AoPS wiki title>"` — AoPS wiki pages (blocked for scripts) via the
  Wayback Machine, converted to text with the LaTeX of every formula and `[FIGURE k: url]` lines
  (with Asymptote source). `tools/aops.py fig <url> <out.webp>` downloads a figure. Examples:
  `"2015 AMC 8 Problems"`, `"2015 AMC 8 Answer Key"`, `"2003 AMC 10A Problems"`,
  `"1985 AIME Problems"`, `"1972 AHSME Problems"`. Dollar amounts in the LaTeX may have lost
  their backslash (`$$24$` means `\$24`) — write money as plain text (`$24` → "\$24" in KaTeX or
  "24 dollars"). The per-problem pages (`"2015 AMC 8 Problems/Problem 2"`) contain community
  solutions you may use as a reference, but write your own solutions.
- `tools/validate.py <file>` — must report no errors.
- The app renders math with KaTeX: convert what it can't render — `tabular` → `array`,
  `eqnarray` → `aligned`, `\[...\]` → `$$...$$`, `\overarc` → `\overgroup` or `\stackrel\frown{AB}`,
  `\$` for money inside math; no `\begin{center}`, `\hfill`, `\vspace`, `\textsc`.

## IDs, slugs and duplicates

- Slug: short, lowercase, unique within the bank, e.g. `at-2015-ecolier`, `ca-2014-g0304`,
  `2015`, `2003-10a`, `gauss7-2012`, `imo-2019`, `isl-2019`. Question id:
  `<bank>-<slug>-<NN>` (2-digit number; for shortlist-style numbering use `a1`, `c3`, `g5`, `n2`).
- Same problem in two papers (AMC 10A/12A share ~10-15 problems; Kangaroo Canada reprints most
  of the Austrian paper; IMO problems appear in the shortlist): extract the problem fully once
  (in the paper with the lower grade) and in the other paper write the question with
  `duplicateOf: <original id>`, `solutions: []`, `image: null`. Before marking a cross-unit
  duplicate, check the original id exists in `data/raw/`.
- `grade`: the label for the paper's level (see SCHEMA.md). Use the most natural US mapping.

## Efficiency

You have many problems to do. Keep moving: transcribe faithfully, solve, write clear
solutions at the right level (short for young kids; complete proofs for olympiad/university),
and don't over-polish. Two approaches when natural; one is fine for proofs and for very
routine problems.

## Final report (your last message)

Short: files written with question counts, any problems you could not complete (and why),
the number of `reviewNote`s, and anything the orchestrator should know (missing papers,
broken sources).
